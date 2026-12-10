'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { BackButton } from '@/components/ui/back-button';
import { MobileMenuOverlay, MobileMenuToggle } from './mobile-navbar';

const NAV_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/contact', label: 'For Operators' },
];

export function LandingHeader({ forceLight = false }: { forceLight?: boolean } = {}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 40);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const useDarkHeaderChrome = !mobileOpen && !isScrolled;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[70] transition-all duration-300 ${isScrolled && !mobileOpen
          ? forceLight
            ? 'bg-white/95 backdrop-blur-md border-b border-mist shadow-sm'
            : 'bg-white/95 dark:bg-dark-bg/95 backdrop-blur-md border-b border-mist dark:border-white/5 shadow-sm'
          : 'bg-transparent border-b border-transparent'
          }`}
      >
        <div
          className={`w-full flex items-center justify-between gap-4 ${
            forceLight
              ? 'px-5 md:px-10 lg:px-12 h-18 md:h-[88px]'
              : 'px-5 sm:px-8 lg:px-10 h-18 sm:h-20'
          }`}
        >
          {/* Left side: Back + Logo */}
          <div className="flex items-center gap-2.5 min-w-0 md:flex-1">
            {!mobileOpen && (
              <BackButton
                fallbackHref="/"
                hideOnPaths={['/', '/landing']}
                compactMobile
                variant={useDarkHeaderChrome ? 'overlay-dark' : 'default'}
              />
            )}
            {forceLight ? (
              <>
                <div className="md:hidden">
                  <Logo
                    variant="full"
                    size="sm"
                    forceTheme={useDarkHeaderChrome ? 'dark' : 'light'}
                  />
                </div>
                <div className="hidden md:flex">
                  <Logo
                    variant="full"
                    size="md"
                    forceTheme={useDarkHeaderChrome ? 'dark' : 'light'}
                  />
                </div>
              </>
            ) : (
              <Logo
                variant="full"
                size="sm"
                forceTheme={useDarkHeaderChrome ? 'dark' : undefined}
              />
            )}
          </div>

          {/* Desktop nav - centered */}
          <nav
            className={`hidden md:flex items-center justify-center shrink-0 ${
              forceLight ? 'gap-10 lg:gap-12' : 'gap-7 lg:gap-9'
            }`}
          >
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`font-body font-medium transition-colors whitespace-nowrap ${
                  forceLight ? 'text-[17px] lg:text-[18px]' : 'text-base'
                } ${
                  isScrolled
                    ? forceLight
                      ? 'text-forest/75 hover:text-forest'
                      : 'text-foreground/70 hover:text-foreground'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right side: Sign in + Theme toggle + Mobile menu toggle */}
          <div className="flex items-center justify-end gap-3 shrink-0 md:flex-1">
            <Link
              href="/onboarding"
              className={`hidden md:inline-flex font-body font-semibold rounded-xl transition-all whitespace-nowrap ${
                forceLight ? 'text-[17px] px-7 py-3.5' : 'text-base px-6 py-3'
              } ${
                isScrolled
                  ? 'bg-forest text-white hover:bg-pine'
                  : 'bg-white text-forest hover:bg-white/90'
              }`}
            >
              Sign in
            </Link>

            {!forceLight && <ThemeToggle />}

            <MobileMenuToggle
              isOpen={mobileOpen}
              lightBars={useDarkHeaderChrome}
              buttonRef={toggleButtonRef}
              onToggle={() => setMobileOpen((o) => !o)}
            />
          </div>
        </div>
      </header>

      <MobileMenuOverlay
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        toggleButtonRef={toggleButtonRef}
      />
    </>
  );
}
