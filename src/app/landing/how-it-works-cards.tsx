'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getMotionSnapshot() {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerMotionSnapshot() {
  return false;
}

interface HowItWorksStep {
  step: string;
  title: string;
  body: string;
  numberColor: string;
  fillGradient: string;
  hoverBorderShadow: string;
  mobileActiveBorderShadow: string;
  mobileStickyClass: string;
}

const STEPS: HowItWorksStep[] = [
  {
    step: '01',
    title: 'Search',
    body: 'Enter your origin state, city, destination, and when you want to travel.',
    numberColor: 'text-emerald-700/65',
    fillGradient: 'from-emerald/40 to-emerald/15',
    hoverBorderShadow: 'lg:hover:border-emerald/40 lg:hover:shadow-md',
    mobileActiveBorderShadow: 'max-lg:border-emerald/45 max-lg:shadow-md',
    mobileStickyClass: 'arrivelink-how-sticky-1 z-10',
  },
  {
    step: '02',
    title: 'Compare',
    body: 'See every available bus with verified fares, departure times, and operator ratings.',
    numberColor: 'text-blue-700/65',
    fillGradient: 'from-blue-500/40 to-blue-500/15',
    hoverBorderShadow: 'lg:hover:border-blue-500/40 lg:hover:shadow-md',
    mobileActiveBorderShadow: 'max-lg:border-blue-500/45 max-lg:shadow-md',
    mobileStickyClass: 'arrivelink-how-sticky-2 z-20',
  },
  {
    step: '03',
    title: 'Reserve & Arrive',
    body: 'Tap to reserve your seat. You have 10 minutes to pay and lock it in - then travel with your e-ticket. No surprises. No stress. Just arrive.',
    numberColor: 'text-amber-700/65',
    fillGradient: 'from-amber-500/40 to-amber-500/15',
    hoverBorderShadow: 'lg:hover:border-amber-500/40 lg:hover:shadow-md',
    mobileActiveBorderShadow: 'max-lg:border-amber-500/45 max-lg:shadow-md',
    mobileStickyClass: 'arrivelink-how-sticky-3 z-30',
  },
];

const HOW_IT_WORKS_CSS = `
#arrivelink-how-section {
  --arrivelink-how-nav-h: 72px;
}
@media (min-width: 768px) {
  #arrivelink-how-section {
    --arrivelink-how-nav-h: 88px;
  }
}
@media (max-width: 1023px) {
  .arrivelink-how-sticky-1 {
    position: sticky;
    top: calc(var(--arrivelink-how-nav-h) + 12px);
  }
  .arrivelink-how-sticky-2 {
    position: sticky;
    top: calc(var(--arrivelink-how-nav-h) + 28px);
  }
  .arrivelink-how-sticky-3 {
    position: sticky;
    top: calc(var(--arrivelink-how-nav-h) + 44px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .arrivelink-how-sticky-1,
  .arrivelink-how-sticky-2,
  .arrivelink-how-sticky-3 {
    position: static;
    top: auto;
  }
}
`;

