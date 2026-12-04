'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { updateRoute, checkActiveBookings } from './actions';
import { VEHICLE_TYPES } from '@/lib/constants';

interface EditRouteModalProps {
  route: {
    id: string;
    fare: number;
    departure_time: string;
    seats_total: number;
    vehicle_type?: string | null;
    bus_number: string | null;
    pickup_terminal: string | null;
    dropoff_terminal: string | null;
  };
  isOpen: boolean;
  onClose: () => void;
}

export function EditRouteModal({ route, isOpen, onClose }: EditRouteModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasBookings, setHasBookings] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setLoading(false);
      checkActiveBookings(route.id).then(setHasBookings);
    }
  }, [isOpen, route.id]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (hasBookings) {
      setError('Cannot save edits while there are active bookings.');
      return;
    }

    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await updateRoute(route.id, formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setLoading(false);
    router.refresh();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <Card className="shadow-2xl border-0 overflow-hidden">
          <CardContent className="pt-6 pb-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-lg font-bold text-foreground">Edit Vehicle</h3>
              <p className="text-xs text-foreground/50 font-body">
                <span className="text-emerald font-semibold">*</span> Required
              </p>
            </div>

            {hasBookings && (
              <div className="p-3 mb-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <p className="text-xs text-amber-700 dark:text-amber-300 font-body">
                  <strong>Locked:</strong> This route has active bookings. To ensure data integrity for travelers who have already paid, you can only deactivate this route from the dashboard. If you need to change details, please duplicate it to create a new listing.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-body text-sm font-medium text-foreground">
                  Vehicle Type<span className="text-emerald ml-0.5" aria-hidden="true">*</span>
                </label>
                <select
                  name="vehicle_type"
                  required
                  defaultValue={route.vehicle_type || 'Bus'}
                  disabled={hasBookings}
                  className="w-full px-4 py-3 rounded-xl border border-mist dark:border-white/10 bg-white dark:bg-dark-surface text-sm font-body text-foreground focus:outline-none focus:ring-2 focus:ring-pine/20 dark:focus:ring-emerald/30 focus:border-pine dark:focus:border-emerald disabled:opacity-50"
                >
                  {VEHICLE_TYPES.map((vt) => (
                    <option key={vt} value={vt}>{vt}</option>
                  ))}
                </select>
              </div>

              <Input
                label="Vehicle Number"
                name="bus_number"
                type="number"
                min="1"
                showRequiredMark
                required
                defaultValue={route.bus_number || ''}
                disabled={hasBookings}
              />
              <Input
                label="Departure Time"
                name="departure_time"
                type="time"
                showRequiredMark
                required
                defaultValue={route.departure_time}
                disabled={hasBookings}
              />
              <Input
                label="Fare (₦)"
                name="fare"
                type="number"
                min="0"
                step="100"
                showRequiredMark
                required
                defaultValue={route.fare}
                disabled={hasBookings}
              />
              <Input
                label="Total Seats"
                name="seats_total"
                type="number"
                min="1"
                showRequiredMark
                required
                defaultValue={route.seats_total}
                disabled={hasBookings}
              />

              {error && (
                <div className="p-3 rounded-xl bg-error-bg border border-error-border">
                  <p className="text-sm text-error font-body">{error}</p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={onClose} className="w-full">
                  Close
                </Button>
                <Button type="submit" loading={loading} className="w-full" disabled={hasBookings}>
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
