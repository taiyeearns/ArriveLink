'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import {
  RESERVATION_WINDOW_MINUTES,
  MAX_CANCELLATIONS,
  CANCELLATION_COOLDOWN_HOURS,
  MIN_BOOKING_DATE,
} from '@/lib/constants';
import { sendAdminNewBookingEmail } from '@/lib/email';

// --------------------------------------------------------------------------
// Route join fragment (used in all booking queries)
// --------------------------------------------------------------------------
const ROUTE_SELECT = `
  id, fare, departure_time, pickup_terminal, dropoff_terminal, bus_number,
  general_route:general_routes!routes_general_route_id_fkey(
    origin_city, origin_state, destination_city, destination_state
  ),
  operator:operators!routes_operator_id_fkey(business_name)
`;

// --------------------------------------------------------------------------
// Traveler actions
// --------------------------------------------------------------------------

export async function getRouteForBooking(routeId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('routes')
    .select(`
      *,
      general_route:general_routes!routes_general_route_id_fkey(
        id, origin_city, origin_state, destination_city, destination_state
      ),
      operator:operators!routes_operator_id_fkey(id, business_name)
    `)
    .eq('id', routeId)
    .eq('active', true)
    .single();

  if (error) return null;
  return data;
}

export async function createBooking(routeId: string, seatsRequested: number, travelDate?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  if (seatsRequested < 1) return { error: 'Must request at least 1 seat' };
  if (travelDate && travelDate < MIN_BOOKING_DATE) {
    return { error: 'Bookings open from 10 December 2026. Please select 10 December or later.' };
  }

  // Sweep any expired reservations so held seats return before checking availability
  await sweepExpiredReservations();

  const admin = createAdminClient();

  // Check cancellation lockout
  const { data: userData } = await admin
    .from('users')
    .select('cancel_count, cancel_lockout_until')
    .eq('id', user.id)
    .single();

  if (userData?.cancel_lockout_until) {
    const lockoutEnd = new Date(userData.cancel_lockout_until);
    if (lockoutEnd > new Date()) {
      const minutesLeft = Math.ceil((lockoutEnd.getTime() - Date.now()) / 60000);
      return { error: `Booking locked for ${minutesLeft} more minute(s) due to recent cancellations. Please try again later.` };
    }
  }

  // Set 10-minute payment window (strict expiry, no grace period)
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + RESERVATION_WINDOW_MINUTES);

  // Atomically hold the seats and create the RESERVED booking under a route
  // row lock, so two simultaneous requests can never oversell the last seat.
  const { data: booking, error: bookingError } = await admin.rpc('create_booking_atomic', {
    p_route_id: routeId,
    p_traveler_id: user.id,
    p_seats: seatsRequested,
    p_expires_at: expiresAt.toISOString(),
    p_travel_date: travelDate || null,
  });

  if (bookingError) return { error: bookingError.message };

  // Notify admin of new booking (non-fatal)
  try {
    const { data: routeData } = await admin
      .from('routes')
      .select(`
        fare,
        general_route:general_routes!routes_general_route_id_fkey(origin_city, destination_city)
      `)
      .eq('id', routeId)
      .single();
    const { data: userProfile } = await admin
      .from('users')
      .select('name, email')
      .eq('id', user.id)
      .single();
    const typedRoute = routeData as {
      fare?: number | string | null;
      general_route?: { origin_city?: string | null; destination_city?: string | null } | null;
    } | null;
    const gr = typedRoute?.general_route;
    await sendAdminNewBookingEmail({
      travelerName: userProfile?.name || 'Unknown',
      travelerEmail: userProfile?.email || '',
      route: gr ? `${gr.origin_city} to ${gr.destination_city}` : 'Unknown route',
      seats: seatsRequested,
      fare: Number(typedRoute?.fare || 0) * seatsRequested,
      bookingId: (booking as { id?: string } | null)?.id || '',
    });
  } catch { /* non-fatal */ }

  return { data: booking };
}

