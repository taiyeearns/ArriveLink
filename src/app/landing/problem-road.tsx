'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { GradientBoldCard } from '@/components/ui/gradient-bold-card';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const DESKTOP_ROAD_PATH =
  'M 500 80 C 500 320, 260 460, 260 760 C 260 1080, 740 1140, 740 1440 C 740 1740, 260 1760, 260 2060 C 260 2260, 500 2280, 500 2410 L 500 2530';

const DESKTOP_DETOUR_PATH =
  'M 260 660 C 330 630, 360 720, 330 790 C 300 860, 260 850, 260 860';

const MOBILE_ROAD_PATH =
  'M 64 80 C 64 440, 88 760, 72 1180 C 58 1580, 90 1980, 68 2380 L 68 2530';

function TopDownBusSvg({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 64 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Ground drop shadow */}
      <rect x="11" y="10" width="46" height="96" rx="14" fill="#000000" fillOpacity="0.4" />

      {/* Four wheel blocks */}
      <rect x="6" y="22" width="6" height="16" rx="2.5" fill="#0A3D1F" stroke="#E8FFF0" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="52" y="22" width="6" height="16" rx="2.5" fill="#0A3D1F" stroke="#E8FFF0" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="6" y="74" width="6" height="16" rx="2.5" fill="#0A3D1F" stroke="#E8FFF0" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="52" y="74" width="6" height="16" rx="2.5" fill="#0A3D1F" stroke="#E8FFF0" strokeOpacity="0.35" strokeWidth="1" />

      {/* Side mirrors */}
      <path d="M9 84L3 82V87L9 88Z" fill="#7FE88A" />
      <path d="M55 84L61 82V87L55 88Z" fill="#7FE88A" />

      {/* Rounded bus body */}
      <rect x="10" y="8" width="44" height="96" rx="13" fill="#1A6B35" stroke="#7FE88A" strokeWidth="2" />

      {/* Roof panel & central seam */}
      <rect x="15" y="16" width="34" height="58" rx="8" fill="#2ECC71" fillOpacity="0.24" stroke="#E8FFF0" strokeOpacity="0.28" strokeWidth="1.2" />
      <line x1="32" y1="22" x2="32" y2="68" stroke="#E8FFF0" strokeOpacity="0.3" strokeWidth="1.5" strokeLinecap="round" />

      {/* Rear window */}
      <rect x="18" y="12" width="28" height="6" rx="3" fill="#0A3D1F" />

      {/* Front windshield (bottom = forward direction down the road) */}
      <path
        d="M15 79H49L46.5 93C46 95.5 44 97 41.5 97H22.5C20 97 18 95.5 17.5 93L15 79Z"
        fill="#E8FFF0"
        stroke="#0A3D1F"
        strokeWidth="1.5"
      />

      {/* Headlights */}
      <rect x="16" y="99" width="8" height="3.5" rx="1.75" fill="#7FE88A" />
      <rect x="40" y="99" width="8" height="3.5" rx="1.75" fill="#7FE88A" />
    </svg>
  );
}

interface StopMarkerProps {
  number: '1' | '2' | '3';
  desktopLeftClass: string;
  signRef: React.RefObject<HTMLDivElement | null>;
  pulseRef: React.RefObject<HTMLSpanElement | null>;
}

function StopSignpost({ number, desktopLeftClass, signRef, pulseRef }: StopMarkerProps) {
  return (
    <div
      className={`pointer-events-none absolute top-1/2 -translate-y-1/2 left-[2.3rem] sm:left-[2.5rem] lg:-translate-x-1/2 ${desktopLeftClass} z-20 flex items-center justify-center`}
    >
      <span
        ref={pulseRef}
        aria-hidden="true"
        className="absolute inset-0 rounded-full border-2 border-emerald pointer-events-none"
      />
      <div
        ref={signRef}
        className="relative w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-forest border-2 border-emerald text-emerald font-mono text-base lg:text-lg font-extrabold flex items-center justify-center shadow-lg"
      >
        {number}
      </div>
    </div>
  );
}

