'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { createRoute } from './actions';
import { VehicleRouteFields, type GeneralRouteOption } from './vehicle-route-fields';

export function CreateRouteButton({
  generalRoutes = [],
  locationsMap,
}: {
  generalRoutes?: GeneralRouteOption[];
  locationsMap?: Record<string, string[]>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formKey, setFormKey] = useState(0);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await createRoute(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setOpen(false);
    setLoading(false);
    setFormKey((k) => k + 1);
    router.refresh();
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="sm">
        + Add Vehicle
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="pt-5 pb-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <p className="font-label text-foreground/40">New Vehicle Entry</p>
          <p className="text-xs text-foreground/50 font-body">
            <span className="text-emerald font-semibold">*</span> Required field
          </p>
        </div>

        <form key={formKey} onSubmit={handleSubmit} className="space-y-4">
          <VehicleRouteFields generalRoutes={generalRoutes} locationsMap={locationsMap} />

          {error && (
            <div className="p-3 rounded-xl bg-error-bg border border-error-border">
              <p className="text-sm text-error font-body">{error}</p>
            </div>
          )}

          <div className="flex gap-2">
            <Button type="submit" loading={loading} size="sm">Create Vehicle</Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpen(false);
                setError('');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
