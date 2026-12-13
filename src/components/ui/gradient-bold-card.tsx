import type { CSSProperties, ReactNode } from 'react';

interface GradientBoldCardProps {
  children: ReactNode;
  accent?: 'emerald' | 'mist';
  className?: string;
  innerClassName?: string;
  orbStyle?: CSSProperties;
}

export function GradientBoldCard({
  children,
  accent = 'emerald',
  className = '',
  innerClassName = 'p-8 sm:p-10 lg:p-12',
  orbStyle,
}: GradientBoldCardProps) {
  return (
    <div
      className={`arrivelink-blob-outer group ${
        accent === 'mist' ? 'arrivelink-blob-mist' : ''
      } ${className}`}
    >
      <div className="arrivelink-blob-orb" style={orbStyle} aria-hidden="true" />
      <div className={`arrivelink-blob-surface ${innerClassName}`}>{children}</div>
    </div>
  );
}
