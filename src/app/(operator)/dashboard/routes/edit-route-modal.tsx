'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { updateRoute, checkActiveBookings } from './actions';
import { VehicleRouteFields, type GeneralRouteOption } from './vehicle-route-fields';

interface EditRouteModalProps {
  route: {
    id: string;
    fare: number;
    departure_time: string;
    seats_total: number;
    vehicle_type?: string | null;
    bus_number: string | null;
    pickup_terminal: string | null;
    pickup_address?: string | null;
    dropoff_terminal: string | null;
    dropoff_address?: string | null;
    expected_duration_minutes?: number;
    general_route: {
      origin_city: string;
      origin_state: string;
      destination_city: string;
      destination_state: string;
    };
  };
  generalRoutes?: GeneralRouteOption[];
  locationsMap?: Record<string, string[]>;
  isOpen: boolean;
  onClose: () => void;
}

export function EditRouteModal({ route, generalRoutes = [], locationsMap, isOpen, onClose }: EditRouteModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasBookings, setHasBookings] = useState(false);
  const [checkingBookings, setCheckingBookings] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    checkActiveBookings(route.id).then((booked) => {
      if (!active) return;
      setHasBookings(booked);
      setCheckingBookings(false);
    });
    return () => {
      active = false;
    };
  }, [isOpen, route.id]);

  if (!isOpen) return null;

  const totalMins = route.expected_duration_minutes || 60;
  const durationHours = Math.floor(totalMins / 60);
  const durationMinutes = totalMins % 60;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (hasBookings) {
      setError('Cannot save edits while bookings exist on this route.');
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
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <Card className="shadow-2xl border-0">
          <CardContent className="pt-6 pb-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-lg font-bold text-foreground">Edit Vehicle</h3>
              <p className="text-xs text-foreground/50 font-body">
                <span className="text-emerald font-semibold">*</span> Required field
              </p>
            </div>

            {hasBookings && (
              <div className="p-3 mb-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <p className="text-xs text-amber-700 dark:text-amber-300 font-body">
                  <strong>Locked:</strong> A traveler already has an active or completed booking on this route. To protect booked passengers, you can only deactivate this listing or duplicate it to create a new one.
                </p>
              </div>
            )}

            <form key={route.id} onSubmit={handleSubmit} className="space-y-4">
              <VehicleRouteFields
                generalRoutes={generalRoutes}
                locationsMap={locationsMap}
                disabled={hasBookings || checkingBookings}
                defaultValues={{
                  originState: route.general_route.origin_state,
                  originCity: route.general_route.origin_city,
                  destState: route.general_route.destination_state,
                  destCity: route.general_route.destination_city,
                  pickupTerminal: route.pickup_terminal || '',
                  pickupAddress: route.pickup_address || '',
                  dropoffTerminal: route.dropoff_terminal || '',
                  dropoffAddress: route.dropoff_address || '',
                  vehicleType: route.vehicle_type || 'Bus',
                  busNumber: route.bus_number || '',
                  departureTime: route.departure_time ? route.departure_time.slice(0, 5) : '',
                  fare: route.fare,
                  seatsTotal: route.seats_total,
                  durationHours,
                  durationMinutes,
                }}
              />

              {error && (
                <div className="p-3 rounded-xl bg-error-bg border border-error-border">
                  <p className="text-sm text-error font-body">{error}</p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setError('');
                    onClose();
                  }}
                  className="w-full"
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  loading={loading}
                  className="w-full"
                  disabled={hasBookings || checkingBookings}
                >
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
