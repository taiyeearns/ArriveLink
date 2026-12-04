'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';

interface LogoProps {
  variant?: 'full' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  forceTheme?: 'light' | 'dark';
  href?: string | null;
}

const sizeMap = {
  sm: { full: { w: 120, h: 32 }, icon: { w: 28, h: 28 } },
  md: { full: { w: 160, h: 42 }, icon: { w: 36, h: 36 } },
  lg: { full: { w: 200, h: 52 }, icon: { w: 48, h: 48 } },
};

const emptySubscribe = () => () => {};

function Logo({
  variant = 'full',
  size = 'md',
  className = '',
  forceTheme,
  href = '/',
}: LogoProps) {
  const { theme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const dimensions = sizeMap[size][variant];
  const alt = variant === 'full' ? 'ArriveLink' : 'ArriveLink icon';

  const isSystemDark = mounted && (theme === 'dark' || resolvedTheme === 'dark');
  const isDark = forceTheme ? forceTheme === 'dark' : isSystemDark;

  const fullSrc = isDark ? '/arrivelink-logo-light.png' : '/arrivelink-logo-dark.png';
  const iconSrc = isDark ? '/arrivelink-mark-dark.png' : '/arrivelink-mark-light.png';
  const src = variant === 'full' ? fullSrc : iconSrc;

  const imageEl = (
    <Image
      key={src}
      src={src}
      alt={alt}
      width={dimensions.w}
      height={dimensions.h}
      className={`object-contain ${className} ${!mounted ? 'invisible' : ''}`}
      priority
    />
  );

  if (!href) {
    return imageEl;
  }

  return (
    <Link
      href={href}
      aria-label="ArriveLink Home"
      className="inline-flex items-center shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald/50 hover:opacity-90 transition-opacity"
    >
      {imageEl}
    </Link>
  );
}

export { Logo };
export type { LogoProps };
