'use client';

import * as React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/logo';

const WHATSAPP_SUPPORT_URL = 'https://wa.me/2348163626748';

interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterColumn {
  title: string;
  links: FooterLinkItem[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Quick Links',
    links: [
      { label: 'Book a Seat', href: '/#hero-search' },
      { label: 'Sign In / Register', href: '/onboarding' },
      { label: 'Trip History', href: '/history' },
      { label: 'About ArriveLink', href: '/about' },
    ],
  },
  {
    title: 'For Operators',
    links: [
      { label: 'List Your Company', href: '/contact?subject=List%20my%20transport%20company' },
      { label: 'Manage Routes', href: '/login?type=operator&redirect=/dashboard/routes' },
      { label: 'Manage Bookings', href: '/login?type=operator&redirect=/dashboard/bookings' },
      { label: 'Earnings & Wallet', href: '/login?type=operator&redirect=/dashboard/wallet' },
    ],
  },
  {
    title: 'Legal & Support',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Support', href: WHATSAPP_SUPPORT_URL, external: true },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: 'X', href: 'https://x.com/arrivelink' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/arrivelink/' },
  { label: 'TikTok', href: 'https://vm.tiktok.com/ZS95kX2VSWskY-0VEWa/' },
  { label: 'WhatsApp', href: WHATSAPP_SUPPORT_URL },
];

const PALETTE = {
  background: '#0A0A0A',
  ink: '#E8FFF0',
  warm: '#2ECC71',
};

function hwfHex(hex: string) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function hwfRadius(coverage: number, gap: number) {
  const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage;
  return Math.sqrt(c) * gap * 0.56;
}

function hwfStep(
  x: number,
  y: number,
  vx: number,
  vy: number,
  hx: number,
  hy: number,
  px: number,
  py: number,
  r: number
) {
  const dx = x - px;
  const dy = y - py;
  const d2 = dx * dx + dy * dy;
  if (r > 0 && d2 < r * r) {
    const d = Math.sqrt(d2) + 0.001;
    const f = (1 - d / r) * 2.6;
    vx += (dx / d) * f;
    vy += (dy / d) * f;
  }
  vx = (vx + (hx - x) * 0.05) * 0.84;
  vy = (vy + (hy - y) * 0.05) * 0.84;
  return [x + vx, y + vy, vx, vy];
}

function hwfWarmth(x: number, y: number, hx: number, hy: number, span: number) {
  const d = Math.hypot(x - hx, y - hy);
  return span > 0 ? Math.min(1, d / span) : 0;
}

function hwfFitSize(measured: number, width: number) {
  return measured > 0 ? (width / measured) * 100 : 0;
}

const HWF_CSS = `
.hwf-root {
  position: relative;
  width: 100%;
  min-height: clamp(500px, 46vw, 580px);
  padding-bottom: clamp(110px, 18vw, 220px);
  overflow: hidden;
  isolation: isolate;
  background: var(--hwf-bg);
  color: var(--hwf-ink);
  font-family: var(--font-body), system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.hwf-root canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  max-width: none;
}
.hwf-top {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(0, 1fr));
  gap: 32px 28px;
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(32px, 4.5vw, 56px) clamp(20px, 3.4vw, 44px) 0;
  font-family: var(--font-body), system-ui, sans-serif;
  font-size: 16px;
  line-height: 1.75;
}
.hwf-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
.hwf-brand-copy {
  font-size: 16px;
  line-height: 1.6;
  opacity: 0.72;
  max-width: 34ch;
}
.hwf-brand-meta {
  opacity: 0.55;
  font-size: 14px;
}
.hwf-col h3 {
  margin: 0 0 14px;
  font-family: var(--font-body), system-ui, sans-serif;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7FE88A;
}
.hwf-col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.hwf-col a,
.hwf-rule a,
.hwf-up {
  color: inherit;
  text-decoration: none;
  font-size: 16px;
  opacity: 0.82;
  background: none;
  border: 0;
  padding: 0;
  font-family: var(--font-body), system-ui, sans-serif;
  font-weight: 500;
  cursor: pointer;
  background-image: linear-gradient(currentColor, currentColor);
  background-size: 0% 1px;
  background-repeat: no-repeat;
  background-position: 0 100%;
  transition: opacity 0.25s ease, background-size 0.35s cubic-bezier(0.2, 0.7, 0.1, 1);
}
.hwf-col a:hover,
.hwf-rule a:hover,
.hwf-up:hover {
  opacity: 1;
  background-size: 100% 1px;
}
.hwf-col a:focus-visible,
.hwf-rule a:focus-visible,
.hwf-up:focus-visible {
  outline: 1px solid #7FE88A;
  outline-offset: 3px;
  opacity: 1;
}
.hwf-rule {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px 24px;
  max-width: 1200px;
  margin: clamp(26px, 3.5vw, 40px) auto 0;
  padding: 18px clamp(20px, 3.4vw, 44px) 0;
  font-family: var(--font-body), system-ui, sans-serif;
  font-size: 16px;
}
.hwf-rule::before {
  content: "";
  position: absolute;
  top: 0;
  left: clamp(20px, 3.4vw, 44px);
  right: clamp(20px, 3.4vw, 44px);
  height: 1px;
  background: rgba(232, 255, 240, 0.16);
}
.hwf-socials {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
.hwf-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 760px) {
  .hwf-top {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 22px;
  }
  .hwf-brand {
    grid-column: 1 / -1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hwf-col a,
  .hwf-rule a,
  .hwf-up {
    transition: none;
  }
}
`;

export function LandingFooter() {
  const year = new Date().getFullYear();
  const rootRef = React.useRef<HTMLElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const wordmarkProbeRef = React.useRef<HTMLSpanElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wordmark = 'arrivelink';
    const radius = 85;
    const crop = 0.2;
    const grain = 0.45;
    const fontWeight = 800;
    const ink = hwfHex(PALETTE.ink) || [232, 255, 240];
    const warm = hwfHex(PALETTE.warm) || [46, 204, 113];

    let w = 0;
    let h = 0;
    let dpr = 1;
    let px = -1e5;
    let py = -1e5;
    let raf = 0;
    let visible = true;
    let awake = true;
    let ring = { x: 0, y: 0, t: -1 };
    let dots = new Float32Array(0);
    let count = 0;
    let grainTile: HTMLCanvasElement | null = null;

    const resolveFontFamily = () => {
      if (wordmarkProbeRef.current) {
        const computed = window.getComputedStyle(wordmarkProbeRef.current).fontFamily;
        if (computed) return computed;
      }
      return 'Syne, system-ui, sans-serif';
    };

    const layout = () => {
      const rect = root.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const mask = document.createElement('canvas');
      mask.width = w;
      mask.height = h;
      const m = mask.getContext('2d', { willReadFrequently: true });
      if (!m) return;

      const fontFamily = resolveFontFamily();
      m.font = `${fontWeight} 100px ${fontFamily}`;
      const fit = hwfFitSize(m.measureText(wordmark).width, w * 1.02);
      m.font = `${fontWeight} ${fit}px ${fontFamily}`;
      const box = m.measureText(wordmark);
      const cap = box.actualBoundingBoxAscent || fit * 0.72;
      m.fillStyle = '#000';
      m.textBaseline = 'alphabetic';
      m.fillText(wordmark, (w - box.width) / 2, h + cap * crop);
      const img = m.getImageData(0, 0, w, h).data;

      const gap = w < 640 ? 4 : 6;
      const cols = Math.ceil(w / gap);
      const rows = Math.ceil(h / gap);
      const tmp: number[] = [];

      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          let sum = 0;
          for (let sy = 0; sy < 3; sy++) {
            for (let sx = 0; sx < 3; sx++) {
              const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
              const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
              sum += img[(y * w + x) * 4 + 3];
            }
          }
          const cov = sum / (9 * 255);
          if (cov < 0.06) continue;
          const hx = gx * gap + gap / 2;
          const hy = gy * gap + gap / 2;
          tmp.push(hx, hy, 0, 0, hx, hy, hwfRadius(cov, gap));
        }
      }

      dots = new Float32Array(tmp);
      count = tmp.length / 7;

      grainTile = document.createElement('canvas');
      grainTile.width = 256;
      grainTile.height = 256;
      const g = grainTile.getContext('2d');
      if (g) {
        const id = g.createImageData(256, 256);
        for (let i = 0; i < id.data.length; i += 4) {
          const v = Math.random() * 255;
          id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
          id.data[i + 3] = Math.random() < 0.5 ? 0 : 255;
        }
        g.putImageData(id, 0, 0);
      }

      awake = true;
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = PALETTE.background;
      ctx.fillRect(0, 0, w, h);

      const r = !reduced ? radius : 0;
      const ringAge = ring.t < 0 ? 1e9 : now - ring.t;
      const ringR = ringAge * 0.9;
      let moving = false;

      for (let i = 0; i < count; i++) {
        const j = i * 7;
        let x = dots[j];
        let y = dots[j + 1];
        let vx = dots[j + 2];
        let vy = dots[j + 3];
        const hx = dots[j + 4];
        const hy = dots[j + 5];

        if (!reduced) {
          if (ringAge < 900) {
            const dx = hx - ring.x;
            const dy = hy - ring.y;
            const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 26);
            if (band > 0) {
              const f = band * 3.2 * (1 - ringAge / 900);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
            }
          }
          const s = hwfStep(x, y, vx, vy, hx, hy, px, py, r);
          x = s[0];
          y = s[1];
          vx = s[2];
          vy = s[3];
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) {
            moving = true;
          } else {
            x = hx;
            y = hy;
            vx = 0;
            vy = 0;
          }
          dots[j] = x;
          dots[j + 1] = y;
          dots[j + 2] = vx;
          dots[j + 3] = vy;
        }

        const k = hwfWarmth(x, y, hx, hy, 28);
        ctx.fillStyle =
          k > 0.02
            ? `rgb(${Math.round(ink[0] + (warm[0] - ink[0]) * k)},${Math.round(ink[1] + (warm[1] - ink[1]) * k)},${Math.round(ink[2] + (warm[2] - ink[2]) * k)})`
            : PALETTE.ink;
        ctx.beginPath();
        ctx.arc(x, y, dots[j + 6], 0, 6.2832);
        ctx.fill();
      }

      if (grainTile && grain > 0) {
        ctx.globalAlpha = Math.min(1, grain) * 0.08;
        ctx.globalCompositeOperation = 'overlay';
        const pattern = ctx.createPattern(grainTile, 'repeat');
        if (pattern) {
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }

      awake = moving || ringAge < 900 || px > -1e4;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      draw(now);
      if (awake) raf = window.requestAnimationFrame(loop);
    };

    const wake = () => {
      awake = true;
      if (!raf && visible) raf = window.requestAnimationFrame(loop);
    };

    const toLocal = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };

    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      px = p[0];
      py = p[1];
      wake();
    };

    const onLeave = () => {
      px = -1e5;
      py = -1e5;
      wake();
    };

    const onDown = (e: PointerEvent) => {
      if (reduced) return;
      if ((e.target as HTMLElement).closest('a,button')) return;
      const p = toLocal(e);
      ring = { x: p[0], y: p[1], t: performance.now() };
      wake();
    };

    layout();
    draw(performance.now());
    wake();

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);

    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(root);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true;
      if (visible) wake();
    });
    io.observe(root);

    let alive = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        layout();
        wake();
      });
    }

    return () => {
      alive = false;
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
    };
  }, []);

  const toTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      ref={rootRef}
      className="hwf-root"
      style={
        {
          '--hwf-bg': PALETTE.background,
          '--hwf-ink': PALETTE.ink,
        } as React.CSSProperties
      }
    >
      <style>{HWF_CSS}</style>
      <canvas ref={canvasRef} aria-hidden="true" />
      <span ref={wordmarkProbeRef} className="hwf-sr font-display" aria-hidden="true">
        arrivelink
      </span>
      <span className="hwf-sr">ArriveLink</span>

      <div className="hwf-top">
        <div className="hwf-brand">
          <Link href="/" aria-label="ArriveLink Home" className="opacity-100 hover:opacity-90 transition-opacity">
            <Logo variant="full" size="md" forceTheme="dark" />
          </Link>
          <p className="hwf-brand-copy">
            Nigeria&apos;s transparent intercity bus booking platform. Compare verified carriers and reserve seats upfront.
          </p>
          <span className="hwf-brand-meta">
            &copy; {year} ArriveLink Technologies Ltd.
          </span>
        </div>

        {FOOTER_COLUMNS.map((col) => (
          <nav className="hwf-col" key={col.title} aria-label={col.title}>
            <h3>{col.title}</h3>
            <ul>
              {col.links.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href}>{link.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="hwf-rule">
        <div className="hwf-socials" aria-label="Social media links">
          {SOCIAL_LINKS.map((item) => (
            <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">
              {item.label}
            </a>
          ))}
        </div>

        <button type="button" className="hwf-up" onClick={toTop}>
          Back to top &uarr;
        </button>
      </div>
    </footer>
  );
}
