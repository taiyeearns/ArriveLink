import { getLocationsManagerStates } from '@/lib/locations';
import { LocationsManager } from './locations-manager';

export const dynamic = 'force-dynamic';

export default async function AdminLocationsPage() {
  const states = await getLocationsManagerStates();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-label text-foreground/40 mb-1">Coverage &amp; Geography</p>
        <h1 className="font-display text-2xl font-bold text-foreground">
          State Locations &amp; Regions
        </h1>
        <p className="text-sm text-foreground/50 font-body mt-1">
          Manually add new cities or towns to any state, or remove regions from dropdowns across search, operator vehicles, and route corridors.
        </p>
      </div>

      <LocationsManager states={states} />
    </div>
  );
}
