'use client';

import { useSyncExternalStore } from 'react';

let currentNow = 0;
const listeners = new Set<() => void>();
let intervalId: ReturnType<typeof setInterval> | null = null;
const serverOffsetCache = new Map<number, number>();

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
    if (listeners.size === 0) {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      currentNow = 0;
    }
  };
}

function getClientNow(): number {
  if (typeof window !== 'undefined' && currentNow === 0) {
    currentNow = Date.now();
  }
  return currentNow;
}

function getServerNow(): number {
  return 0;
}

function getClockOffset(serverNowMs?: number): number {
  if (serverNowMs === undefined || typeof window === 'undefined') return 0;
  let offset = serverOffsetCache.get(serverNowMs);
  if (offset === undefined) {
    offset = serverNowMs - Date.now();
    if (serverOffsetCache.size >= 20) {
      serverOffsetCache.clear();
    }
    serverOffsetCache.set(serverNowMs, offset);
  }
  return offset;
}

/**
 * Returns epoch milliseconds aligned to `serverNowMs` when provided so client
 * countdowns and expiry states ignore device clock skew, or 0 during SSR.
 */
export function useEffectiveNow(serverNowMs?: number): number {
  const clientNow = useSyncExternalStore(subscribeClock, getClientNow, getServerNow);
  if (clientNow === 0) return 0;
  return clientNow + getClockOffset(serverNowMs);
}