export function HowItWorksCards() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const stageContentRef = useRef<HTMLDivElement | null>(null);
  const prevStepRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState(0);
  // Mobile scroll-persisted & tap-interactive colored steps
  const [mobileColoredSteps, setMobileColoredSteps] = useState<string[]>(['01']);
  const mobileUserToggledRef = useRef<Record<string, boolean>>({});

  const motionReady = useSyncExternalStore(
    subscribeReducedMotion,
    getMotionSnapshot,
    getServerMotionSnapshot
  );

  // Desktop (>=1024px): ScrollTrigger active-step detection & font/load refresh
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || !motionReady) return;

    let alive = true;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 1024px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions as {
            isDesktop: boolean;
            reduceMotion: boolean;
          };

          if (reduceMotion || !isDesktop) return;

          stepRefs.current.forEach((stepEl, idx) => {
            if (!stepEl) return;

            ScrollTrigger.create({
              id: `arrivelink-how-desktop-${idx}`,
              trigger: stepEl,
              start: 'top center',
              end: 'bottom center',
              onToggle: (self) => {
                if (self.isActive) {
                  setActiveIndex(idx);
                }
              },
              onEnter: () => setActiveIndex(idx),
              onEnterBack: () => setActiveIndex(idx),
            });
          });
        }
      );
    }, sectionRef);

    const handleRefresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', handleRefresh);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (alive) ScrollTrigger.refresh();
      });
    }

    return () => {
      alive = false;
      window.removeEventListener('load', handleRefresh);
      ctx.revert();
    };
  }, [motionReady]);

  // Mobile (<1024px): reveal & keep card color on scroll + allow click/tap toggle
  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 1023px)');
    let rafId: number | null = null;

    function syncMobileScrollColors() {
      if (!mobileQuery.matches) return;

      const vh = window.innerHeight;
      const revealTriggerTop = vh * 0.78;

      setMobileColoredSteps((prev) => {
        const next = new Set(prev);
        let changed = false;

        for (const el of stepRefs.current) {
          if (!el) continue;
          const step = el.getAttribute('data-how-step');
          if (!step) continue;
          if (mobileUserToggledRef.current[step] === false) continue;

          const rect = el.getBoundingClientRect();
          if (rect.top <= revealTriggerTop && !next.has(step)) {
            next.add(step);
            changed = true;
          }
        }

        return changed ? Array.from(next) : prev;
      });
    }

    function handleScroll() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncMobileScrollColors();
      });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    mobileQuery.addEventListener('change', handleScroll);

    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      syncMobileScrollColors();
    });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      mobileQuery.removeEventListener('change', handleScroll);
    };
  }, []);

  function handleMobileCardClick(step: string) {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(max-width: 1023px)').matches) return;

    setMobileColoredSteps((prev) => {
      const isCurrentlyColored = prev.includes(step);
      mobileUserToggledRef.current[step] = !isCurrentlyColored;
      if (isCurrentlyColored) {
        return prev.filter((s) => s !== step);
      }
      return [...prev, step];
    });
  }

  // Stage card crossfade/slide on active step change (desktop 300-450ms ease-out, transform+opacity only)
  useEffect(() => {
    if (!motionReady) return;
    if (prevStepRef.current === activeIndex) return;
    prevStepRef.current = activeIndex;

    const el = stageContentRef.current;
    if (!el) return;

    gsap.fromTo(
      el,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out', overwrite: true }
    );
  }, [activeIndex, motionReady]);

  const activeStep = STEPS[activeIndex] || STEPS[0];

  return (
    <>
      <style>{HOW_IT_WORKS_CSS}</style>
      <noscript>
        <style>{`
          #arrivelink-how-section { display: block !important; }
          #arrivelink-how-section [data-how-stage] { display: none !important; }
          #arrivelink-how-section .arrivelink-how-sticky-1,
          #arrivelink-how-section .arrivelink-how-sticky-2,
          #arrivelink-how-section .arrivelink-how-sticky-3 {
            position: static !important;
            top: auto !important;
          }
          #arrivelink-how-section [data-how-step] {
            min-height: 0 !important;
            display: block !important;
            margin-bottom: 1.5rem;
          }
          #arrivelink-how-section [data-how-card] {
            opacity: 1 !important;
            transform: none !important;
            height: auto !important;
          }
        `}</style>
      </noscript>

      <div
        ref={sectionRef}
        id="arrivelink-how-section"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start motion-reduce:block"
      >
        {/* Left column: Sticky stage on desktop (>=1024px) */}
        <div className="lg:col-span-5 lg:sticky lg:top-[88px] lg:min-h-[calc(100vh-88px)] lg:flex lg:flex-col lg:justify-center lg:py-8 motion-reduce:static motion-reduce:min-h-0 motion-reduce:block">
          <p className="text-emerald text-base uppercase tracking-widest font-semibold font-body mb-4 text-center lg:text-left">
            How It Works
          </p>
          <h2 className="font-display font-semibold tracking-[-0.03em] text-[2.75rem] sm:text-[3.5rem] lg:text-[4.25rem] xl:text-[4.5rem] text-forest leading-[1.06] mb-6 lg:mb-10 text-center lg:text-left">
            Three steps. Zero stress.
          </h2>

          {/* Desktop oversized stage card (hidden on mobile and reduced motion) */}
          <div data-how-stage="true" className="hidden lg:block motion-reduce:hidden">
            <div className="relative overflow-hidden rounded-[32px] p-12 border border-black/10 bg-white shadow-sm min-h-[380px] flex flex-col justify-between">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${activeStep.fillGradient} opacity-65 transition-opacity duration-300`}
              />

              <div ref={stageContentRef} className="relative z-10 flex flex-col justify-between flex-1">
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={`font-mono font-extrabold text-[4.5rem] xl:text-[5.5rem] leading-none block ${activeStep.numberColor}`}
                  >
                    {activeStep.step}
                  </span>
                  <div className="flex items-center gap-2" aria-hidden="true">
                    {STEPS.map((s, idx) => (
                      <span
                        key={s.step}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          idx === activeIndex ? 'w-8 bg-emerald' : 'w-2 bg-forest/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-10">
                  <h3 className="font-display font-semibold text-[2rem] xl:text-[2.5rem] leading-tight text-forest mb-4">
                    {activeStep.title}
                  </h3>
                  <p className="text-forest/80 font-body text-[20px] leading-[1.55]">
                    {activeStep.body}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Three oversized step blocks */}
        <ol className="lg:col-span-7 flex flex-col gap-10 lg:gap-0 motion-reduce:gap-6">
          {STEPS.map((item, idx) => {
            const isDesktopActive = !motionReady || activeIndex === idx;
            const isMobileColored = mobileColoredSteps.includes(item.step);

            return (
              <li
                key={item.step}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-how-step={item.step}
                onClick={() => handleMobileCardClick(item.step)}
                className={`${item.mobileStickyClass} lg:static lg:min-h-[85vh] lg:flex lg:items-center motion-reduce:min-h-0 motion-reduce:block cursor-pointer lg:cursor-default`}
              >
                <div
                  data-how-card={item.step}
                  className={`group relative w-full overflow-hidden rounded-[28px] sm:rounded-[32px] p-7 sm:p-10 lg:p-12 xl:p-14 border border-black/10 bg-white shadow-sm h-[410px] sm:h-[430px] lg:h-auto lg:min-h-[360px] flex flex-col justify-between transition-[opacity,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:h-auto ${
                    item.hoverBorderShadow
                  } ${isDesktopActive ? 'lg:opacity-100' : 'lg:opacity-35'} ${
                    isMobileColored ? item.mobileActiveBorderShadow : ''
                  }`}
                >
                  {/* Bottom-to-top translucent gradient fill on solid opaque white card */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${item.fillGradient} transition-transform duration-500 ease-out will-change-transform motion-reduce:transition-none lg:translate-y-full lg:group-hover:translate-y-0 ${
                      isMobileColored ? 'max-lg:translate-y-0' : 'max-lg:translate-y-full'
                    }`}
                  />

                  {/* Card content */}
                  <div className="relative z-10">
                    <span
                      className={`font-mono font-extrabold text-[3.5rem] sm:text-[4.5rem] lg:text-[5.25rem] leading-none block mb-5 sm:mb-6 transition-transform duration-300 lg:group-hover:scale-105 origin-left motion-reduce:transition-none ${
                        isMobileColored ? 'max-lg:scale-105' : ''
                      } ${item.numberColor}`}
                    >
                      {item.step}
                    </span>
                    <h3 className="font-display font-semibold text-[1.75rem] sm:text-[2.125rem] lg:text-[2.5rem] leading-tight text-forest mb-3 sm:mb-4">
                      {item.title}
                    </h3>
                    <p className="text-forest/80 font-body text-[18px] sm:text-[20px] leading-[1.55]">
                      {item.body}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
