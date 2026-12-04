-- ============================================================================
-- 017_paystack_subaccounts.sql
-- ArriveLink - Paystack Subaccount Split Support and On/Off Toggle
-- Adds platform_settings (global toggle), operator subaccount columns,
-- bank_accounts.bank_code, and payments.subaccount_code
-- ============================================================================

-- 1. Global platform settings (controls whether Paystack subaccount splits run)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id                          text        PRIMARY KEY DEFAULT 'default',
  paystack_subaccount_enabled boolean     NOT NULL DEFAULT false,
  updated_at                  timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.platform_settings (id, paystack_subaccount_enabled)
VALUES ('default', false)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'platform_settings'
      AND policyname = 'Admins can manage platform settings'
  ) THEN
    CREATE POLICY "Admins can manage platform settings"
      ON public.platform_settings FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.users u
          WHERE u.id = auth.uid() AND u.role = 'admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.users u
          WHERE u.id = auth.uid() AND u.role = 'admin'
        )
      );
  END IF;
END $$;

-- 2. Subaccount configuration on operators
ALTER TABLE public.operators
  ADD COLUMN IF NOT EXISTS paystack_subaccount_code text,
  ADD COLUMN IF NOT EXISTS paystack_bank_code text,
  ADD COLUMN IF NOT EXISTS subaccount_enabled boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.operators.paystack_subaccount_code IS
  'Paystack subaccount code (ACCT_...) used for direct fare splitting when enabled.';

COMMENT ON COLUMN public.operators.subaccount_enabled IS
  'Per-operator toggle controlling whether checkout splits to this operator subaccount.';

-- 3. Optional Paystack bank code on bank_accounts and split tracking on payments
ALTER TABLE public.bank_accounts
  ADD COLUMN IF NOT EXISTS bank_code text;

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS subaccount_code text;

NOTIFY pgrst, 'reload schema';
