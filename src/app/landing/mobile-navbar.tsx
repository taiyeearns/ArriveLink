'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export const MOBILE_NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Search Routes', href: '/search' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'For Operators', href: '/contact' },
  { label: 'Sign In', href: '/onboarding' },
];

const MOBILE_SOCIAL_LINKS = [
  { label: 'X', href: 'https://x.com/arrivelink' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/arrivelink/' },
  { label: 'TikTok', href: 'https://vm.tiktok.com/ZS95kX2VSWskY-0VEWa/' },
  { label: 'WhatsApp', href: 'https://wa.me/2348163626748' },
];

const FOCUSABLE_SELECTOR =
  'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';

const CLIPS = {
  closed: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)',
  open: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
};

/** Character-split vertical wipe link adapted from the mobile-navbar pattern */
function NavLinkHover({
  label,
  href,
  isActive,
  tabIndex,
  onClick,
}: {
  label: string;
  href: string;
  isActive: boolean;
  tabIndex: number;
  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      tabIndex={tabIndex}
      className={`group/link-hover inline-block no-underline font-display font-bold transition-colors ${
        isActive ? 'text-emerald' : 'text-white hover:text-emerald'
      }`}
    >
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className="relative inline-block overflow-hidden align-middle leading-[1.1]"
      >
        {[...label].map((char, index) => (
          <span
            key={index}
            className="relative inline-block whitespace-pre transition-transform duration-500 ease-[cubic-bezier(0.625,0.05,0,1)] group-hover/link-hover:-translate-y-[1.2em] group-focus-visible/link-hover:-translate-y-[1.2em]"
            style={{
              textShadow: '0 1.2em currentColor',
              transitionDelay: `${index * 0.015}s`,
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </span>
    </a>
  );
}

export function MobileMenuToggle({
  isOpen,
  lightBars,
  buttonRef,
  onToggle,
}: {
  isOpen: boolean;
  lightBars: boolean;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onToggle: () => void;
}) {
  const barTone = isOpen
    ? 'bg-white'
    : lightBars
      ? 'bg-white'
      : 'bg-foreground';

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      aria-controls="arrivelink-mobile-overlay"
      className="md:hidden flex size-10 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald/60"
    >
      <span
        className={`block h-0.5 w-6 rounded-full transition-all duration-500 ease-in-out ${barTone} ${
          isOpen ? 'translate-y-[8px] rotate-45' : ''
        }`}
      />
      <span
        className={`block h-0.5 w-6 rounded-full transition-all duration-300 ${barTone} ${
          isOpen ? 'scale-x-0 opacity-0' : ''
        }`}
      />
      <span
        className={`block h-0.5 w-6 rounded-full transition-all duration-500 ease-in-out ${barTone} ${
          isOpen ? '-translate-y-[8px] -rotate-45' : ''
        }`}
      />
    </button>
  );
}

export function MobileMenuOverlay({
  isOpen,
  onClose,
  toggleButtonRef,
}: {
  isOpen: boolean;
  onClose: () => void;
  toggleButtonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const overlayRef = useRef<HTMLElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Body scroll lock and focus management
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      if (
        previousFocusRef.current &&
        document.contains(previousFocusRef.current)
      ) {
        previousFocusRef.current.focus();
      }
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Escape key & focus trap across toggle button + overlay links
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== 'Tab' || !overlayRef.current) return;

      const overlayFocusable = Array.from(
        overlayRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
      ) as HTMLElement[];

      const focusables = toggleButtonRef.current
        ? [toggleButtonRef.current, ...overlayFocusable]
        : overlayFocusable;

      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, toggleButtonRef]);

  function handleLinkClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    e.preventDefault();
    onClose();

    if (href.startsWith('/#')) {
      const hash = href.slice(1);
      const isHome = pathname === '/' || pathname === '/landing';
      if (isHome) {
        setTimeout(() => {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 350);
        return;
      }
    }

    router.push(href);
  }

  return (
    <nav
      id="arrivelink-mobile-overlay"
      ref={overlayRef}
      aria-hidden={!isOpen}
      aria-label="Mobile navigation"
      style={{
        clipPath: isOpen ? CLIPS.open : CLIPS.closed,
        transition: 'clip-path 0.65s cubic-bezier(0.77, 0, 0.175, 1)',
      }}
      className={`md:hidden fixed inset-0 z-[60] bg-forest dark:bg-dark-bg text-white overflow-y-auto ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Subtle brand glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(46, 204, 113, 0.14) 0%, transparent 70%)',
        }}
      />

      <div
        className={`relative min-h-full flex flex-col justify-between gap-8 px-6 sm:px-10 pt-24 pb-8 transition-transform duration-500 ease-out ${
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Top tagline */}
        <div
          className="transition-all duration-500"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? 'translateY(0)' : 'translateY(-10px)',
            transitionDelay: isOpen ? '0.18s' : '0s',
          }}
        >
          <p className="text-xs uppercase tracking-widest font-semibold text-emerald font-body mb-1">
            ArriveLink Nigeria
          </p>
          <p className="text-sm text-white/65 font-body">
            Plan It. Book It. Arrive.
          </p>
        </div>

        {/* Main navigation links */}
        <div className="flex flex-col gap-1.5 my-auto">
          {MOBILE_NAV_LINKS.map((link, index) => {
            const isActive =
              link.href === '/'
                ? pathname === '/' || pathname === '/landing'
                : !link.href.startsWith('/#') && pathname.startsWith(link.href);

            return (
              <div
                key={link.href}
                className="text-[clamp(2rem,9vw,3.25rem)] leading-[1.15] transition-all duration-500 ease-out"
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? 'translateY(0)' : 'translateY(24px)',
                  transitionDelay: isOpen ? `${0.2 + index * 0.055}s` : '0s',
                }}
              >
                <NavLinkHover
                  label={link.label}
                  href={link.href}
                  isActive={isActive}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={(e) => handleLinkClick(e, link.href)}
                />
              </div>
            );
          })}
        </div>

        {/* Bottom bar: 4 social links + location tagline */}
        <div
          className="border-t border-white/10 pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 transition-all duration-500"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? 'translateY(0)' : 'translateY(12px)',
            transitionDelay: isOpen ? '0.45s' : '0s',
          }}
        >
          <div className="flex flex-wrap items-center gap-4">
            {MOBILE_SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isOpen ? 0 : -1}
                className="text-xs font-semibold uppercase tracking-wider text-white/75 hover:text-emerald transition-colors font-body"
              >
                {social.label}
              </a>
            ))}
          </div>
          <span className="text-xs text-white/45 font-body">
            Intercity travel across Nigeria
          </span>
        </div>
      </div>
    </nav>
  );
}
