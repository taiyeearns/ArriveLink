import { getAdminBookings } from '../settlement/actions';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ReservationCountdown } from '@/components/ui/reservation-countdown';
import { getServerNowMs } from '@/lib/server-time';

export const dynamic = 'force-dynamic';

const STATUS_CONFIG: Record<string, { label: string; variant: 'live' | 'muted' | 'verified' | 'location' }> = {
  RESERVED: { label: 'Reserved', variant: 'location' },
  PAID: { label: 'Paid', variant: 'live' },
  TICKET_ISSUED: { label: 'Ticketed', variant: 'live' },
  BOARDED: { label: 'Boarded', variant: 'verified' },
  COMPLETED: { label: 'Completed', variant: 'verified' },
  EXPIRED: { label: 'Expired', variant: 'muted' },
  CANCELLED: { label: 'Cancelled', variant: 'muted' },
  CANCELLED_TIMEOUT: { label: 'Cancelled', variant: 'muted' },
  // Legacy
  REQUESTED: { label: 'Pending', variant: 'location' },
  CONFIRMED: { label: 'Confirmed', variant: 'live' },
  REJECTED: { label: 'Rejected', variant: 'muted' },
};

export default async function AdminBookingsPage() {
  const bookings = await getAdminBookings();
  const serverNowMs = getServerNowMs();

  const stats = {
    total: bookings.length,
    paid: bookings.filter((b: { status: string }) => ['PAID', 'TICKET_ISSUED', 'BOARDED', 'COMPLETED'].includes(b.status)).length,
    reserved: bookings.filter((b: { status: string }) => b.status === 'RESERVED').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-label text-foreground/40 mb-1">Platform Overview</p>
        <h1 className="font-display text-2xl font-bold text-foreground">All Bookings</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="py-3 text-center">
            <p className="font-display text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-foreground/40 font-body">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="font-display text-2xl font-bold text-emerald">{stats.paid}</p>
            <p className="text-xs text-foreground/40 font-body">Paid</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="font-display text-2xl font-bold text-amber-500">{stats.reserved}</p>
            <p className="text-xs text-foreground/40 font-body">Reserved</p>
          </CardContent>
        </Card>
      </div>

      {/* Bookings list */}
      {bookings.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-foreground/50 font-body">No bookings yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {(bookings as Array<{
            id: string;
            status: string;
            seats_requested: number;
            created_at: string;
            travel_date?: string | null;
            payment_expires_at?: string | null;
            traveler?: { name?: string | null; email?: string | null } | null;
            route?: {
              fare?: number | string | null;
              general_route?: { origin_city?: string | null; destination_city?: string | null } | null;
              operator?: { business_name?: string | null } | null;
            } | null;
          }>).map((booking) => {
            const route = booking.route;
            const status = STATUS_CONFIG[booking.status] || { label: booking.status, variant: 'muted' as const };

            return (
              <Card key={booking.id}>
                <CardContent className="py-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground font-body truncate">
                        {route?.general_route?.origin_city} → {route?.general_route?.destination_city}
                      </p>
                      <p className="text-xs text-foreground/40 font-body">
                        {route?.operator?.business_name} · {booking.traveler?.name || booking.traveler?.email}
                      </p>
                    </div>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs text-foreground/40 font-body flex-wrap">
                    <div className="flex items-center gap-3 flex-wrap">
                      {booking.travel_date && (
                        <>
                          <span className="font-medium text-pine dark:text-emerald">
                            {new Date(booking.travel_date + 'T00:00:00').toLocaleDateString('en-NG', {
                              day: 'numeric', month: 'short', year: 'numeric',
                            })}
                          </span>
                          <span>·</span>
                        </>
                      )}
                      <span>{booking.seats_requested} seat{booking.seats_requested !== 1 ? 's' : ''}</span>
                      <span>·</span>
                      <span>₦{(Number(route?.fare || 0) * booking.seats_requested).toLocaleString()}</span>
                      <span>·</span>
                      <span>{new Date(booking.created_at).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })}</span>
                    </div>
                    {booking.status === 'RESERVED' && booking.payment_expires_at && (
                      <ReservationCountdown
                        expiresAt={booking.payment_expires_at}
                        serverNowMs={serverNowMs}
                        variant="inline"
                        prefixText="Expires in"
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
