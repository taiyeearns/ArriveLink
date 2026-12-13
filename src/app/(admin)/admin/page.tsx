import { createAdminClient } from '@/lib/supabase/admin';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

const ROLE_BADGE: Record<string, { label: string; variant: 'live' | 'muted' | 'verified' | 'location' }> = {
  traveler: { label: 'Traveler', variant: 'location' },
  operator_rep: { label: 'Rep', variant: 'live' },
  admin: { label: 'Admin', variant: 'verified' },
};

const BOOKING_BADGE: Record<string, { label: string; variant: 'live' | 'muted' | 'verified' | 'location' }> = {
  RESERVED: { label: 'Reserved', variant: 'location' },
  PAID: { label: 'Paid', variant: 'live' },
  TICKET_ISSUED: { label: 'Ticketed', variant: 'live' },
  BOARDED: { label: 'Boarded', variant: 'verified' },
  COMPLETED: { label: 'Completed', variant: 'verified' },
  EXPIRED: { label: 'Expired', variant: 'muted' },
  CANCELLED: { label: 'Cancelled', variant: 'muted' },
  CANCELLED_TIMEOUT: { label: 'Cancelled', variant: 'muted' },
};

export default async function AdminDashboardPage() {
  const supabase = createAdminClient();

  const [operatorsRes, routesRes, bookingsRes, usersRes, disputesRes, walletsRes] = await Promise.all([
    supabase.from('operators').select('id, status'),
    supabase.from('general_routes').select('id, active'),
    supabase
      .from('bookings')
      .select(`
        id, status, seats_requested, created_at,
        traveler:users!bookings_traveler_id_fkey(name, email),
        route:routes(fare, general_route:general_routes!routes_general_route_id_fkey(origin_city, destination_city))
      `)
      .order('created_at', { ascending: false }),
    supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .order('created_at', { ascending: false }),
    supabase.from('disputes').select('id', { count: 'exact', head: true }).is('resolved_at', null),
    supabase.from('wallets').select('pending_balance'),
  ]);

  const users = (usersRes.data || []) as Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    created_at: string;
  }>;
  const operators = (operatorsRes.data || []) as Array<{ id: string; status: string }>;
  const corridors = (routesRes.data || []) as Array<{ id: string; active: boolean }>;
  const bookings = (bookingsRes.data || []) as Array<{
    id: string;
    status: string;
    seats_requested: number;
    created_at: string;
    traveler?: { name?: string | null; email?: string | null } | Array<{ name?: string | null; email?: string | null }> | null;
    route?: {
      fare?: number | string | null;
      general_route?: { origin_city?: string | null; destination_city?: string | null } | Array<{ origin_city?: string | null; destination_city?: string | null }> | null;
    } | Array<{
      fare?: number | string | null;
      general_route?: { origin_city?: string | null; destination_city?: string | null } | Array<{ origin_city?: string | null; destination_city?: string | null }> | null;
    }> | null;
  }>;
  const wallets = (walletsRes.data || []) as Array<{ pending_balance: number | string }>;

  const travelerCount = users.filter((u) => u.role === 'traveler').length;
  const repCount = users.filter((u) => u.role === 'operator_rep').length;
  const activeOperators = operators.filter((o) => o.status === 'active').length;
  const activeCorridors = corridors.filter((c) => c.active).length;
  const paidBookings = bookings.filter((b) =>
    ['PAID', 'TICKET_ISSUED', 'BOARDED', 'COMPLETED'].includes(b.status)
  ).length;
  const reservedBookings = bookings.filter((b) => b.status === 'RESERVED').length;
  const totalPending = wallets.reduce((sum, w) => sum + Number(w.pending_balance), 0);
  const pendingWalletCount = wallets.filter((w) => Number(w.pending_balance) > 0).length;
  const openDisputes = disputesRes.count ?? 0;

  const stats = [
    {
      label: 'Total Users',
      value: users.length,
      sub: `${travelerCount} travelers · ${repCount} reps`,
      href: '/admin/users',
      color: 'text-pine dark:text-emerald',
    },
    {
      label: 'Operators',
      value: operators.length,
      sub: `${activeOperators} active`,
      href: '/admin/operators',
      color: 'text-pine dark:text-emerald',
    },
    {
      label: 'Route Corridors',
      value: corridors.length,
      sub: `${activeCorridors} active`,
      href: '/admin/routes',
      color: 'text-pine dark:text-emerald',
    },
    {
      label: 'Bookings',
      value: bookings.length,
      sub: `${paidBookings} paid · ${reservedBookings} held`,
      href: '/admin/bookings',
      color: 'text-pine dark:text-emerald',
    },
    {
      label: 'Open Disputes',
      value: openDisputes,
      sub: openDisputes > 0 ? 'Needs review' : 'All clear',
      href: '/admin/disputes',
      color: 'text-error',
    },
    {
      label: 'Pending Settlement',
      value: `₦${totalPending.toLocaleString()}`,
      sub: `${pendingWalletCount} operator${pendingWalletCount !== 1 ? 's' : ''} waiting`,
      href: '/admin/settlement',
      color: 'text-amber-500',
    },
  ];

  const recentUsers = users.slice(0, 5);
  const recentBookings = bookings.slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <p className="font-label text-foreground/40 mb-1">Admin Dashboard</p>
        <h1 className="font-display text-2xl font-bold text-foreground">Platform Overview</h1>
        <p className="text-sm text-foreground/50 font-body mt-1">
          Tap any metric below to inspect users, corridors, bookings, or settlements.
        </p>
      </div>

      {/* Clickable Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="block group">
            <Card className="h-full hover:shadow-md hover:border-emerald/40 transition-all cursor-pointer">
              <CardContent className="py-5">
                <div className="flex items-start justify-between gap-2">
                  <p className={`font-display text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  <span className="text-foreground/30 group-hover:text-emerald group-hover:translate-x-0.5 transition-all text-sm">
                    →
                  </span>
                </div>
                <p className="text-sm font-medium text-foreground/80 font-body mt-0.5">{stat.label}</p>
                <p className="text-xs text-foreground/45 font-body mt-1">{stat.sub}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Signups */}
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-foreground">Recent Signups</h2>
                <p className="text-xs text-foreground/45 font-body">Newest accounts on ArriveLink</p>
              </div>
              <Link href="/admin/users" className="text-xs font-semibold font-body text-pine dark:text-emerald hover:underline">
                View all {users.length} →
              </Link>
            </div>

            {recentUsers.length === 0 ? (
              <p className="text-sm text-foreground/45 font-body py-4 text-center">No users yet.</p>
            ) : (
              <div className="divide-y divide-mist dark:divide-white/10">
                {recentUsers.map((u) => {
                  const roleMeta = ROLE_BADGE[u.role] || { label: u.role, variant: 'muted' as const };
                  return (
                    <div key={u.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground font-body truncate">
                          {u.name || u.email}
                        </p>
                        <p className="text-xs text-foreground/45 font-body truncate">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={roleMeta.variant}>{roleMeta.label}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Bookings */}
        <Card>
          <CardContent className="py-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-foreground">Recent Bookings</h2>
                <p className="text-xs text-foreground/45 font-body">Latest reservations and tickets</p>
              </div>
              <Link href="/admin/bookings" className="text-xs font-semibold font-body text-pine dark:text-emerald hover:underline">
                View all {bookings.length} →
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <p className="text-sm text-foreground/45 font-body py-4 text-center">No bookings yet.</p>
            ) : (
              <div className="divide-y divide-mist dark:divide-white/10">
                {recentBookings.map((b) => {
                  const routeObj = Array.isArray(b.route) ? b.route[0] : b.route;
                  const grObj = routeObj
                    ? Array.isArray(routeObj.general_route)
                      ? routeObj.general_route[0]
                      : routeObj.general_route
                    : null;
                  const travelerObj = Array.isArray(b.traveler) ? b.traveler[0] : b.traveler;
                  const statusMeta = BOOKING_BADGE[b.status] || { label: b.status, variant: 'muted' as const };

                  return (
                    <div key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground font-body truncate">
                          {grObj?.origin_city || 'Origin'} → {grObj?.destination_city || 'Destination'}
                        </p>
                        <p className="text-xs text-foreground/45 font-body truncate">
                          {travelerObj?.name || travelerObj?.email || 'Traveler'} · {b.seats_requested} seat{b.seats_requested !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardContent className="py-5">
              <h3 className="font-display text-sm font-semibold text-foreground mb-2">Manage State Locations</h3>
              <p className="text-xs text-foreground/50 font-body mb-4">Add new cities/regions to states or delete existing regions.</p>
              <Link href="/admin/locations">
                <Button size="sm" variant="secondary">Go to Locations →</Button>
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <h3 className="font-display text-sm font-semibold text-foreground mb-2">Signed-up Users</h3>
              <p className="text-xs text-foreground/50 font-body mb-4">View all {users.length} travelers, operator reps, and admin accounts.</p>
              <Link href="/admin/users">
                <Button size="sm" variant="secondary">Go to Users →</Button>
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <h3 className="font-display text-sm font-semibold text-foreground mb-2">Manage Operators</h3>
              <p className="text-xs text-foreground/50 font-body mb-4">Create operator accounts and rep credentials.</p>
              <Link href="/admin/operators">
                <Button size="sm" variant="secondary">Go to Operators →</Button>
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <h3 className="font-display text-sm font-semibold text-foreground mb-2">Route Corridors</h3>
              <p className="text-xs text-foreground/50 font-body mb-4">Create or manage active city-pair corridors.</p>
              <Link href="/admin/routes">
                <Button size="sm" variant="secondary">Go to Routes →</Button>
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <h3 className="font-display text-sm font-semibold text-foreground mb-2">Settle Funds</h3>
              <p className="text-xs text-foreground/50 font-body mb-4">Move pending earnings to operator available balance.</p>
              <Link href="/admin/settlement">
                <Button size="sm" variant="secondary">Go to Settlements →</Button>
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-5">
              <h3 className="font-display text-sm font-semibold text-foreground mb-2">Resolve Disputes</h3>
              <p className="text-xs text-foreground/50 font-body mb-4">Review and resolve traveler complaints.</p>
              <Link href="/admin/disputes">
                <Button size="sm" variant="secondary">Go to Disputes →</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
