import Link from 'next/link';
import { getGeneralRoutes } from './actions';
import { getMergedLocationsMap } from '@/lib/locations';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreateRouteForm } from './create-form';
import { RouteRow } from './route-row';

export const dynamic = 'force-dynamic';

export default async function AdminRoutesPage() {
  const [routes, locationsMap] = await Promise.all([
    getGeneralRoutes(),
    getMergedLocationsMap(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="font-label text-foreground/40 mb-1">Route Corridors</p>
          <h1 className="font-display text-2xl font-bold text-foreground">
            General Routes
          </h1>
          <p className="text-sm text-foreground/50 font-body mt-1">
            City-pair corridors that operators serve. Travelers search by these.
          </p>
        </div>
        <Link href="/admin/locations">
          <Button size="sm" variant="secondary">Manage State Locations →</Button>
        </Link>
      </div>

      <CreateRouteForm locationsMap={locationsMap} />

      {routes.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-foreground/50 font-body">
              No route corridors yet. Add one above.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-mist">
                  <th className="text-left py-3 px-4 font-label text-xs text-foreground/40">Origin</th>
                  <th className="py-3 px-4"></th>
                  <th className="text-left py-3 px-4 font-label text-xs text-foreground/40">Destination</th>
                  <th className="text-left py-3 px-4 font-label text-xs text-foreground/40">Status</th>
                  <th className="text-left py-3 px-4 font-label text-xs text-foreground/40">Actions</th>
                </tr>
              </thead>
              <tbody>
                {routes.map((route) => (
                  <RouteRow key={route.id} route={route} />
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
