'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { PaystackBank } from '@/lib/paystack';
import {
  createOperatorSubaccount,
  saveManualSubaccountCode,
  toggleOperatorSubaccount,
} from '../actions';

interface SubaccountPanelProps {
  operatorId: string;
  subaccountCode: string | null;
  bankCode: string | null;
  subaccountEnabled: boolean;
  globalEnabled: boolean;
  submittedBankName?: string | null;
  submittedAccountNumber?: string | null;
  banks: PaystackBank[];
}

export function SubaccountPanel({
  operatorId,
  subaccountCode,
  bankCode,
  subaccountEnabled,
  globalEnabled,
  submittedBankName,
  submittedAccountNumber,
  banks,
}: SubaccountPanelProps) {
  const [creating, setCreating] = useState(false);
  const [savingCode, setSavingCode] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [enabled, setEnabled] = useState(subaccountEnabled);
  const [currentCode, setCurrentCode] = useState(subaccountCode);
  const router = useRouter();

  // Pre-match bank code from submitted bank name when possible
  const matchedBankCode = bankCode || (
    submittedBankName
      ? banks.find((b) => b.name.toLowerCase().includes(submittedBankName.trim().toLowerCase()))?.code ?? ''
      : ''
  );

  async function handleToggleOperator() {
    setError('');
    setSuccess('');
    setToggling(true);
    const next = !enabled;
    const res = await toggleOperatorSubaccount(operatorId, next);
    if (res.error) {
      setError(res.error);
    } else {
      setEnabled(next);
      setSuccess(`Subaccount split ${next ? 'enabled' : 'disabled'} for this operator.`);
      router.refresh();
    }
    setToggling(false);
  }

  async function handleCreateSubaccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreating(true);
    const formData = new FormData(e.currentTarget);
    const res = await createOperatorSubaccount(operatorId, formData);
    if (res.error) {
      setError(res.error);
    } else if (res.subaccountCode) {
      setCurrentCode(res.subaccountCode);
      setEnabled(formData.get('enable_immediately') === 'true');
      setSuccess(`Paystack subaccount ${res.subaccountCode} created and linked.`);
      router.refresh();
    }
    setCreating(false);
  }

  async function handleSaveManual(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingCode(true);
    const formData = new FormData(e.currentTarget);
    const codeVal = (formData.get('paystack_subaccount_code') as string | null)?.trim() || null;
    const res = await saveManualSubaccountCode(operatorId, formData);
    if (res.error) {
      setError(res.error);
    } else {
      setCurrentCode(codeVal);
      setEnabled(Boolean(codeVal));
      setShowManual(false);
      setSuccess(codeVal ? `Saved subaccount ${codeVal}.` : 'Cleared subaccount code.');
      router.refresh();
    }
    setSavingCode(false);
  }

  return (
    <div className="space-y-5">
      {/* Global switch notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-muted-bg/60 dark:bg-white/[0.03] border border-mist dark:border-white/10">
        <p className="text-xs font-body text-foreground/70">
          Global platform subaccount split is currently{' '}
          <strong className={globalEnabled ? 'text-pine dark:text-emerald' : 'text-foreground'}>
            {globalEnabled ? 'ON' : 'OFF'}
          </strong>
          {!globalEnabled && ' - turn it ON in Settlements when you want checkouts to split.'}
        </p>
        <Link href="/admin/settlement" className="text-xs font-semibold font-body text-emerald hover:underline shrink-0">
          Manage Global Switch
        </Link>
      </div>

      {/* Active subaccount status + per-operator toggle */}
      {currentCode && (
        <div className="p-4 rounded-2xl border border-mist dark:border-white/10 bg-white dark:bg-dark-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-foreground/45 font-label mb-1">Linked Paystack Subaccount</p>
            <p className="font-mono text-sm font-bold text-foreground">{currentCode}</p>
            <p className="text-xs text-foreground/55 font-body mt-1">
              {enabled
                ? (globalEnabled
                  ? 'Active - new bookings for this operator split directly via Paystack.'
                  : 'Ready - waiting for global Paystack Subaccount switch to be turned ON.')
                : 'Paused for this operator - payments go to ArriveLink main account.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Toggle subaccount for this operator"
            disabled={toggling}
            onClick={handleToggleOperator}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald disabled:opacity-50 ${
              enabled ? 'bg-emerald' : 'bg-foreground/20 dark:bg-white/20'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                enabled ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      )}

      {/* Create Paystack subaccount via API */}
      <form onSubmit={handleCreateSubaccount} className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-foreground/50 font-body">
          {currentCode ? 'Replace Subaccount via Paystack' : 'Create & Link Paystack Subaccount'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`subaccount-bank-${operatorId}`}
              className="font-body text-sm font-medium text-foreground"
            >
              Settlement Bank <span className="text-emerald">*</span>
            </label>
            <select
              id={`subaccount-bank-${operatorId}`}
              name="bank_code"
              defaultValue={matchedBankCode}
              required
              className="w-full px-4 py-3 rounded-xl border border-mist dark:border-white/10 font-body text-sm text-foreground bg-white dark:bg-dark-surface focus:outline-none focus:ring-2 focus:ring-pine/30 focus:border-pine transition-all duration-200"
            >
              <option value="">
                {banks.length > 0 ? 'Select bank...' : 'Unable to load banks (check Paystack key)'}
              </option>
              {banks.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Account Number (10 digits)"
            name="account_number"
            defaultValue={submittedAccountNumber ?? ''}
            placeholder="0123456789"
            maxLength={10}
            pattern="\d{10}"
            showRequiredMark
            required
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm font-body text-foreground/80 cursor-pointer">
          <input
            type="checkbox"
            name="enable_immediately"
            value="true"
            defaultChecked
            className="w-4 h-4 rounded border-mist accent-forest dark:accent-emerald cursor-pointer"
          />
          Enable subaccount for this operator once created
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" loading={creating} size="sm" disabled={banks.length === 0}>
            {currentCode ? 'Create New Subaccount' : 'Create Paystack Subaccount'}
          </Button>
          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="text-xs font-medium font-body text-foreground/55 hover:text-foreground underline cursor-pointer"
          >
            {showManual ? 'Hide manual code entry' : 'Already have an ACCT_ code? Enter manually'}
          </button>
        </div>
      </form>

      {/* Manual ACCT_ entry */}
      {showManual && (
        <form onSubmit={handleSaveManual} className="p-4 rounded-xl bg-muted-bg/50 dark:bg-white/[0.02] border border-mist dark:border-white/10 space-y-3">
          <Input
            label="Existing Paystack Subaccount Code"
            name="paystack_subaccount_code"
            defaultValue={currentCode ?? ''}
            placeholder="ACCT_xxxxxxxxxx"
            hint="Leave blank and save to remove the linked subaccount."
          />
          <Button type="submit" variant="secondary" size="sm" loading={savingCode}>
            Save Subaccount Code
          </Button>
        </form>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-error-bg border border-error-border">
          <p className="text-sm text-error font-body">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-xl bg-mist dark:bg-emerald/10 border border-emerald/20">
          <p className="text-sm text-pine dark:text-emerald font-body">{success}</p>
        </div>
      )}
    </div>
  );
}