export async function cancelBooking(bookingId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const admin = createAdminClient();

  // Atomically claim the RESERVED booking so double-clicks cannot double-return seats
  const { data: cancelled } = await admin
    .from('bookings')
    .update({ status: 'CANCELLED' })
    .eq('id', bookingId)
    .eq('traveler_id', user.id)
    .eq('status', 'RESERVED')
    .select('id, route_id, seats_requested')
    .maybeSingle();

  if (!cancelled) return { error: 'Only reserved bookings can be cancelled' };

  // Return seats clamped to seats_total
  const { data: routeRow } = await admin
    .from('routes')
    .select('seats_available, seats_total')
    .eq('id', cancelled.route_id)
    .maybeSingle();

  if (routeRow) {
    await admin
      .from('routes')
      .update({
        seats_available: Math.min(
          routeRow.seats_total,
          routeRow.seats_available + cancelled.seats_requested
        ),
      })
      .eq('id', cancelled.route_id);
  }

  // Increment cancel count
  const { data: userData } = await admin
    .from('users')
    .select('cancel_count, cancel_lockout_until')
    .eq('id', user.id)
    .single();

  const newCount = (userData?.cancel_count || 0) + 1;

  if (newCount >= MAX_CANCELLATIONS) {
    // Lock out for cooldown period, reset counter
    const lockoutUntil = new Date();
    lockoutUntil.setHours(lockoutUntil.getHours() + CANCELLATION_COOLDOWN_HOURS);
    await admin
      .from('users')
      .update({ cancel_count: 0, cancel_lockout_until: lockoutUntil.toISOString() })
      .eq('id', user.id);
  } else {
    await admin
      .from('users')
      .update({ cancel_count: newCount })
      .eq('id', user.id);
  }

  return { success: true, cancelCount: newCount };
}

/**
 * Expire all RESERVED bookings whose payment_expires_at has passed and release
 * their seats atomically across Traveler, Operator, and Admin views.
 */
export async function sweepExpiredReservations() {
  const admin = createAdminClient();

  try {
    await admin.rpc('expire_stale_reservations');
  } catch {
    // Fallback loop below handles expiration even if RPC is unavailable
  }

  const nowIso = new Date().toISOString();
  const { data: overdue } = await admin
    .from('bookings')
    .select('id')
    .eq('status', 'RESERVED')
    .not('payment_expires_at', 'is', null)
    .lte('payment_expires_at', nowIso);

  if (!overdue || overdue.length === 0) return;

  for (const row of overdue) {
    await expireReservation(row.id);
  }
}

export async function expireReservation(bookingId: string) {
  const admin = createAdminClient();
  const nowIso = new Date().toISOString();

  // Atomic claim: only return seats if we transitioned this row from RESERVED -> EXPIRED
  const { data: claimed } = await admin
    .from('bookings')
    .update({ status: 'EXPIRED' })
    .eq('id', bookingId)
    .eq('status', 'RESERVED')
    .lte('payment_expires_at', nowIso)
    .select('id, route_id, seats_requested')
    .maybeSingle();

  if (!claimed) return;

  const { data: routeRow } = await admin
    .from('routes')
    .select('seats_available, seats_total')
    .eq('id', claimed.route_id)
    .maybeSingle();

  if (routeRow) {
    await admin
      .from('routes')
      .update({
        seats_available: Math.min(
          routeRow.seats_total,
          routeRow.seats_available + claimed.seats_requested
        ),
      })
      .eq('id', claimed.route_id);
  }
}

export async function getMyBookings() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  await sweepExpiredReservations();

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('bookings')
    .select(`
      *,
      route:routes(${ROUTE_SELECT})
    `)
    .eq('traveler_id', user.id)
    .order('created_at', { ascending: false });

  if (error) return [];
  return data;
}

export async function getBookingStatus(bookingId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  await sweepExpiredReservations();

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('bookings')
    .select(`
      *,
      route:routes(${ROUTE_SELECT})
    `)
    .eq('id', bookingId)
    .eq('traveler_id', user.id)
    .single();

  if (error) return null;
  return data;
}

// --------------------------------------------------------------------------
// Operator actions (read-only view, no accept/reject)
// --------------------------------------------------------------------------

async function getMyOperatorId(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data: rep } = await admin
    .from('operator_reps')
    .select('operator_id')
    .eq('user_id', user.id)
    .single();

  return rep?.operator_id ?? null;
}

export async function getOperatorBookings() {
  const operatorId = await getMyOperatorId();
  if (!operatorId) return [];

  await sweepExpiredReservations();

  const admin = createAdminClient();

  const { data: routes } = await admin
    .from('routes')
    .select('id')
    .eq('operator_id', operatorId);

  if (!routes || routes.length === 0) return [];

  const routeIds = routes.map((r) => r.id);

  const { data, error } = await admin
    .from('bookings')
    .select(`
      *,
      traveler:users!bookings_traveler_id_fkey(name, email, phone),
      route:routes(
        id, fare, departure_time, seats_total, seats_available, pickup_terminal, dropoff_terminal, bus_number,
        general_route:general_routes!routes_general_route_id_fkey(
          origin_city, origin_state, destination_city, destination_state
        )
      )
    `)
    .in('route_id', routeIds)
    .order('created_at', { ascending: false });

  if (error) return [];
  return data;
}
