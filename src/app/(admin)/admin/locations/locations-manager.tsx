'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { StateLocationSummary } from '@/lib/locations';
import { addLocationAction, deleteLocationAction, restoreLocationAction } from './actions';

export function LocationsManager({ states }: { states: StateLocationSummary[] }) {
  const router = useRouter();
  const [selectedState, setSelectedState] = useState(states[0]?.state || 'Lagos');
  const [newCity, setNewCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [query, setQuery] = useState('');
  const [modifiedOnly, setModifiedOnly] = useState(false);

  const stats = useMemo(() => {
    let activeTotal = 0;
    let addedTotal = 0;
    let removedTotal = 0;
    for (const s of states) {
      activeTotal += s.activeCities.length;
      addedTotal += s.addedCities.length;
      removedTotal += s.removedCities.length;
    }
    return { activeTotal, addedTotal, removedTotal };
  }, [states]);

  const filteredStates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return states.filter((s) => {
      if (modifiedOnly && s.addedCities.length === 0 && s.removedCities.length === 0) {
        return false;
      }
      if (!q) return true;
      return (
        s.state.toLowerCase().includes(q) ||
        s.activeCities.some((c) => c.toLowerCase().includes(q)) ||
        s.removedCities.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [states, query, modifiedOnly]);

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    const fd = new FormData();
    fd.set('state', selectedState);
    fd.set('city', newCity);

    const res = await addLocationAction(fd);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccess(`Added "${newCity.trim()}" to ${selectedState}.`);
    setNewCity('');
    router.refresh();
  }

  async function handleDelete(state: string, city: string) {
    if (!confirm(`Remove "${city}" from ${state}? It will no longer appear in route or search dropdowns.`)) {
      return;
    }
    setError('');
    setSuccess('');
    const key = `del:${state}:${city}`;
    setBusyKey(key);

    const res = await deleteLocationAction(state, city);
    setBusyKey(null);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccess(`Removed "${city}" from ${state}.`);
    router.refresh();
  }

  async function handleRestore(state: string, city: string) {
    setError('');
    setSuccess('');
    const key = `res:${state}:${city}`;
    setBusyKey(key);

    const res = await restoreLocationAction(state, city);
    setBusyKey(null);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccess(`Restored "${city}" to ${state}.`);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Quick summary */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="py-3 text-center">
            <p className="font-display text-2xl font-bold text-pine dark:text-emerald">{stats.activeTotal}</p>
            <p className="text-xs text-foreground/50 font-body">Active Regions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="font-display text-2xl font-bold text-foreground">{stats.addedTotal}</p>
            <p className="text-xs text-foreground/50 font-body">Custom Added</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="font-display text-2xl font-bold text-amber-500">{stats.removedTotal}</p>
            <p className="text-xs text-foreground/50 font-body">Removed Defaults</p>
          </CardContent>
        </Card>
      </div>

      {/* Add location form */}
      <Card>
        <CardContent className="pt-5 pb-5">
          <p className="font-label text-foreground/40 mb-3">Add City / Region to State</p>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4 flex flex-col gap-1">
              <label htmlFor="loc-state" className="font-body text-xs font-semibold text-foreground/60 uppercase tracking-wider">
                State
              </label>
              <select
                id="loc-state"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full rounded-xl border border-mist bg-white dark:bg-dark-surface dark:border-white/10 px-3 py-2.5 text-sm font-body text-foreground outline-none focus:ring-2 focus:ring-emerald/30 focus:border-emerald"
              >
                {states.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5 flex flex-col gap-1">
              <label htmlFor="loc-city" className="font-body text-xs font-semibold text-foreground/60 uppercase tracking-wider">
                City / Region Name
              </label>
              <input
                id="loc-city"
                type="text"
                required
                placeholder="e.g. Kubwa, Ajah, Wuse II"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="w-full rounded-xl border border-mist bg-white dark:bg-dark-surface dark:border-white/10 px-3 py-2.5 text-sm font-body text-foreground placeholder:text-foreground/30 outline-none focus:ring-2 focus:ring-emerald/30 focus:border-emerald"
              />
            </div>

            <div className="sm:col-span-3">
              <Button type="submit" loading={submitting} size="sm" className="w-full py-2.5">
                + Add Region
              </Button>
            </div>
          </form>

          {error && (
            <div className="mt-3 p-3 rounded-xl bg-error-bg border border-error-border">
              <p className="text-sm text-error font-body">{error}</p>
            </div>
          )}
          {success && (
            <div className="mt-3 p-3 rounded-xl bg-mist dark:bg-emerald/10 border border-emerald/25">
              <p className="text-sm text-pine dark:text-emerald font-body">{success}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <input
          type="search"
          placeholder="Search states or cities..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 rounded-xl border border-mist bg-white dark:bg-dark-surface dark:border-white/10 px-3.5 py-2.5 text-sm font-body text-foreground placeholder:text-foreground/35 outline-none focus:ring-2 focus:ring-emerald/30 focus:border-emerald"
        />
        <button
          type="button"
          onClick={() => setModifiedOnly((v) => !v)}
          className={`px-4 py-2.5 rounded-xl text-xs font-body font-semibold border transition-colors cursor-pointer shrink-0 ${
            modifiedOnly
              ? 'bg-forest text-white border-forest dark:bg-emerald dark:text-forest dark:border-emerald'
              : 'bg-white dark:bg-dark-surface text-foreground/70 border-mist dark:border-white/10 hover:border-emerald'
          }`}
        >
          {modifiedOnly ? 'Showing Customized States' : 'Show Customized Only'}
        </button>
      </div>

      {/* State list */}
      {filteredStates.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-foreground/50 font-body">
              No matching states or regions found.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredStates.map((st) => {
            const addedSet = new Set(st.addedCities.map((c) => c.toLowerCase()));
            const isCustomized = st.addedCities.length > 0 || st.removedCities.length > 0;

            return (
              <Card key={st.state}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-base font-bold text-foreground">{st.state}</h2>
                      <span className="text-xs text-foreground/45 font-body">
                        ({st.activeCities.length} region{st.activeCities.length !== 1 ? 's' : ''})
                      </span>
                    </div>
                    {isCustomized && (
                      <Badge variant="live">
                        {st.addedCities.length > 0 ? `+${st.addedCities.length} custom` : ''}
                        {st.addedCities.length > 0 && st.removedCities.length > 0 ? ' · ' : ''}
                        {st.removedCities.length > 0 ? `-${st.removedCities.length} removed` : ''}
                      </Badge>
                    )}
                  </div>

                  {st.activeCities.length === 0 ? (
                    <p className="text-xs text-foreground/40 font-body italic">
                      No active regions in this state.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {st.activeCities.map((city) => {
                        const isCustom = addedSet.has(city.toLowerCase());
                        const isBusy = busyKey === `del:${st.state}:${city}`;

                        return (
                          <span
                            key={city}
                            className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl text-xs font-body font-medium border ${
                              isCustom
                                ? 'bg-mist/80 dark:bg-emerald/15 border-emerald/35 text-forest dark:text-emerald'
                                : 'bg-muted-bg/60 dark:bg-white/5 border-mist dark:border-white/10 text-foreground'
                            }`}
                          >
                            {isCustom && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0"
                                title="Custom added region"
                              />
                            )}
                            <span>{city}</span>
                            <button
                              type="button"
                              disabled={Boolean(busyKey)}
                              onClick={() => handleDelete(st.state, city)}
                              aria-label={`Delete ${city} from ${st.state}`}
                              title={`Delete ${city}`}
                              className="w-5 h-5 rounded-lg inline-flex items-center justify-center text-foreground/45 hover:text-error hover:bg-error/10 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              {isBusy ? (
                                <span className="text-[10px]">...</span>
                              ) : (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              )}
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {st.removedCities.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-mist dark:border-white/10 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-body text-foreground/45">
                        Removed defaults:
                      </span>
                      {st.removedCities.map((city) => {
                        const isRestoring = busyKey === `res:${st.state}:${city}`;
                        return (
                          <button
                            key={city}
                            type="button"
                            disabled={Boolean(busyKey)}
                            onClick={() => handleRestore(st.state, city)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-body border border-dashed border-foreground/25 text-foreground/60 hover:text-pine hover:border-emerald transition-colors cursor-pointer disabled:opacity-40"
                          >
                            <span>{city}</span>
                            <span className="font-semibold text-emerald">
                              {isRestoring ? '...' : '+ Restore'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
