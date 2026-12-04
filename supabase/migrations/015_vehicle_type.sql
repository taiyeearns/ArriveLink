-- ============================================================================
-- 015_vehicle_type.sql
-- ArriveLink - Add vehicle_type column to routes
-- Supports Bus, Minivan (Sienna), SUV, and Car vehicle listings.
-- ============================================================================

ALTER TABLE public.routes
  ADD COLUMN IF NOT EXISTS vehicle_type text NOT NULL DEFAULT 'Bus';

COMMENT ON COLUMN public.routes.vehicle_type IS
  'Vehicle category for this route listing (e.g. Bus, Minivan (Sienna), SUV, Car).';

NOTIFY pgrst, 'reload schema';
