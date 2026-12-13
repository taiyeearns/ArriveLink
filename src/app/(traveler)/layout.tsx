'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Logo } from '@/components/ui/logo';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { BackButton } from '@/components/ui/back-button';
import { createClient } from '@/lib/supabase/client';
import { MeniscusTabBar, type MeniscusItem } from '@/components/ui/meniscus-liquid-tab-bar';

const navItems = [
  {
    label: 'Home',
    href: '/',
    accent: '#2ECC71',
    iconPaths: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
    ),
  },
  {
    label: 'Bookings',
    href: '/history',
    accent: '#7FE88A',
    iconPaths: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    ),
  },
  {
    label: 'Support',
    href: '/support',
    accent: '#2ECC71',
    iconPaths: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
    ),
  },
  {
    label: 'Profile',
    href: '/profile',
    accent: '#7FE88A',
    iconPaths: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    ),
  },
];

const meniscusItems: MeniscusItem[] = navItems.map((item) => ({
  label: item.label,
  accent: item.accent,
  icon: item.iconPaths,
}));

export default function TravelerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => setMounted(true));
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setIsAuthenticated(!!data.user);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const showBottomNav =
    Boolean(isAuthenticated) &&
    !pathname.startsWith('/booking') &&
    !pathname.startsWith('/payment');

  const activeTabIndex = Math.max(
    0,
    navItems.findIndex((item) =>
      item.href === '/'
        ? pathname === '/' || pathname.startsWith('/search')
        : pathname === item.href || pathname.startsWith(item.href + '/')
    )
  );
  const navTheme = mounted && resolvedTheme === 'dark' ? 'dark' : 'light';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-bg">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-dark-bg/80 backdrop-blur-md border-b border-mist dark:border-white/5">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BackButton fallbackHref="/" hideOnPaths={['/']} compactMobile />
            <Logo variant="full" size="sm" />
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className={`flex-1 max-w-lg mx-auto w-full px-4 py-6 ${showBottomNav ? 'pb-28' : ''}`}>
        {children}
      </main>

      {/* Bottom navigation (Meniscus liquid dock) */}
      {showBottomNav && (
        <nav
          aria-label="Traveler navigation"
          className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-4 pointer-events-none flex justify-center"
        >
          <div className="w-full max-w-[460px] pointer-events-auto">
            <MeniscusTabBar
              items={meniscusItems}
              value={activeTabIndex}
              onChange={(idx) => {
                const target = navItems[idx];
                if (target && target.href !== pathname) {
                  router.push(target.href);
                }
              }}
              theme={navTheme}
              height={70}
              ariaLabel="Traveler navigation"
            />
          </div>
        </nav>
      )}
    </div>
  );
}
