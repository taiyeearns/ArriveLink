import { createAdminClient } from '@/lib/supabase/admin';
import { NIGERIA_STATES, STATE_NAMES, DEFAULT_LOCATIONS_MAP } from './nigeria-locations';

const CONFIG_BUCKET = 'platform-config';
const OVERRIDES_FILE = 'locations-overrides.json';

export interface LocationOverrides {
  added: Record<string, string[]>;
  removed: Record<string, string[]>;
}

export interface StateLocationSummary {
  state: string;
  defaultCities: string[];
  addedCities: string[];
  removedCities: string[];
  activeCities: string[];
}

function emptyOverrides(): LocationOverrides {
  return { added: {}, removed: {} };
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  return /state_locations|schema cache|does not exist/i.test(error.message || '');
}

async function ensureConfigBucket(admin: ReturnType<typeof createAdminClient>) {
  const { data: bucket } = await admin.storage.getBucket(CONFIG_BUCKET);
  if (bucket) return;

  await admin.storage.createBucket(CONFIG_BUCKET, {
    public: false,
    fileSizeLimit: 1024 * 1024,
    allowedMimeTypes: ['application/json'],
  });
}

async function readOverridesFromStorage(
  admin: ReturnType<typeof createAdminClient>
): Promise<LocationOverrides> {
  try {
    const { data, error } = await admin.storage.from(CONFIG_BUCKET).download(OVERRIDES_FILE);
    if (error || !data) return emptyOverrides();
    const raw = await data.text();
    const parsed = JSON.parse(raw) as Partial<LocationOverrides>;
    return {
      added: parsed.added && typeof parsed.added === 'object' ? parsed.added : {},
      removed: parsed.removed && typeof parsed.removed === 'object' ? parsed.removed : {},
    };
  } catch {
    return emptyOverrides();
  }
}

async function writeOverridesToStorage(
  admin: ReturnType<typeof createAdminClient>,
  overrides: LocationOverrides
): Promise<{ error?: string }> {
  await ensureConfigBucket(admin);
  const payload = Buffer.from(JSON.stringify(overrides, null, 2), 'utf-8');
  const { error } = await admin.storage.from(CONFIG_BUCKET).upload(OVERRIDES_FILE, payload, {
    contentType: 'application/json',
    upsert: true,
  });
  if (error) return { error: error.message };
  return {};
}

export async function readLocationOverrides(): Promise<{
  overrides: LocationOverrides;
  useTable: boolean;
}> {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('state_locations')
      .select('state, city, action');

    if (error) {
      if (isMissingTableError(error)) {
        const storageOverrides = await readOverridesFromStorage(admin);
        return { overrides: storageOverrides, useTable: false };
      }
      return { overrides: emptyOverrides(), useTable: false };
    }

    const overrides = emptyOverrides();
    for (const row of (data || []) as Array<{ state: string; city: string; action: 'add' | 'remove' }>) {
      if (row.action === 'add') {
        overrides.added[row.state] = [...(overrides.added[row.state] || []), row.city];
      } else if (row.action === 'remove') {
        overrides.removed[row.state] = [...(overrides.removed[row.state] || []), row.city];
      }
    }
    return { overrides, useTable: true };
  } catch {
    return { overrides: emptyOverrides(), useTable: false };
  }
}

function mergeStateEntry(
  stateName: string,
  defaultCities: string[],
  overrides: LocationOverrides
): StateLocationSummary {
  const removedList = overrides.removed[stateName] || [];
  const addedList = overrides.added[stateName] || [];

  const removedLower = new Set(removedList.map((c) => c.trim().toLowerCase()));
  const activeDefaults = defaultCities.filter((c) => !removedLower.has(c.trim().toLowerCase()));
  const removedDefaults = defaultCities.filter((c) => removedLower.has(c.trim().toLowerCase()));

  const seenLower = new Set(activeDefaults.map((c) => c.trim().toLowerCase()));
  const customAdded: string[] = [];
  for (const city of addedList) {
    const norm = city.trim().toLowerCase();
    if (!norm || seenLower.has(norm)) continue;
    seenLower.add(norm);
    customAdded.push(city.trim());
  }

  return {
    state: stateName,
    defaultCities,
    addedCities: customAdded,
    removedCities: removedDefaults,
    activeCities: [...activeDefaults, ...customAdded],
  };
}

/** Builds live merged state -> active cities map for all dropdowns across the app */
export async function getMergedLocationsMap(): Promise<Record<string, string[]>> {
  try {
    const { overrides } = await readLocationOverrides();
    const merged: Record<string, string[]> = {};
    for (const st of NIGERIA_STATES) {
      merged[st.name] = mergeStateEntry(st.name, st.cities, overrides).activeCities;
    }
    return merged;
  } catch {
    return DEFAULT_LOCATIONS_MAP;
  }
}

