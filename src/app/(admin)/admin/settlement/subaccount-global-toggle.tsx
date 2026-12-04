'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { toggleGlobalPaystackSubaccount } from './actions';

export function SubaccountGlobalToggle({ initialEnabled }: { initialEnabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleToggle() {
    setError('');
    setLoading(true);
    const next = !enabled;
    const res = await toggleGlobalPaystackSubaccount(next);
    if (res.error) {
      setError(res.error);
    } else {
      setEnabled(next);
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <Card className={enabled ? 'border-emerald/40 bg-emerald/[0.04]' : ''}>
      <CardContent className="py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display text-base font-semibold text-foreground">
                Paystack Subaccount Split
              </h2>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-body ${
                  enabled
                    ? 'bg-emerald/15 text-pine dark:text-emerald'
                    : 'bg-muted-bg dark:bg-white/10 text-foreground/60'
                }`}
              >
                {enabled ? 'ON - Direct Split Active' : 'OFF - Manual Settlement'}
              </span>
            </div>
            <p className="text-xs text-foreground/60 font-body max-w-2xl">
              {enabled
                ? 'Traveler payments automatically split via Paystack for operators with an active subaccount (operator fare settles to their subaccount; 1% convenience fee stays with ArriveLink).'
                : 'All traveler payments collect into ArriveLink main Paystack balance and settle manually here.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Toggle global Paystack subaccount splitting"
            disabled={loading}
            onClick={handleToggle}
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

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-error-bg border border-error-border">
            <p className="text-xs text-error font-body">{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
