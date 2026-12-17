/**
 * Captures the current server epoch milliseconds outside component render bodies
 * so Server Components can pass a deterministic render timestamp cleanly.
 */
export function getServerNowMs(): number {
  return Date.now();
}
