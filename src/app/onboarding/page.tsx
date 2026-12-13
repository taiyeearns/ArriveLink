'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { BackButton } from '@/components/ui/back-button';
import { LandingThemeGuard } from '@/app/landing/landing-theme-guard';

export default function OnboardingPage() {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      const id = window.requestAnimationFrame(() => setShowContent(true));
      return () => window.cancelAnimationFrame(id);
    }

    const timer = window.setTimeout(() => {
      setShowContent(true);
    }, 450);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-mist via-white to-mist/30 text-forest [color-scheme:light]">
      <LandingThemeGuard />

      {/* Header (no theme toggle on onboarding) */}
      <header className="px-5 py-5 flex items-center justify-between max-w-3xl mx-auto w-full z-10">
        <div className="flex items-center gap-2.5">
          <BackButton
            fallbackHref="/"
            compactMobile
            className="!bg-white/90 !border-mist !text-forest hover:!bg-mist"
          />
          <Logo variant="full" size="sm" forceTheme="light" />
        </div>
      </header>

      {/* Main Content */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-5 py-12 max-w-lg mx-auto w-full">
        {/* Initial Splash Logo (stays positioned identically without static<->absolute jump) */}
        <div
          aria-hidden={showContent}
          className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-[opacity,transform] duration-500 ease-out motion-reduce:hidden ${
            showContent ? '-translate-y-6 scale-75 opacity-0' : 'translate-y-0 scale-100 opacity-100'
          }`}
        >
          <Logo variant="icon" size="lg" forceTheme="light" href={null} />
        </div>

        {/* Chooser Content with staggered entrance for Traveller & Operator cards */}
        <div
          className={`w-full flex flex-col items-center transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
            showContent ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 pointer-events-none'
          }`}
        >
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-forest mb-2 text-center">
            How are you using ArriveLink?
          </h1>
          <p className="text-sm text-forest/60 font-body mb-10 text-center">
            Choose your path to get started
          </p>

          <div className="w-full space-y-4">
            {/* Traveller Option */}
            <Link
              href="/login?type=traveler"
              style={{ transitionDelay: showContent ? '80ms' : '0ms' }}
              className={`block w-full group transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                showContent ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
              }`}
            >
              <div className="flex items-center p-5 bg-white border-2 border-mist hover:border-emerald rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
                <div className="w-12 h-12 rounded-full bg-mist flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-200 shrink-0">
                  <svg className="w-6 h-6 text-emerald" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg font-semibold text-forest group-hover:text-pine transition-colors">
                    Traveller
                  </h3>
                  <p className="text-sm text-forest/60 font-body">
                    Book trips, pay easily, get e-tickets
                  </p>
                </div>
                <div className="text-forest/30 group-hover:text-emerald group-hover:translate-x-0.5 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>

            {/* Operator Option */}
            <Link
              href="/login?type=operator"
              style={{ transitionDelay: showContent ? '180ms' : '0ms' }}
              className={`block w-full group transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                showContent ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
              }`}
            >
              <div className="flex items-center p-5 bg-white border-2 border-mist hover:border-emerald rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
                <div className="w-12 h-12 rounded-full bg-mist flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-200 shrink-0">
                  <svg className="w-6 h-6 text-emerald" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg font-semibold text-forest group-hover:text-pine transition-colors">
                    Operator
                  </h3>
                  <p className="text-sm text-forest/60 font-body">
                    Manage routes, verify tickets, scale operations
                  </p>
                </div>
                <div className="text-forest/30 group-hover:text-emerald group-hover:translate-x-0.5 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
