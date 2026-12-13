-- ============================================================================
-- 018_state_locations.sql
-- Admin-managed additions and removals for state cities/regions
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.state_locations (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  state      text        NOT NULL,
  city       text        NOT NULL,
  action     text        NOT NULL CHECK (action IN ('add', 'remove')),
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_state_location_entry UNIQUE (state, city)
);

CREATE INDEX IF NOT EXISTS idx_state_locations_state ON public.state_locations (state);

ALTER TABLE public.state_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "state_locations_select_all" ON public.state_locations;
CREATE POLICY "state_locations_select_all"
  ON public.state_locations FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "state_locations_insert_admin" ON public.state_locations;
CREATE POLICY "state_locations_insert_admin"
  ON public.state_locations FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "state_locations_update_admin" ON public.state_locations;
CREATE POLICY "state_locations_update_admin"
  ON public.state_locations FOR UPDATE
  TO authenticated
  USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "state_locations_delete_admin" ON public.state_locations;
CREATE POLICY "state_locations_delete_admin"
  ON public.state_locations FOR DELETE
  TO authenticated
  USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  );
