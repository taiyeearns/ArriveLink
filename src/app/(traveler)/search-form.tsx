'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { STATE_NAMES, getCitiesForState } from '@/lib/nigeria-locations';
import { MIN_BOOKING_DATE } from '@/lib/constants';

// --- Searchable Select ---------------------------------------------------------

function SearchableSelect({
  id, value, onChange, options, placeholder, disabled = false, forceLight = false,
}: {
  id: string; value: string; onChange: (v: string) => void;
  options: string[]; placeholder: string; disabled?: boolean; forceLight?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = query
    ? options.filter((o) => o.toLowerCase().includes(query.toLowerCase()))
    : options;

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const base = forceLight
    ? 'bg-white border-mist text-forest'
    : 'bg-white dark:bg-dark-surface border-mist dark:border-white/10 text-foreground';

  function select(opt: string) { onChange(opt); setQuery(''); setOpen(false); }

  return (
    <div ref={ref} className="relative w-full">
      <div
        onClick={() => !disabled && setOpen((o) => !o)}
        className={`
          flex items-center gap-1.5 w-full rounded-xl border px-3.5 py-3 text-base cursor-pointer
          transition-colors focus-within:ring-2 focus-within:ring-emerald/30 focus-within:border-emerald
          ${base} ${disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : ''}
        `}
      >
        {open ? (
          <input
            id={id}
            autoFocus
            className={`flex-1 min-w-0 outline-none bg-transparent text-base ${forceLight ? 'text-forest placeholder:text-forest/45' : 'text-foreground placeholder:text-foreground/45'
              }`}
            placeholder="Type to search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className={`flex-1 truncate text-base ${value ? 'font-medium' : (forceLight ? 'text-forest/75 font-normal' : 'text-foreground/70 dark:text-foreground/75 font-normal')}`}>
            {value || placeholder}
          </span>
        )}
        <svg
          className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''} ${forceLight ? 'text-forest/70' : 'text-foreground/60'}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {open && (
        <ul className={`
          absolute z-50 mt-1 w-full max-h-48 overflow-y-auto rounded-xl border shadow-xl
          ${forceLight ? 'bg-white border-mist' : 'bg-white dark:bg-dark-surface border-mist dark:border-white/10'}
        `}>
          {filtered.length > 0 ? filtered.map((opt) => (
            <li
              key={opt}
              onMouseDown={(e) => { e.preventDefault(); select(opt); }}
              className={`
                px-3.5 py-2.5 text-base cursor-pointer transition-colors
                ${opt === value
                  ? 'bg-forest text-white'
                  : forceLight
                    ? 'text-forest hover:bg-mist'
                    : 'text-foreground hover:bg-mist dark:hover:bg-white/5'}
              `}
            >
              {opt}
            </li>
          )) : (
            <li className="px-3 py-2 text-sm opacity-40">No results</li>
          )}
        </ul>
      )}
    </div>
  );
}

