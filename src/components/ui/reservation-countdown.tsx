'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';

let currentNow = 0;
const listeners = new Set<() => void>();
let intervalId: ReturnType<typeof setInterval> | null = null;

function startClockIfNeeded() {
  if (typeof window === 'undefined' || intervalId !== null) return;
  currentNow = Date.now();
  intervalId = setInterval(() => {
    currentNow = Date.now();
    listeners.forEach((cb) => cb());
  }, 1000);
}

function subscribeClock(listener: () => void) {
  listeners.add(listener);
  startClockIfNeeded();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getClientNow() {
  if (typeof window !== 'undefined' && currentNow === 0) {
    currentNow = Date.now();
  }
  return currentNow;
}

function getServerNow() {
  return 0;
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface ReservationCountdownProps {
  expiresAt: string;
  variant?: 'banner' | 'inline';
  prefixText?: string;
  onExpired?: () => void;
}

export function ReservationCountdown({
  expiresAt,
  variant = 'inline',
  prefixText,
  onExpired,
}: ReservationCountdownProps) {
  const router = useRouter();
  const now = useSyncExternalStore(subscribeClock, getClientNow, getServerNow);
  const expiredHandledRef = useRef(false);

  const deadlineMs = new Date(expiresAt).getTime();
  const isMounted = now > 0;
  const remainingMs = isMounted ? Math.max(0, deadlineMs - now) : 0;
  const isExpired = isMounted && remainingMs <= 0;

  useEffect(() => {
    if (isExpired && !expiredHandledRef.current) {
      expiredHandledRef.current = true;
      onExpired?.();
      router.refresh();
    }
  }, [isExpired, onExpired, router]);

  if (!isMounted) {
    if (variant === 'banner') {
      return (
        <div className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-emerald/10 border border-emerald/30 dark:border-mist/20">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-forest dark:text-emerald font-body font-medium">
              {prefixText || 'Time left to complete payment'}
            </p>
          </div>
          <span className="font-mono text-sm font-bold text-forest dark:text-emerald tabular-nums">
            --:--
          </span>
        </div>
      );
    }

    return (
      <span className="font-mono text-xs text-amber-600 dark:text-amber-400 font-medium tabular-nums">
        {prefixText ? `${prefixText} ` : ''}--:--
      </span>
    );
  }

  const timeStr = formatCountdown(remainingMs);
  const isUrgent = remainingMs > 0 && remainingMs <= 120_000; // last 2 minutes

  if (variant === 'banner') {
    return (
      <div
        className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
          isExpired
            ? 'bg-error-bg border-error-border text-error'
            : isUrgent
              ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-700/40 text-amber-700 dark:text-amber-300'
              : 'bg-emerald/10 border-emerald/30 dark:border-mist/20 text-forest dark:text-emerald'
        }`}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-xs sm:text-sm font-body font-medium">
            {isExpired
              ? 'Reservation expired - releasing held seats...'
              : prefixText || 'Complete payment before timer runs out'}
          </p>
        </div>
        <span className="font-mono text-sm sm:text-base font-bold tabular-nums shrink-0">
          {isExpired ? '00:00' : timeStr}
        </span>
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums ${
        isExpired
          ? 'text-error'
          : isUrgent
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-pine dark:text-emerald'
      }`}
    >
      <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>
        {isExpired ? 'Expired' : `${prefixText ? `${prefixText} ` : ''}${timeStr}`}
      </span>
    </span>
  );
}
