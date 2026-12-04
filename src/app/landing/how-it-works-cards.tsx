'use client';

import { useEffect, useRef, useState } from 'react';

interface HowItWorksStep {
  step: string;
  title: string;
  body: string;
  numberColor: string;
  fillGradient: string;
  desktopHoverBorderShadow: string;
  mobileActiveBorderShadow: string;
}

const STEPS: HowItWorksStep[] = [
  {
    step: '01',
    title: 'Search',
    body: 'Enter your origin state, city, destination, and when you want to travel.',
    numberColor: 'text-emerald-700/65 dark:text-emerald/60',
    fillGradient: 'from-emerald/40 to-emerald/15 dark:from-emerald/40 dark:to-emerald/15',
    desktopHoverBorderShadow:
      'md:hover:border-emerald/40 dark:md:hover:border-emerald/50 md:hover:shadow-md dark:md:hover:shadow-lg dark:md:hover:shadow-emerald/10',
    mobileActiveBorderShadow:
      'max-md:border-emerald/40 dark:max-md:border-emerald/50 max-md:shadow-md dark:max-md:shadow-lg dark:max-md:shadow-emerald/10',
  },
  {
    step: '02',
    title: 'Compare',
    body: 'See every available bus with verified fares, departure times, and operator ratings.',
    numberColor: 'text-blue-700/65 dark:text-blue-400/60',
    fillGradient: 'from-blue-500/40 to-blue-500/15 dark:from-blue-400/35 dark:to-blue-500/15',
    desktopHoverBorderShadow:
      'md:hover:border-blue-500/40 dark:md:hover:border-blue-400/50 md:hover:shadow-md dark:md:hover:shadow-lg dark:md:hover:shadow-blue-500/10',
    mobileActiveBorderShadow:
      'max-md:border-blue-500/40 dark:max-md:border-blue-400/50 max-md:shadow-md dark:max-md:shadow-lg dark:max-md:shadow-blue-500/10',
  },
  {
    step: '03',
    title: 'Reserve',
    body: 'Tap to reserve your seat. You have 10 minutes to pay and lock it in.',
    numberColor: 'text-amber-700/65 dark:text-amber-400/60',
    fillGradient: 'from-amber-500/40 to-amber-500/15 dark:from-amber-400/35 dark:to-amber-500/15',
    desktopHoverBorderShadow:
      'md:hover:border-amber-500/40 dark:md:hover:border-amber-400/50 md:hover:shadow-md dark:md:hover:shadow-lg dark:md:hover:shadow-amber-500/10',
    mobileActiveBorderShadow:
      'max-md:border-amber-500/40 dark:max-md:border-amber-400/50 max-md:shadow-md dark:max-md:shadow-lg dark:max-md:shadow-amber-500/10',
  },
  {
    step: '04',
    title: 'Arrive',
    body: 'Travel with your e-ticket. No surprises. No stress. Just arrive.',
    numberColor: 'text-purple-700/65 dark:text-purple-400/60',
    fillGradient: 'from-purple-500/40 to-purple-500/15 dark:from-purple-400/35 dark:to-purple-500/15',
    desktopHoverBorderShadow:
      'md:hover:border-purple-500/40 dark:md:hover:border-purple-400/50 md:hover:shadow-md dark:md:hover:shadow-lg dark:md:hover:shadow-purple-500/10',
    mobileActiveBorderShadow:
      'max-md:border-purple-500/40 dark:max-md:border-purple-400/50 max-md:shadow-md dark:max-md:shadow-lg dark:max-md:shadow-purple-500/10',
  },
];

export function HowItWorksCards() {
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const manualOverrideRef = useRef<{ scrollY: number } | null>(null);
  const [activeStep, setActiveStep] = useState<string | null>(null);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    let rafId: number | null = null;

    function pickFocusedCard(): string | null {
      const vh = window.innerHeight;
      const focusCenter = vh * 0.5;
      const minTop = vh * 0.22;
      const maxBottom = vh * 0.78;

      let bestStep: string | null = null;
      let bestDistance = Infinity;

      for (const el of cardRefs.current) {
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Card must overlap the central band of the viewport
        if (rect.bottom < minTop || rect.top > maxBottom) continue;

        const cardCenter = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(cardCenter - focusCenter);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestStep = el.getAttribute('data-step');
        }
      }

      return bestStep;
    }

    function syncFromViewport(force = false) {
      if (!mobileQuery.matches) {
        setActiveStep(null);
        return;
      }

      if (!force && manualOverrideRef.current) {
        if (Math.abs(window.scrollY - manualOverrideRef.current.scrollY) < 16) {
          return;
        }
        manualOverrideRef.current = null;
      }

      const next = pickFocusedCard();
      setActiveStep((prev) => (prev === next ? prev : next));
    }

    function handleScroll() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncFromViewport(false);
      });
    }

    function handleMediaChange() {
      manualOverrideRef.current = null;
      syncFromViewport(true);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    mobileQuery.addEventListener('change', handleMediaChange);

    // Sync initial position if page loads mid-section on mobile
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      syncFromViewport(true);
    });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      mobileQuery.removeEventListener('change', handleMediaChange);
    };
  }, []);

  function handleMobileCardClick(step: string) {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(max-width: 767px)').matches) return;

    manualOverrideRef.current = { scrollY: window.scrollY };
    setActiveStep((prev) => (prev === step ? null : step));
  }

  return (
    <ol className="grid gap-6 md:grid-cols-4">
      {STEPS.map((item, idx) => {
        const isMobileActive = activeStep === item.step;

        return (
          <li
            key={item.step}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            data-step={item.step}
            onClick={() => handleMobileCardClick(item.step)}
            className={`group relative overflow-hidden rounded-3xl p-8 border bg-white dark:bg-dark-surface/60 transition-all duration-300 ease-out cursor-pointer md:cursor-default md:border-black/10 dark:md:border-white/10 md:shadow-sm md:hover:-translate-y-1.5 ${
              item.desktopHoverBorderShadow
            } ${
              isMobileActive
                ? `max-md:-translate-y-1 ${item.mobileActiveBorderShadow}`
                : 'max-md:border-black/10 dark:max-md:border-white/10 max-md:shadow-sm'
            }`}
          >
            {/* Bottom-to-top translucent gradient fill */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${item.fillGradient} transition-transform duration-500 ease-out will-change-transform md:translate-y-full md:group-hover:translate-y-0 ${
                isMobileActive ? 'max-md:translate-y-0' : 'max-md:translate-y-full'
              }`}
            />

            {/* Card content */}
            <div className="relative z-10">
              <span
                className={`font-mono text-4xl font-extrabold block mb-4 transition-transform duration-300 md:group-hover:scale-105 origin-left ${
                  isMobileActive ? 'max-md:scale-105' : ''
                } ${item.numberColor}`}
              >
                {item.step}
              </span>
              <h3 className="font-display text-2xl text-forest dark:text-white mb-3">{item.title}</h3>
              <p className="text-forest/80 dark:text-white/85 font-body text-base leading-relaxed">{item.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
