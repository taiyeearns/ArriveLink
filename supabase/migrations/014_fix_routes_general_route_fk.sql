-- ============================================================================
-- 014_fix_routes_general_route_fk.sql
-- ArriveLink - Restore missing foreign key routes_general_route_id_fkey
-- Migration 011 dropped general_routes CASCADE and used ADD COLUMN IF NOT EXISTS,
-- which kept the column without re-attaching the foreign key constraint.
-- ============================================================================

ALTER TABLE public.routes
  DROP CONSTRAINT IF EXISTS routes_general_route_id_fkey;

ALTER TABLE public.routes
  ADD CONSTRAINT routes_general_route_id_fkey
  FOREIGN KEY (general_route_id)
  REFERENCES public.general_routes(id)
  ON DELETE RESTRICT;

NOTIFY pgrst, 'reload schema';
