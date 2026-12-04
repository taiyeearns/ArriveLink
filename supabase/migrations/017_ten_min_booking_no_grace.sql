-- ============================================================================
-- 017_ten_min_booking_no_grace.sql
-- ArriveLink - 10-Minute Reservation Window Without Grace Period
-- Removes the 2-minute grace period from create_booking_atomic and
-- expire_stale_reservations so reservations expire strictly at payment_expires_at.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_booking_atomic(
  p_route_id    uuid,
  p_traveler_id uuid,
  p_seats       int,
  p_expires_at  timestamptz,
  p_travel_date date DEFAULT NULL
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_route   public.routes%ROWTYPE;
  v_booking public.bookings%ROWTYPE;
BEGIN
  IF p_seats < 1 THEN
    RAISE EXCEPTION 'Must request at least 1 seat' USING ERRCODE = 'check_violation';
  END IF;

  -- Lock the route row so concurrent bookings serialize here.
  SELECT * INTO v_route
  FROM public.routes
  WHERE id = p_route_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Route not found' USING ERRCODE = 'no_data_found';
  END IF;

  IF NOT v_route.active THEN
    RAISE EXCEPTION 'This route is no longer active' USING ERRCODE = 'check_violation';
  END IF;

  IF v_route.seats_available < p_seats THEN
    RAISE EXCEPTION 'Only % seat(s) available', v_route.seats_available
      USING ERRCODE = 'check_violation';
  END IF;

  -- Hold the seats.
  UPDATE public.routes
  SET seats_available = seats_available - p_seats
  WHERE id = p_route_id;

  -- Create the reservation with a strict payment deadline (no grace period).
  INSERT INTO public.bookings (
    route_id, traveler_id, seats_requested, status,
    payment_expires_at, grace_expires_at, travel_date
  )
  VALUES (
    p_route_id, p_traveler_id, p_seats, 'RESERVED',
    p_expires_at, NULL,
    p_travel_date
  )
  RETURNING * INTO v_booking;

  RETURN v_booking;
END;
$$;

COMMENT ON FUNCTION public.create_booking_atomic(uuid, uuid, int, timestamptz, date) IS
  'Atomically holds seats and creates a RESERVED booking with strict payment expiry (no grace period).';

CREATE OR REPLACE FUNCTION public.expire_stale_reservations()
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expired int;
BEGIN
  WITH expired AS (
    UPDATE public.bookings
    SET status = 'EXPIRED'
    WHERE status = 'RESERVED'
      AND payment_expires_at IS NOT NULL
      AND payment_expires_at <= now()
    RETURNING route_id, seats_requested
  ),
  restored AS (
    SELECT route_id, sum(seats_requested) AS seats
    FROM expired
    GROUP BY route_id
  )
  UPDATE public.routes r
  SET seats_available = LEAST(r.seats_total, r.seats_available + x.seats)
  FROM restored x
  WHERE r.id = x.route_id;

  GET DIAGNOSTICS v_expired = ROW_COUNT;
  RETURN v_expired;
END;
$$;

COMMENT ON FUNCTION public.expire_stale_reservations() IS
  'Expires RESERVED bookings past payment_expires_at and restores held seats.';
