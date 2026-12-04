'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { sweepExpiredReservations } from '@/app/(traveler)/booking/actions';

export interface OperatorProfileRoute {
  id: string;
  fare: number;
  departure_time: string;
  seats_available: number;
  vehicle_type: string | null;
  bus_number: string | null;
  pickup_terminal: string | null;
  dropoff_terminal: string | null;
  general_route: {
    origin_city: string;
    origin_state: string;
    destination_city: string;
    destination_state: string;
  } | null;
}

export interface OperatorProfileRating {
  id: string;
  stars: number;
  created_at: string;
}

export interface OperatorProfile {
  id: string;
  business_name: string;
  tagline: string | null;
  bio: string | null;
  logo_url: string | null;
  status: string;
  created_at: string;
  routes: OperatorProfileRoute[];
  ratings: OperatorProfileRating[];
  avgRating: number | null;
}

/** Full profile for a single operator public page */
export async function getOperatorProfile(id: string): Promise<OperatorProfile | null> {
  await sweepExpiredReservations();
  const admin = createAdminClient();

  // Select '*' so missing optional columns (such as logo_url prior to migration) never error
  const { data: op, error } = await admin
    .from('operators')
    .select('*')
    .eq('id', id)
    .eq('status', 'active')
    .single();

  if (error || !op) return null;

  const { data: routes } = await admin
    .from('routes')
    .select(`
      id, fare, departure_time, seats_available,
      vehicle_type, bus_number,
      pickup_terminal, dropoff_terminal,
      general_route:general_routes!routes_general_route_id_fkey(
        origin_city, origin_state, destination_city, destination_state
      )
    `)
    .eq('operator_id', id)
    .eq('active', true)
    .gt('seats_available', 0)
    .order('departure_time');

  const { data: ratings } = await admin
    .from('ratings')
    .select('id, stars, created_at')
    .eq('operator_id', id)
    .order('created_at', { ascending: false })
    .limit(20);

  const validRatings: OperatorProfileRating[] = ratings ?? [];
  const avgRating = validRatings.length > 0
    ? validRatings.reduce((sum, r) => sum + r.stars, 0) / validRatings.length
    : null;

  return {
    id: op.id,
    business_name: op.business_name,
    tagline: op.tagline ?? null,
    bio: op.bio ?? null,
    logo_url: (op as { logo_url?: string | null }).logo_url ?? null,
    status: op.status,
    created_at: op.created_at,
    routes: (routes ?? []) as unknown as OperatorProfileRoute[],
    ratings: validRatings,
    avgRating,
  };
}

/** All active operators for the partner carousel */
export async function getPartnerOperators() {
  const admin = createAdminClient();

  const { data } = await admin
    .from('operators')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: true });

  return (data ?? []).map((op) => ({
    id: op.id,
    business_name: op.business_name,
    tagline: op.tagline ?? null,
    logo_url: (op as { logo_url?: string | null }).logo_url ?? null,
  }));
}
