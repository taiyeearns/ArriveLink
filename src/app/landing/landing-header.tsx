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

export function LandingHeader() {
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
        className={`fixed top-0 left-0 right-0 z-[70] transition-all duration-300 ${
          isScrolled && !mobileOpen
            ? 'bg-white/95 dark:bg-dark-bg/95 backdrop-blur-md border-b border-mist dark:border-white/5 shadow-sm'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="w-full px-5 sm:px-8 lg:px-10 h-18 sm:h-20 flex items-center justify-between gap-3">
          {/* Left side: Logo + Desktop nav */}
          <div className="flex items-center md:gap-14 lg:gap-20 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {!mobileOpen && (
                <BackButton
                  fallbackHref="/"
                  hideOnPaths={['/', '/landing']}
                  compactMobile
                  variant={useDarkHeaderChrome ? 'overlay-dark' : 'default'}
                />
              )}
              <Logo
                variant="full"
                size="sm"
                forceTheme={useDarkHeaderChrome ? 'dark' : undefined}
              />
            </div>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-7">
              {NAV_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`text-base font-body font-medium transition-colors whitespace-nowrap ${
                    isScrolled
                      ? 'text-foreground/70 hover:text-foreground'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right side: Sign in + Theme toggle + Mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/onboarding"
              className={`hidden md:inline-flex text-base font-body font-semibold px-6 py-3 rounded-xl transition-all ${
                isScrolled
                  ? 'bg-forest text-white hover:bg-pine'
                  : 'bg-white text-forest hover:bg-white/90'
              }`}
            >
              Sign in
            </Link>

            <ThemeToggle />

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