// --- Custom Calendar Picker ----------------------------------------------------

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function CalendarPicker({
  value, onChange, forceLight = false,
}: {
  value: string; onChange: (v: string) => void; forceLight?: boolean;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const launchDate = new Date(MIN_BOOKING_DATE + 'T00:00:00');
  const minDate = today > launchDate ? today : launchDate;
  const minIso = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, '0')}-${String(minDate.getDate()).padStart(2, '0')}`;
  const isBeforeLaunch = today < launchDate;

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(minDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(minDate.getMonth());
  const ref = useRef<HTMLDivElement>(null);

  const selected = value ? new Date(value + 'T00:00:00') : null;

  const openCalendar = () => {
    const d = selected && selected >= minDate ? selected : minDate;
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setOpen(true);
  };

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function selectDay(day: number) {
    const d = new Date(viewYear, viewMonth, day);
    if (d < minDate) return;
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onChange(iso);
    setOpen(false);
  }

  const formatDisplay = (s: string) => {
    const d = new Date(s + 'T00:00:00');
    return d.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };

  const base = forceLight
    ? 'bg-white border-mist text-forest'
    : 'bg-white dark:bg-dark-surface border-mist dark:border-white/10 text-foreground';

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={openCalendar}
        className={`
          flex items-center gap-2.5 w-full rounded-xl border px-3.5 py-3 text-base text-left
          transition-colors focus:outline-none focus:ring-2 focus:ring-emerald/30 focus:border-emerald
          ${base}
        `}
      >
        <svg className={`w-5 h-5 shrink-0 ${forceLight ? 'text-forest/70' : 'text-foreground/60'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className={value ? 'font-medium' : (forceLight ? 'text-forest/75 font-normal' : 'text-foreground/70 dark:text-foreground/75 font-normal')}>
          {value ? formatDisplay(value) : 'Pick a date'}
        </span>
      </button>

      {open && (
        <div className={`
          absolute z-50 mt-1 left-0 w-72 rounded-2xl border shadow-2xl p-4
          ${forceLight ? 'bg-white border-mist text-forest' : 'bg-white dark:bg-dark-surface border-mist dark:border-white/10 text-foreground'}
        `}>
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${forceLight ? 'hover:bg-mist text-forest/70' : 'hover:bg-mist dark:hover:bg-white/10 text-foreground/70'
                }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className={`text-sm font-semibold font-body ${forceLight ? 'text-forest' : 'text-foreground'}`}>
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${forceLight ? 'hover:bg-mist text-forest/70' : 'hover:bg-mist dark:hover:bg-white/10 text-foreground/70'
                }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 mb-1">
            {DOW.map((d) => (
              <div
                key={d}
                className={`text-center text-[10px] font-semibold py-1 ${forceLight ? 'text-forest/50' : 'text-foreground/45'
                  }`}
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;
              const cellDate = new Date(viewYear, viewMonth, day);
              const isPast = cellDate < minDate;
              const isToday = cellDate.getTime() === today.getTime();
              const selIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSel = value === selIso;

              return (
                <button
                  key={i}
                  type="button"
                  disabled={isPast}
                  onClick={() => selectDay(day)}
                  className={`
                    w-full aspect-square rounded-lg text-xs font-medium transition-colors
                    ${isSel
                      ? 'bg-forest text-white font-bold'
                      : isToday
                        ? (forceLight ? 'ring-2 ring-emerald text-forest font-bold' : 'ring-2 ring-emerald text-forest dark:text-emerald font-bold')
                        : isPast
                          ? (forceLight ? 'text-forest/25 cursor-not-allowed' : 'text-foreground/25 cursor-not-allowed')
                          : (forceLight ? 'hover:bg-mist text-forest cursor-pointer' : 'hover:bg-mist dark:hover:bg-white/10 text-foreground cursor-pointer')}
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => { onChange(minIso); setOpen(false); }}
            className={`mt-3 w-full text-xs font-semibold hover:underline cursor-pointer ${forceLight ? 'text-pine' : 'text-emerald'
              }`}
          >
            {isBeforeLaunch ? 'Dec 10 (Booking opens)' : 'Today'}
          </button>
          {isBeforeLaunch && (
            <p className={`mt-1 text-center text-[11px] font-body ${forceLight ? 'text-forest/60' : 'text-foreground/50'}`}>
              Bookings open from 10 December 2026
            </p>
          )}
        </div>
      )}
    </div>
  );
}



// --- Label --------------------------------------------------------------------

function LocationPinIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function FromBusIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="16" height="14" rx="3" />
      <path d="M4 12h16" />
      <path d="M7 18v2M17 18v2" />
      <circle cx="8" cy="15" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16" cy="15" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CityIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 20h18" />
      <path d="M5 20V9h5v11" />
      <path d="M10 20V4h6v16" />
      <path d="M16 20v-7h3v7" />
      <path d="M13 8h.01M13 11.5h.01M13 15h.01M7.5 12.5h.01M7.5 16h.01" strokeWidth={2.2} />
    </svg>
  );
}

const SEARCH_ROAD_CURVY =
  'M 18 46 C 74 12, 134 12, 180 44 C 226 76, 286 76, 342 42';
const SEARCH_ROAD_STRAIGHT = 'M 14 44 L 346 44';

function Bus3DIcon() {
  return (
    <svg
      className="w-7 h-[18px] sm:w-11 sm:h-7 drop-shadow-md"
      viewBox="0 0 46 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="23" cy="26.5" rx="17" ry="2.4" fill="#0A3D1F" fillOpacity="0.32" />

      {/* 3D roof face (top bevel) */}
      <path
        d="M8 6.5L13.5 3.5H34.5C36.8 3.5 38.7 4.9 39.6 7L41 10.5H7.2L8 6.5Z"
        fill="#2ECC71"
        stroke="#0A3D1F"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Subtle roof highlight strip */}
      <path d="M14.5 5.3H33.5" stroke="#7FE88A" strokeWidth="1.2" strokeLinecap="round" />

      {/* Main shaded side body */}
      <path
        d="M5 10.5C5 9.1 6.1 8 7.5 8H37.8C39.6 8 41.1 9.2 41.5 11L42.8 18.2C43.1 20.1 41.7 21.8 39.8 21.8H7C5.9 21.8 5 20.9 5 19.8V10.5Z"
        fill="#1A6B35"
        stroke="#0A3D1F"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />

      {/* Lower 3D skirt / depth band */}
      <path
        d="M5.2 18.2H42.3C42.5 20 41.3 21.8 39.5 21.8H7.2C6 21.8 5.2 20.8 5.2 19.6V18.2Z"
        fill="#0A3D1F"
      />

      {/* Side livery accent stripe */}
      <rect x="7" y="15.8" width="27" height="1.8" rx="0.9" fill="#2ECC71" />

      {/* Side passenger windows with recessed frames */}
      <rect x="7.8" y="10" width="6.2" height="4.8" rx="1.1" fill="#E8FFF0" stroke="#0A3D1F" strokeWidth="0.9" />
      <rect x="15.4" y="10" width="6.2" height="4.8" rx="1.1" fill="#E8FFF0" stroke="#0A3D1F" strokeWidth="0.9" />
      <rect x="23" y="10" width="6.2" height="4.8" rx="1.1" fill="#E8FFF0" stroke="#0A3D1F" strokeWidth="0.9" />

      {/* 3D angled front windshield */}
      <path
        d="M31 9.8H37.4C38.6 9.8 39.6 10.7 39.9 11.9L40.4 14.8H31V9.8Z"
        fill="#E8FFF0"
        stroke="#0A3D1F"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      {/* Windshield sheen */}
      <path d="M33.2 11L35.2 13.8" stroke="#7FE88A" strokeWidth="1.1" strokeLinecap="round" />

      {/* Front headlight */}
      <rect x="40" y="16.4" width="2.6" height="2" rx="1" fill="#7FE88A" />

      {/* Back & front wheels with 3D rims */}
      <circle cx="13" cy="22.4" r="3.4" fill="#0A3D1F" stroke="#E8FFF0" strokeWidth="1.2" />
      <circle cx="13" cy="22.4" r="1.3" fill="#2ECC71" />
      <circle cx="33.5" cy="22.4" r="3.4" fill="#0A3D1F" stroke="#E8FFF0" strokeWidth="1.2" />
      <circle cx="33.5" cy="22.4" r="1.3" fill="#2ECC71" />
    </svg>
  );
}

function RoadRibbonPaths({
  d,
  forceLight,
  pathRef,
  compact = false,
}: {
  d: string;
  forceLight: boolean;
  pathRef: React.RefObject<SVGPathElement | null>;
  compact?: boolean;
}) {
  return (
    <>
      {/* Subtle thin shadow below road */}
      <path
        d={d}
        transform={compact ? 'translate(0, 1)' : 'translate(0, 1.5)'}
        fill="none"
        stroke="#0A3D1F"
        strokeOpacity={forceLight ? 0.09 : 0.28}
        strokeWidth={compact ? 12.5 : 18.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Thin outer road border */}
      <path
        d={d}
        fill="none"
        stroke="#E2E8F0"
        strokeWidth={compact ? 12 : 18}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Light ash-gray 2D road surface */}
      <path
        d={d}
        fill="none"
        stroke="#7B8794"
        strokeWidth={compact ? 10 : 15}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Clean crisp white dashed center lane */}
      <path
        d={d}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.92}
        strokeWidth={compact ? 1.2 : 1.75}
        strokeDasharray={compact ? '4.5 4.5' : '6 6'}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Invisible geometry path used only to steer the bus */}
      <path ref={pathRef} d={d} fill="none" stroke="transparent" strokeWidth={1} />
    </>
  );
}

function CurvyRouteTrack({
  completedSteps,
  forceLight,
}: {
  completedSteps: number;
  forceLight: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const straightPathRef = useRef<SVGPathElement | null>(null);
  const curvyPathRef = useRef<SVGPathElement | null>(null);
  const currentProgressRef = useRef(completedSteps / 6);
  const targetProgressRef = useRef(completedSteps / 6);

  const [busPose, setBusPose] = useState({ xPercent: 5, yPercent: 51, angle: 0 });

  useEffect(() => {
    targetProgressRef.current = completedSteps / 6;

    const mobileQuery = window.matchMedia('(max-width: 639px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId: number | null = null;
    let lastTime = performance.now();

    function syncGeometry(progressVal: number) {
      const isSmall = mobileQuery.matches;
      const pathEl = isSmall ? straightPathRef.current : curvyPathRef.current;
      const boxEl = containerRef.current;
      if (!pathEl) return;

      const total = pathEl.getTotalLength();
      if (!total) return;

      const clamped = Math.max(0.001, Math.min(0.999, progressVal));
      const dist = clamped * total;
      const pCurr = pathEl.getPointAtLength(dist);
      const p1 = pathEl.getPointAtLength(Math.max(0, dist - 3));
      const p2 = pathEl.getPointAtLength(Math.min(total, dist + 3));

      const boxW = boxEl?.clientWidth || 360;
      const boxH = boxEl?.clientHeight || (isSmall ? 36 : 80);
      const dxPx = ((p2.x - p1.x) / 360) * boxW;
      const dyPx = ((p2.y - p1.y) / 88) * boxH;
      const rawAngle = (Math.atan2(dyPx, dxPx) * 180) / Math.PI;
      const gentleAngle = isSmall ? 0 : Math.max(-16, Math.min(16, rawAngle * 0.72));

      setBusPose({
        xPercent: (pCurr.x / 360) * 100,
        yPercent: isSmall ? 50 : (pCurr.y / 88) * 100,
        angle: gentleAngle,
      });
    }

    function tick(now: number) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (reducedMotion) {
        currentProgressRef.current = targetProgressRef.current;
        syncGeometry(targetProgressRef.current);
        return;
      }

      const current = currentProgressRef.current;
      const target = targetProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.0015) {
        currentProgressRef.current = target;
        syncGeometry(target);
        return;
      }

      const next = current + diff * (1 - Math.exp(-8 * dt));
      currentProgressRef.current = next;
      syncGeometry(next);
      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);

    const handleBreakpointChange = () => syncGeometry(currentProgressRef.current);
    mobileQuery.addEventListener('change', handleBreakpointChange);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && containerRef.current
        ? new ResizeObserver(() => syncGeometry(currentProgressRef.current))
        : null;
    if (resizeObserver && containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      mobileQuery.removeEventListener('change', handleBreakpointChange);
      resizeObserver?.disconnect();
    };
  }, [completedSteps]);

  return (
    <div
      ref={containerRef}
      className="relative flex-1 h-9 sm:h-20 min-w-0 select-none"
      aria-label={`Search progress: ${completedSteps} of 6 fields completed`}
    >
      {/* Straight road on smaller screens */}
      <svg
        viewBox="0 0 360 88"
        preserveAspectRatio="none"
        className="sm:hidden w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <RoadRibbonPaths
          d={SEARCH_ROAD_STRAIGHT}
          forceLight={forceLight}
          pathRef={straightPathRef}
          compact
        />
      </svg>

      {/* Curvy winding road on sm and larger screens */}
      <svg
        viewBox="0 0 360 88"
        preserveAspectRatio="none"
        className="hidden sm:block w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <RoadRibbonPaths
          d={SEARCH_ROAD_CURVY}
          forceLight={forceLight}
          pathRef={curvyPathRef}
        />
      </svg>

      {/* Smooth 3D green bus steering along the road */}
      <div
        style={{
          left: `${busPose.xPercent}%`,
          top: `${busPose.yPercent}%`,
          transform: `translate(-50%, -62%) rotate(${busPose.angle}deg)`,
        }}
        className="pointer-events-none absolute z-10 will-change-transform"
      >
        <Bus3DIcon />
      </div>
    </div>
  );
}

function Label({
  children,
  forceLight,
  landingScale,
}: {
  children: React.ReactNode;
  forceLight?: boolean;
  landingScale?: boolean;
}) {
  return (
    <p
      className={`mb-2.5 ${
        landingScale
          ? 'text-[15px] font-semibold tracking-normal'
          : 'text-xs font-bold uppercase tracking-widest'
      } ${forceLight ? 'text-forest/80' : 'text-foreground/80'}`}
    >
      {children}
    </p>
  );
}

// --- Main Component -----------------------------------------------------------

export function SearchForm({
  forceLight = false,
  landingScale = false,
  locationsMap,
  defaultFromState = '',
  defaultFromCity = '',
  defaultToState = '',
  defaultToCity = '',
  defaultDate = '',
  defaultTimeOfDay = '',
}: {
  forceLight?: boolean;
  landingScale?: boolean;
  locationsMap?: Record<string, string[]>;
  defaultFromState?: string; defaultFromCity?: string;
  defaultToState?: string; defaultToCity?: string;
  defaultDate?: string; defaultTimeOfDay?: string;
}) {
  const router = useRouter();

  const [fromState, setFromState] = useState(defaultFromState);
  const [fromCity, setFromCity] = useState(defaultFromCity);
  const [toState, setToState] = useState(defaultToState);
  const [toCity, setToCity] = useState(defaultToCity);
  const [date, setDate] = useState(defaultDate);
  const [timeOfDay, setTimeOfDay] = useState(defaultTimeOfDay);

  function handleFromStateChange(val: string) {
    setFromState(val);
    setFromCity('');
  }

  function handleToStateChange(val: string) {
    setToState(val);
    setToCity('');
  }

  const fromCities = getCitiesForState(fromState, locationsMap);
  const toCities = getCitiesForState(toState, locationsMap);
  const isDateValid = Boolean(date && date >= MIN_BOOKING_DATE);
  const completedSteps = [
    Boolean(fromState),
    Boolean(fromCity),
    Boolean(toState),
    Boolean(toCity),
    isDateValid,
    Boolean(timeOfDay),
  ].filter(Boolean).length;
  const canSearch = completedSteps === 6;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!canSearch) return;
    const params = new URLSearchParams({
      from_state: fromState, from_city: fromCity,
      to_state: toState, to_city: toCity,
      date, time_of_day: timeOfDay,
    });
    router.push(`/search?${params.toString()}`);
  }

  const div = forceLight ? 'border-mist' : 'border-mist dark:border-white/10';

  // Clean stroke-matched icons for Time of Day buttons
  const timeIcons: Record<string, React.ReactNode> = {
    morning: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M12 4v3" />
        <path d="M5.6 7.6l2.1 2.1" />
        <path d="M18.4 7.6l-2.1 2.1" />
        <path d="M7 16a5 5 0 0110 0" />
        <path d="M3 16h18" />
        <path d="M6 19.5h12" />
      </svg>
    ),
    afternoon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
      </svg>
    ),
    evening: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M20.2 14.5A8.2 8.2 0 019.5 3.8a8.2 8.2 0 1010.7 10.7z" />
        <path d="M16.5 5.5v3M15 7h3" />
      </svg>
    ),
  };

  return (
    <form onSubmit={handleSearch} className="space-y-5">

      {/* -- Row 1: Route Progress Header (From ---- Bus ---- To) + Inputs -- */}
      <div className="space-y-3">
        {/* Top route progress bar connecting From (left) to To (right end) */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* From anchor with bus icon */}
          <div className="flex items-center gap-1.5 shrink-0">
            <FromBusIcon
              className={`w-4 h-4 shrink-0 ${forceLight ? 'text-pine' : 'text-pine dark:text-emerald'}`}
            />
            <span
              className={`${
                landingScale
                  ? 'text-[15px] font-bold uppercase tracking-wider'
                  : 'text-xs font-bold uppercase tracking-widest'
              } ${forceLight ? 'text-forest/85' : 'text-foreground/85'}`}
            >
              From
            </span>
          </div>

          {/* Smooth light ash-gray 2D curvy road with green 3D bus */}
          <CurvyRouteTrack completedSteps={completedSteps} forceLight={forceLight} />

          {/* To anchor moved to the right end of the card with city icon */}
          <div className="flex items-center justify-end gap-1.5 shrink-0">
            <span
              className={`${
                landingScale
                  ? 'text-[15px] font-bold uppercase tracking-wider'
                  : 'text-xs font-bold uppercase tracking-widest'
              } ${canSearch
                ? forceLight
                  ? 'text-pine'
                  : 'text-pine dark:text-emerald'
                : forceLight
                  ? 'text-forest/85'
                  : 'text-foreground/85'
                }`}
            >
              To
            </span>
            <CityIcon
              className={`w-4 h-4 shrink-0 ${canSearch
                ? forceLight
                  ? 'text-pine'
                  : 'text-emerald'
                : forceLight
                  ? 'text-forest/75'
                  : 'text-pine dark:text-emerald'
                }`}
            />
          </div>
        </div>

        {/* Mobile: stacked. sm+: From and To side by side, each with [State | City] in a 2-col grid */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-0">
          {/* FROM */}
          <div className="flex-1 sm:pr-4">
            <div className="sm:hidden flex items-center gap-1.5 mb-2">
              <LocationPinIcon
                className={`w-3.5 h-3.5 shrink-0 ${forceLight ? 'text-pine' : 'text-pine dark:text-emerald'}`}
              />
              <span
                className={`${
                  landingScale
                    ? 'text-[15px] font-bold uppercase tracking-wider'
                    : 'text-[11px] font-bold uppercase tracking-widest'
                } ${forceLight ? 'text-forest/75' : 'text-foreground/75'}`}
              >
                Origin
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <SearchableSelect
                id="from-state" value={fromState} onChange={handleFromStateChange}
                options={STATE_NAMES} placeholder="State" forceLight={forceLight}
              />
              <SearchableSelect
                id="from-city" value={fromCity} onChange={setFromCity}
                options={fromCities}
                placeholder="City"
                disabled={!fromState} forceLight={forceLight}
              />
            </div>
          </div>

          {/* Dividers */}
          <div className={`hidden sm:block w-px self-stretch border-l ${div}`} />
          <div className={`sm:hidden border-t ${div}`} />

          {/* TO */}
          <div className="flex-1 sm:pl-4">
            <div className="sm:hidden flex items-center gap-1.5 mb-2">
              <LocationPinIcon
                className={`w-3.5 h-3.5 shrink-0 ${forceLight ? 'text-forest/75' : 'text-pine dark:text-emerald'}`}
              />
              <span
                className={`${
                  landingScale
                    ? 'text-[15px] font-bold uppercase tracking-wider'
                    : 'text-[11px] font-bold uppercase tracking-widest'
                } ${forceLight ? 'text-forest/75' : 'text-foreground/75'}`}
              >
                Destination
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <SearchableSelect
                id="to-state" value={toState} onChange={handleToStateChange}
                options={STATE_NAMES} placeholder="State" forceLight={forceLight}
              />
              <SearchableSelect
                id="to-city" value={toCity} onChange={setToCity}
                options={toCities}
                placeholder="City"
                disabled={!toState} forceLight={forceLight}
              />
            </div>
          </div>
        </div>
      </div>

      {/* -- Separator ------------------------------------------------------- */}
      <div className={`border-t ${div}`} />

      {/* -- Row 2: Date | Time of Day --------------------------------------- */}
      {/* Mobile: stacked. sm+: Date on left, Time of Day on right */}
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-0">

        {/* Travel Date */}
        <div className="flex-1 sm:pr-4">
          <Label forceLight={forceLight} landingScale={landingScale}>Travel Date</Label>
          <CalendarPicker value={date} onChange={setDate} forceLight={forceLight} />
        </div>

        {/* Dividers */}
        <div className={`hidden sm:block w-px self-stretch border-l ${div}`} />
        <div className={`sm:hidden border-t ${div}`} />

        {/* Time of Day */}
        <div className="flex-1 sm:pl-4">
          <Label forceLight={forceLight} landingScale={landingScale}>Time of Day</Label>
          <div className={`grid grid-cols-3 gap-2 ${landingScale ? 'min-h-[58px]' : 'h-[54px]'}`}>
            {[
              { value: 'morning', label: 'Morning', sub: '12AM - 12PM' },
              { value: 'afternoon', label: 'Afternoon', sub: '12 - 5PM' },
              { value: 'evening', label: 'Evening', sub: '5PM - 12AM' },
            ].map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTimeOfDay(t.value)}
                className={`
                  flex items-center justify-center gap-2 rounded-xl border font-semibold
                  font-body transition-all cursor-pointer h-full px-2 py-2
                  ${timeOfDay === t.value
                    ? 'bg-forest border-forest text-white shadow-sm'
                    : forceLight
                      ? 'bg-white border-mist text-forest hover:border-emerald'
                      : 'bg-white dark:bg-dark-surface border-mist dark:border-white/10 text-foreground hover:border-emerald'}
                `}
              >
                <span className={timeOfDay === t.value ? 'text-white' : (forceLight ? 'text-forest/75' : 'text-foreground/75')}>
                  {timeIcons[t.value]}
                </span>
                <span className="leading-tight text-center">
                  <span className={`block ${landingScale ? 'text-[15px]' : 'text-sm'}`}>{t.label}</span>
                  <span className={`block font-medium ${landingScale ? 'text-[11px] sm:text-xs' : 'text-[10px]'} ${timeOfDay === t.value ? 'text-white/80' : (forceLight ? 'text-forest/75' : 'text-foreground/75')}`}>
                    {t.sub}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* -- Search ---------------------------------------------------------- */}
      <Button
        type="submit"
        className={`w-full ${
          landingScale ? 'text-[17px] sm:text-lg py-4 px-8' : ''
        } ${forceLight ? 'dark:bg-forest dark:hover:bg-pine dark:text-white' : ''}`}
        size="lg"
        disabled={!canSearch}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Search Buses
      </Button>
    </form>
  );
}
