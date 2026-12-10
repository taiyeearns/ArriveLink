'use client';

import { useLayoutEffect } from 'react';

function applyLightHtml() {
  const root = document.documentElement;
  root.classList.remove('dark');
  if (!root.classList.contains('light')) {
    root.classList.add('light');
  }
  if (root.style.colorScheme !== 'light') {
    root.style.colorScheme = 'light';
  }
}

export function LandingThemeGuard() {
  useLayoutEffect(() => {
    let updating = false;
    const enforceLight = () => {
      if (updating) return;
      updating = true;
      try {
        applyLightHtml();
      } finally {
        updating = false;
      }
    };

    enforceLight();

    const observer = new MutationObserver(() => {
      const root = document.documentElement;
      if (root.classList.contains('dark') || root.style.colorScheme !== 'light') {
        enforceLight();
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    });

    return () => {
      observer.disconnect();
      // Restore stored user theme when navigating away from landing route
      try {
        const stored = localStorage.getItem('theme') || 'light';
        const resolved =
          stored === 'system'
            ? window.matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light'
            : stored;
        const root = document.documentElement;
        root.classList.remove('light', 'dark');
        if (resolved) root.classList.add(resolved);
        if (resolved === 'light' || resolved === 'dark') {
          root.style.colorScheme = resolved;
        }
      } catch {
        // Ignore storage errors
      }
    };
  }, []);

  return null;
}
