'use client';

import { usePathname, useRouter } from 'next/navigation';

interface BackButtonProps {
  fallbackHref?: string;
  hideOnPaths?: string[];
  label?: string;
  compactMobile?: boolean;
  variant?: 'default' | 'overlay-dark';
  className?: string;
}

export function BackButton({
  fallbackHref = '/',
  hideOnPaths,
  label = 'Back',
  compactMobile = true,
  variant = 'default',
  className = '',
}: BackButtonProps) {
  const router = useRouter();
  const pathname = usePathname();

  if (hideOnPaths && hideOnPaths.includes(pathname)) {
    return null;
  }

  function handleBack() {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      try {
        const ref = document.referrer;
        if (!ref || new URL(ref).origin === window.location.origin) {
          router.back();
          return;
        }
      } catch {
        // Fallback below if referrer URL parsing fails
      }
    }
    router.push(fallbackHref);
  }

  const toneClass =
    variant === 'overlay-dark'
      ? 'bg-white/10 hover:bg-white/20 text-white border-white/15'
      : 'bg-muted-bg/80 dark:bg-white/5 hover:bg-mist dark:hover:bg-white/10 text-foreground border-mist dark:border-white/10';

  const sizingClass = compactMobile
    ? 'w-8 h-8 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5'
    : 'px-2.5 sm:px-3 py-1.5';

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back to previous page"
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs sm:text-sm font-body font-medium transition-colors cursor-pointer shrink-0 ${sizingClass} ${toneClass} ${className}`}
    >
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
      <span className={compactMobile ? 'hidden sm:inline' : ''}>{label}</span>
    </button>
  );
}