export function ProblemRoad() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopOverlayPathRef = useRef<SVGPathElement | null>(null);
  const desktopDashMaskPathRef = useRef<SVGPathElement | null>(null);
  const desktopDetourMaskPathRef = useRef<SVGPathElement | null>(null);
  const mobileOverlayPathRef = useRef<SVGPathElement | null>(null);
  const mobileDashMaskPathRef = useRef<SVGPathElement | null>(null);
  const desktopBusRef = useRef<HTMLDivElement | null>(null);
  const mobileBusRef = useRef<HTMLDivElement | null>(null);

  const stop1CardRef = useRef<HTMLElement | null>(null);
  const stop2CardRef = useRef<HTMLElement | null>(null);
  const stop3CardRef = useRef<HTMLElement | null>(null);

  const stop1SignRef = useRef<HTMLDivElement | null>(null);
  const stop2SignRef = useRef<HTMLDivElement | null>(null);
  const stop3SignRef = useRef<HTMLDivElement | null>(null);

  const stop1PulseRef = useRef<HTMLSpanElement | null>(null);
  const stop2PulseRef = useRef<HTMLSpanElement | null>(null);
  const stop3PulseRef = useRef<HTMLSpanElement | null>(null);

  // Stop scene refs (Task 4)
  const parkSignRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const busLeftTagRef = useRef<HTMLSpanElement | null>(null);
  const strikeLineRef = useRef<HTMLSpanElement | null>(null);
  const stop2PriceRef = useRef<HTMLSpanElement | null>(null);
  const questionSignRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const fogBandRef = useRef<HTMLDivElement | null>(null);

  // Exit + parallax refs (Task 5)
  const exitLightOverlayRef = useRef<HTMLDivElement | null>(null);
  const exitLineRef = useRef<HTMLDivElement | null>(null);
  const caseImageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxShapeLeftRef = useRef<HTMLDivElement | null>(null);
  const parallaxShapeRightRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      function buildStopReveals(tl: gsap.core.Timeline, isDesktop: boolean) {
        const stops = [
          {
            label: 'stop1',
            at: 0.25,
            card: stop1CardRef.current,
            sign: stop1SignRef.current,
            pulse: stop1PulseRef.current,
            tilt: isDesktop ? -2.5 : 0,
          },
          {
            label: 'stop2',
            at: 0.54,
            card: stop2CardRef.current,
            sign: stop2SignRef.current,
            pulse: stop2PulseRef.current,
            tilt: isDesktop ? 2.5 : 0,
          },
          {
            label: 'stop3',
            at: 0.78,
            card: stop3CardRef.current,
            sign: stop3SignRef.current,
            pulse: stop3PulseRef.current,
            tilt: isDesktop ? -2.5 : 0,
          },
        ];

        for (const s of stops) {
          tl.addLabel(s.label, s.at);

          if (s.card) {
            gsap.set(s.card, {
              opacity: 0,
              y: 40,
              rotation: s.tilt,
            });
            tl.to(
              s.card,
              {
                opacity: 1,
                y: 0,
                rotation: 0,
                duration: 0.14,
                ease: 'power2.out',
              },
              `${s.label}-=0.09`
            );
          }

          if (s.sign) {
            gsap.set(s.sign, {
              scale: 0.6,
              opacity: 0.5,
            });
            tl.to(
              s.sign,
              {
                scale: 1,
                opacity: 1,
                duration: 0.08,
                ease: 'back.out(1.7)',
              },
              `${s.label}-=0.04`
            );
          }

          if (s.pulse) {
            gsap.set(s.pulse, {
              scale: 0.85,
              opacity: 0,
            });
            tl.fromTo(
              s.pulse,
              { scale: 0.9, opacity: 0.75 },
              { scale: 1.9, opacity: 0, duration: 0.1, ease: 'power1.out' },
              `${s.label}-=0.01`
            );
          }
        }

        // Stop 1 Scene: looping detour draw + staggered PARK 1/2/3 signs + BUS LEFT tag
        if (isDesktop && desktopDetourMaskPathRef.current) {
          const detourLen = desktopDetourMaskPathRef.current.getTotalLength();
          gsap.set(desktopDetourMaskPathRef.current, {
            strokeDasharray: detourLen,
            strokeDashoffset: detourLen,
          });
          tl.to(
            desktopDetourMaskPathRef.current,
            { strokeDashoffset: 0, duration: 0.12, ease: 'none' },
            'stop1-=0.06'
          );
        }

        const parks = parkSignRefs.current.filter(Boolean);
        if (parks.length > 0) {
          gsap.set(parks, { opacity: 0, scale: 0.7, y: 8 });
          tl.to(
            parks,
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.08,
              stagger: 0.025,
              ease: 'back.out(1.5)',
            },
            'stop1-=0.04'
          );
        }

        if (busLeftTagRef.current) {
          gsap.set(busLeftTagRef.current, { opacity: 0, scale: 0.75 });
          tl.to(
            busLeftTagRef.current,
            { opacity: 1, scale: 1, duration: 0.06, ease: 'back.out(1.8)' },
            'stop1+=0.04'
          );
        }

        // Stop 2 Scene: strikethrough 12,000 -> price counts up from 12,000 to 22,000
        if (strikeLineRef.current) {
          gsap.set(strikeLineRef.current, { scaleX: 0, transformOrigin: 'left center' });
          tl.to(
            strikeLineRef.current,
            { scaleX: 1, duration: 0.06, ease: 'power1.out' },
            'stop2-=0.04'
          );
        }

        if (stop2PriceRef.current) {
          const priceEl = stop2PriceRef.current;
          const fareCounter = { value: 12000 };
          priceEl.textContent = '\u20a612,000';
          tl.to(
            fareCounter,
            {
              value: 22000,
              duration: 0.11,
              ease: 'power1.inOut',
              snap: { value: 500 },
              onUpdate: () => {
                priceEl.textContent = `\u20a6${Math.round(fareCounter.value).toLocaleString('en-NG')}`;
              },
            },
            'stop2-=0.02'
          );
        }

        // Stop 3 Scene: blank "?" signposts + fog band drift across road
        const questions = questionSignRefs.current.filter(Boolean);
        if (questions.length > 0) {
          gsap.set(questions, { opacity: 0, scale: 0.65 });
          tl.to(
            questions,
            {
              opacity: 1,
              scale: 1,
              duration: 0.08,
              stagger: 0.022,
              ease: 'back.out(1.6)',
            },
            'stop3-=0.04'
          );
        }

        if (fogBandRef.current) {
          gsap.set(fogBandRef.current, { xPercent: -24, opacity: 0.25 });
          tl.to(
            fogBandRef.current,
            { xPercent: 24, opacity: 0.65, duration: 0.16, ease: 'none' },
            'stop3-=0.08'
          );
        }

        // Task 5: Light parallax layers (2-3 max, transform-only +-5 yPercent across timeline)
        const caseWraps = caseImageRefs.current.filter(Boolean);
        if (caseWraps.length > 0) {
          gsap.set(caseWraps, { yPercent: -5 });
          tl.to(caseWraps, { yPercent: 5, duration: 1, ease: 'none' }, 0);
        }

        const parallaxShapes = [parallaxShapeLeftRef.current, parallaxShapeRightRef.current].filter(
          Boolean
        );
        if (parallaxShapes.length > 0) {
          gsap.set(parallaxShapes, { yPercent: -5 });
          tl.to(parallaxShapes, { yPercent: 5, duration: 1, ease: 'none' }, 0);
        }

        // Task 5: Exit sequence (subtle background handoff into How It Works + exit line reveal)
        if (exitLightOverlayRef.current) {
          gsap.set(exitLightOverlayRef.current, { opacity: 0 });
          tl.to(
            exitLightOverlayRef.current,
            { opacity: 1, duration: 0.16, ease: 'power1.inOut' },
            0.84
          );
        }

        if (exitLineRef.current) {
          gsap.set(exitLineRef.current, { opacity: 0, y: 24 });
          tl.to(
            exitLineRef.current,
            { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
            0.88
          );
        }
      }

      mm.add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
            reduceMotion: boolean;
          };

          if (reduceMotion) {
            return;
          }

          if (isDesktop) {
            const roadPath = desktopOverlayPathRef.current;
            const dashMask = desktopDashMaskPathRef.current;
            const busEl = desktopBusRef.current;
            if (!roadPath || !dashMask || !busEl) return;

            const totalLength = roadPath.getTotalLength();

            gsap.set([roadPath, dashMask], {
              strokeDasharray: totalLength,
              strokeDashoffset: totalLength,
            });
            const resetBusToOrigin = () => {
              busEl.style.translate = 'none';
              gsap.set(busEl, {
                top: 0,
                left: 0,
                xPercent: 0,
                yPercent: 0,
                clearProps: 'transform',
              });
            };
            resetBusToOrigin();

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: sectionEl,
                start: 'top 55%',
                end: 'bottom 85%',
                scrub: 0.6,
                invalidateOnRefresh: true,
                onRefreshInit: resetBusToOrigin,
              },
            });

            tl.to(
              [roadPath, dashMask],
              {
                strokeDashoffset: 0,
                ease: 'none',
                duration: 1,
              },
              0
            ).to(
              busEl,
              {
                motionPath: {
                  path: '#arrivelink-road-path-desktop',
                  align: '#arrivelink-road-path-desktop',
                  alignOrigin: [0.5, 0.5],
                  autoRotate: -90,
                },
                ease: 'none',
                duration: 1,
              },
              0
            );

            buildStopReveals(tl, true);

            return () => {
              busEl.style.translate = '';
            };
          } else {
            const roadPath = mobileOverlayPathRef.current;
            const dashMask = mobileDashMaskPathRef.current;
            const busEl = mobileBusRef.current;
            if (!roadPath || !dashMask || !busEl) return;

            const totalLength = roadPath.getTotalLength();

            gsap.set([roadPath, dashMask], {
              strokeDasharray: totalLength,
              strokeDashoffset: totalLength,
            });
            const resetBusToOrigin = () => {
              busEl.style.translate = 'none';
              gsap.set(busEl, {
                top: 0,
                left: 0,
                xPercent: 0,
                yPercent: 0,
                clearProps: 'transform',
              });
            };
            resetBusToOrigin();

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: sectionEl,
                start: 'top 55%',
                end: 'bottom 85%',
                scrub: 0.6,
                invalidateOnRefresh: true,
                onRefreshInit: resetBusToOrigin,
              },
            });

            tl.to(
              [roadPath, dashMask],
              {
                strokeDashoffset: 0,
                ease: 'none',
                duration: 1,
              },
              0
            ).to(
              busEl,
              {
                motionPath: {
                  path: '#arrivelink-road-path-mobile',
                  align: '#arrivelink-road-path-mobile',
                  alignOrigin: [0.5, 0.5],
                  autoRotate: -90,
                },
                ease: 'none',
                duration: 1,
              },
              0
            );

            buildStopReveals(tl, false);

            return () => {
              busEl.style.translate = '';
            };
          }
        }
      );

      const handleLoadRefresh = () => ScrollTrigger.refresh();
      window.addEventListener('load', handleLoadRefresh);
      return () => {
        window.removeEventListener('load', handleLoadRefresh);
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="the-problem"
      className="relative bg-[#0F1C14] text-white overflow-hidden min-h-[340vh] lg:min-h-[380vh] flex flex-col justify-between py-20 sm:py-24 px-5"
    >
      {/* Subtle background parallax dressing (transform-only) */}
      <div
        ref={parallaxShapeLeftRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[24%] -left-24 w-72 h-72 rounded-full bg-emerald/10 blur-3xl"
      />
      <div
        ref={parallaxShapeRightRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[62%] -right-24 w-80 h-80 rounded-full bg-pine/20 blur-3xl"
      />

      {/* Exit sequence transition tint blending bottom straight stretch into How It Works */}
      <div
        ref={exitLightOverlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-b from-transparent to-background z-10"
      />
      {/* Background road SVGs (two breakpoints so motion path scales cleanly without distortion) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full">
        {/* Desktop S-curve road */}
        <svg
          viewBox="0 0 1000 2600"
          preserveAspectRatio="xMidYMid slice"
          className="hidden lg:block w-full h-full"
        >
          <defs>
            <mask id="arrivelink-dash-mask-desktop" maskUnits="userSpaceOnUse">
              <path
                ref={desktopDashMaskPathRef}
                d={DESKTOP_ROAD_PATH}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </mask>
            <mask id="arrivelink-detour-mask-desktop" maskUnits="userSpaceOnUse">
              <path
                ref={desktopDetourMaskPathRef}
                d={DESKTOP_DETOUR_PATH}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </mask>
          </defs>

          {/* Faded untravelled asphalt base */}
          <path
            d={DESKTOP_ROAD_PATH}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.09"
            strokeWidth="54"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle untravelled dashes */}
          <path
            d={DESKTOP_ROAD_PATH}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.12"
            strokeWidth="4"
            strokeDasharray="18 18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Full-strength travelled asphalt overlay (scrubbed with scroll) */}
          <path
            ref={desktopOverlayPathRef}
            id="arrivelink-road-path-desktop"
            d={DESKTOP_ROAD_PATH}
            fill="none"
            stroke="#242724"
            strokeWidth="54"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Full-strength centre lane dashes revealed through scrubbed mask */}
          <path
            d={DESKTOP_ROAD_PATH}
            fill="none"
            stroke="#E8FFF0"
            strokeOpacity="0.82"
            strokeWidth="4"
            strokeDasharray="18 18"
            strokeLinecap="round"
            strokeLinejoin="round"
            mask="url(#arrivelink-dash-mask-desktop)"
          />

          {/* Stop 1 looping park-hopping detour (scrubbed via mask) */}
          <path
            d={DESKTOP_DETOUR_PATH}
            fill="none"
            stroke="#2ECC71"
            strokeOpacity="0.6"
            strokeWidth="3.5"
            strokeDasharray="8 8"
            strokeLinecap="round"
            mask="url(#arrivelink-detour-mask-desktop)"
          />
        </svg>

        {/* Mobile left-gutter winding road */}
        <svg
          viewBox="0 0 400 2600"
          preserveAspectRatio="xMidYMid slice"
          className="lg:hidden w-full h-full"
        >
          <defs>
            <mask id="arrivelink-dash-mask-mobile" maskUnits="userSpaceOnUse">
              <path
                ref={mobileDashMaskPathRef}
                d={MOBILE_ROAD_PATH}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </mask>
          </defs>

          {/* Faded untravelled asphalt base */}
          <path
            d={MOBILE_ROAD_PATH}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.09"
            strokeWidth="40"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle untravelled dashes */}
          <path
            d={MOBILE_ROAD_PATH}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.12"
            strokeWidth="3"
            strokeDasharray="14 14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Full-strength travelled asphalt overlay (scrubbed with scroll) */}
          <path
            ref={mobileOverlayPathRef}
            id="arrivelink-road-path-mobile"
            d={MOBILE_ROAD_PATH}
            fill="none"
            stroke="#242724"
            strokeWidth="40"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Full-strength centre lane dashes revealed through scrubbed mask */}
          <path
            d={MOBILE_ROAD_PATH}
            fill="none"
            stroke="#E8FFF0"
            strokeOpacity="0.82"
            strokeWidth="3"
            strokeDasharray="14 14"
            strokeLinecap="round"
            strokeLinejoin="round"
            mask="url(#arrivelink-dash-mask-mobile)"
          />
        </svg>
      </div>

      {/* Bus elements driven along SVG path via MotionPathPlugin (static end-park fallback when reduced motion) */}
      <div
        ref={desktopBusRef}
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute top-[92%] left-1/2 -translate-x-1/2 z-30 will-change-transform"
      >
        <TopDownBusSvg className="w-16 h-28" />
      </div>
      <div
        ref={mobileBusRef}
        aria-hidden="true"
        className="pointer-events-none lg:hidden absolute top-[92%] left-[2.3rem] sm:left-[2.5rem] -translate-x-1/2 z-30 will-change-transform"
      >
        <TopDownBusSvg className="w-11 h-20" />
      </div>

      {/* Section Heading */}
      <header className="relative z-20 max-w-2xl mx-auto text-center pl-20 sm:pl-24 lg:pl-0 pt-6 pb-16 lg:pb-24">
        <div className="inline-block px-4 sm:px-6 py-2">
          <p className="text-emerald text-sm uppercase tracking-widest font-semibold font-body mb-4">
            The Problem
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white mb-5 leading-tight">
            Sound familiar?
          </h2>
          <p className="text-mist/75 font-body text-lg max-w-xl mx-auto">
            Decades of the same chaos. We&apos;re changing it.
          </p>
        </div>
      </header>

      {/* Three Stops */}
      <div className="relative z-20 max-w-6xl mx-auto w-full flex-1 flex flex-col justify-around gap-24 lg:gap-32 py-8">
        {/* STOP 1 - Terminal Hopping (Desktop: Right, Mobile: Right of road gutter) */}
        <div className="relative flex items-center lg:justify-end min-h-[70vh] lg:min-h-[82vh]">
          <StopSignpost
            number="1"
            desktopLeftClass="lg:left-[26%]"
            signRef={stop1SignRef}
            pulseRef={stop1PulseRef}
          />

          <article
            ref={stop1CardRef}
            className="ml-20 sm:ml-24 lg:ml-0 lg:mr-4 flex-1 lg:flex-none lg:w-full min-w-0 max-w-md flex"
          >
            <GradientBoldCard
              accent="emerald"
              className="w-full !rounded-3xl shadow-xl"
              innerClassName="p-6 sm:p-8 !rounded-[22px]"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald">
                  Stop 01
                </span>
                <span
                  ref={busLeftTagRef}
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-lime/15 text-lime border border-lime/35"
                >
                  BUS LEFT
                </span>
              </div>

              {/* Park hopping mini signs */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {['PARK 1', 'PARK 2', 'PARK 3'].map((park, idx) => (
                  <span
                    key={park}
                    ref={(el) => {
                      parkSignRefs.current[idx] = el;
                    }}
                    className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                      idx === 2
                        ? 'bg-lime/15 border-lime/40 text-lime'
                        : 'bg-forest/70 border-white/15 text-mist/80'
                    }`}
                  >
                    {park}
                  </span>
                ))}
              </div>

              <div className="relative w-full aspect-[4/3] mb-5 overflow-hidden rounded-2xl bg-forest/70 border border-white/10">
                <div
                  ref={(el) => {
                    caseImageRefs.current[0] = el;
                  }}
                  className="relative w-full h-full"
                >
                  <Image
                    src="/case1.png"
                    alt="Person rushing between terminals with luggage"
                    fill
                    sizes="(max-width: 768px) 85vw, 400px"
                    className="object-contain p-3"
                    onLoad={() => ScrollTrigger.refresh()}
                  />
                </div>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl text-white mb-3">
                Terminal Hopping
              </h3>
              <p className="text-mist/80 font-body text-base leading-relaxed">
                You visit 3 motor parks before finding the right company - and the bus already left.
              </p>
            </GradientBoldCard>
          </article>
        </div>

        {/* STOP 2 - Price Surprises (Desktop: Left, Mobile: Right of road gutter) */}
        <div className="relative flex items-center lg:justify-start min-h-[70vh] lg:min-h-[82vh]">
          <StopSignpost
            number="2"
            desktopLeftClass="lg:left-[74%]"
            signRef={stop2SignRef}
            pulseRef={stop2PulseRef}
          />

          <article
            ref={stop2CardRef}
            className="ml-20 sm:ml-24 lg:ml-4 flex-1 lg:flex-none lg:w-full min-w-0 max-w-md flex"
          >
            <GradientBoldCard
              accent="mist"
              orbStyle={{ animationDelay: '-2s' }}
              className="w-full !rounded-3xl shadow-xl"
              innerClassName="p-6 sm:p-8 !rounded-[22px]"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald">
                  Stop 02
                </span>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-lime">
                  Price Jump
                </span>
              </div>

              {/* Roadside price board */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-forest/75 border border-white/10 px-4 py-3 mb-4 font-mono">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-mist/50">Listed Fare</span>
                  <span className="relative inline-block text-base font-semibold text-mist/70">
                    &#8358;12,000
                    <span
                      ref={strikeLineRef}
                      aria-hidden="true"
                      className="absolute left-0 right-0 top-1/2 h-0.5 bg-lime -translate-y-1/2"
                    />
                  </span>
                </div>
                <span className="text-mist/40 text-sm">-&gt;</span>
                <div className="flex flex-col text-right">
                  <span className="text-[10px] uppercase tracking-wider text-lime/85">At The Park</span>
                  <span ref={stop2PriceRef} className="text-xl font-extrabold text-lime tabular-nums">
                    &#8358;22,000
                  </span>
                </div>
              </div>

              <div className="relative w-full aspect-[4/3] mb-5 overflow-hidden rounded-2xl bg-forest/70 border border-white/10">
                <div
                  ref={(el) => {
                    caseImageRefs.current[1] = el;
                  }}
                  className="relative w-full h-full"
                >
                  <Image
                    src="/case2.png"
                    alt="Person shocked by price change on phone"
                    fill
                    sizes="(max-width: 768px) 85vw, 400px"
                    className="object-contain p-3"
                    onLoad={() => ScrollTrigger.refresh()}
                  />
                </div>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl text-white mb-3">
                Price Surprises
              </h3>
              <p className="text-mist/80 font-body text-base leading-relaxed">
                The website says &#8358;12,000. You arrive and they charge &#8358;22,000. No explanation.
              </p>
            </GradientBoldCard>
          </article>
        </div>

        {/* STOP 3 - Zero Information (Desktop: Right, Mobile: Right of road gutter) */}
        <div className="relative flex items-center lg:justify-end min-h-[70vh] lg:min-h-[82vh]">
          {/* Subtle fog band drifting across road & scene */}
          <div
            ref={fogBandRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-36 bg-gradient-to-r from-transparent via-mist/10 to-transparent blur-xl z-10"
          />

          <StopSignpost
            number="3"
            desktopLeftClass="lg:left-[26%]"
            signRef={stop3SignRef}
            pulseRef={stop3PulseRef}
          />

          <article
            ref={stop3CardRef}
            className="relative z-20 ml-20 sm:ml-24 lg:ml-0 lg:mr-4 flex-1 lg:flex-none lg:w-full min-w-0 max-w-md flex"
          >
            <GradientBoldCard
              accent="emerald"
              orbStyle={{ animationDelay: '-4s' }}
              className="w-full !rounded-3xl shadow-xl"
              innerClassName="p-6 sm:p-8 !rounded-[22px]"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald">
                  Stop 03
                </span>
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((q) => (
                    <span
                      key={q}
                      ref={(el) => {
                        questionSignRefs.current[q] = el;
                      }}
                      className="w-6 h-6 rounded-md bg-forest/80 border border-white/15 font-mono text-xs font-bold text-mist/75 flex items-center justify-center"
                    >
                      ?
                    </span>
                  ))}
                </div>
              </div>

              {/* Unresolved blurred schedule lines */}
              <div
                aria-hidden="true"
                className="rounded-2xl bg-forest/65 border border-white/10 px-4 py-3 mb-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-mono text-mist/60 blur-[3px] select-none">
                  <span>Lagos -&gt; Abuja Express</span>
                  <span>06:30 AM</span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-mist/50 blur-[3px] select-none">
                  <span>Verified Departure</span>
                  <span>&#8358;??,???</span>
                </div>
              </div>

              <div className="relative w-full aspect-[4/3] mb-5 overflow-hidden rounded-2xl bg-forest/70 border border-white/10">
                <div
                  ref={(el) => {
                    caseImageRefs.current[2] = el;
                  }}
                  className="relative w-full h-full"
                >
                  <Image
                    src="/case3.png"
                    alt="Person confused with no bus information"
                    fill
                    sizes="(max-width: 768px) 85vw, 400px"
                    className="object-contain p-3"
                    onLoad={() => ScrollTrigger.refresh()}
                  />
                </div>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl text-white mb-3">
                Zero Information
              </h3>
              <p className="text-mist/80 font-body text-base leading-relaxed">
                Nobody knows which company is going where, when, or what they charge.
              </p>
            </GradientBoldCard>
          </article>
        </div>
      </div>

      {/* Exit line above fold into How It Works */}
      <div
        ref={exitLineRef}
        className="relative z-20 max-w-xl mx-auto text-center pl-16 lg:pl-0 pt-14 pb-4"
      >
        <div className="inline-block rounded-full bg-[#0F1C14]/95 border border-emerald/35 px-6 py-2.5 shadow-md">
          <p className="font-body text-sm sm:text-base font-medium text-mist">
            It doesn&apos;t have to be this way.
          </p>
        </div>
      </div>
    </section>
  );
}