/** Returns detailed per-state location breakdown for the Admin Locations Manager */
export async function getLocationsManagerStates(): Promise<StateLocationSummary[]> {
  const { overrides } = await readLocationOverrides();
  return NIGERIA_STATES.map((st) => mergeStateEntry(st.name, st.cities, overrides));
}

export async function addStateRegion(state: string, rawCity: string): Promise<{ error?: string }> {
  const trimmedState = state.trim();
  const trimmedCity = rawCity.trim();

  if (!STATE_NAMES.includes(trimmedState)) {
    return { error: 'Please select a valid state' };
  }
  if (trimmedCity.length < 2 || trimmedCity.length > 80) {
    return { error: 'Region name must be between 2 and 80 characters' };
  }

  const admin = createAdminClient();
  const { overrides, useTable } = await readLocationOverrides();
  const defaults = DEFAULT_LOCATIONS_MAP[trimmedState] || [];
  const summary = mergeStateEntry(trimmedState, defaults, overrides);

  const cityLower = trimmedCity.toLowerCase();
  if (summary.activeCities.some((c) => c.toLowerCase() === cityLower)) {
    return { error: `"${trimmedCity}" is already listed under ${trimmedState}` };
  }

  const matchedDefault = defaults.find((c) => c.toLowerCase() === cityLower);

  if (useTable) {
    if (matchedDefault) {
      // It was previously removed; deleting the 'remove' entry restores it
      const { error } = await admin
        .from('state_locations')
        .delete()
        .eq('state', trimmedState)
        .eq('city', matchedDefault);
      if (error) return { error: error.message };
    } else {
      const { error } = await admin
        .from('state_locations')
        .upsert(
          { state: trimmedState, city: trimmedCity, action: 'add' },
          { onConflict: 'state,city' }
        );
      if (error) return { error: error.message };
    }
    return {};
  }

  if (matchedDefault) {
    overrides.removed[trimmedState] = (overrides.removed[trimmedState] || []).filter(
      (c) => c.toLowerCase() !== cityLower
    );
  } else {
    overrides.added[trimmedState] = [...(overrides.added[trimmedState] || []), trimmedCity];
  }
  return writeOverridesToStorage(admin, overrides);
}

export async function deleteStateRegion(state: string, rawCity: string): Promise<{ error?: string }> {
  const trimmedState = state.trim();
  const trimmedCity = rawCity.trim();

  if (!STATE_NAMES.includes(trimmedState)) {
    return { error: 'Invalid state' };
  }

  const admin = createAdminClient();

  // Protect existing route corridors referencing this state + city
  const [originUse, destUse] = await Promise.all([
    admin
      .from('general_routes')
      .select('id', { count: 'exact', head: true })
      .eq('origin_state', trimmedState)
      .eq('origin_city', trimmedCity),
    admin
      .from('general_routes')
      .select('id', { count: 'exact', head: true })
      .eq('destination_state', trimmedState)
      .eq('destination_city', trimmedCity),
  ]);

  const refCount = (originUse.count ?? 0) + (destUse.count ?? 0);
  if (refCount > 0) {
    return {
      error: `Cannot delete "${trimmedCity}": ${refCount} route corridor(s) currently use this location.`,
    };
  }

  const { overrides, useTable } = await readLocationOverrides();
  const defaults = DEFAULT_LOCATIONS_MAP[trimmedState] || [];
  const cityLower = trimmedCity.toLowerCase();
  const matchedDefault = defaults.find((c) => c.toLowerCase() === cityLower);

  if (useTable) {
    if (matchedDefault) {
      const { error } = await admin
        .from('state_locations')
        .upsert(
          { state: trimmedState, city: matchedDefault, action: 'remove' },
          { onConflict: 'state,city' }
        );
      if (error) return { error: error.message };
    } else {
      const { error } = await admin
        .from('state_locations')
        .delete()
        .eq('state', trimmedState)
        .eq('city', trimmedCity);
      if (error) return { error: error.message };
    }
    return {};
  }

  if (matchedDefault) {
    const existingRemoved = overrides.removed[trimmedState] || [];
    if (!existingRemoved.some((c) => c.toLowerCase() === cityLower)) {
      overrides.removed[trimmedState] = [...existingRemoved, matchedDefault];
    }
  } else {
    overrides.added[trimmedState] = (overrides.added[trimmedState] || []).filter(
      (c) => c.toLowerCase() !== cityLower
    );
  }

  return writeOverridesToStorage(admin, overrides);
}
