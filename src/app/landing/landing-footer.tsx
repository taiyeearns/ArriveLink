import Link from 'next/link';
import { Logo } from '@/components/ui/logo';

const WHATSAPP_SUPPORT_URL = 'https://wa.me/2348163626748';

export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0A0A0A] text-white">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

          {/* Col 1 - Brand */}
          <div>
            <Logo variant="full" size="sm" forceTheme="dark" className="mb-4" />
            <p className="text-sm text-white/50 font-body leading-relaxed max-w-xs">
              Nigeria&apos;s first transparent bus booking platform. Find every transport company,
              compare prices, and book your seat before you leave the house.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {/* X (Twitter) */}
              <a
                href="https://x.com/arrivelink"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ArriveLink on X"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/company/arrivelink/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ArriveLink on LinkedIn"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
              {/* TikTok */}
              <a
                href="https://vm.tiktok.com/ZS95kX2VSWskY-0VEWa/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ArriveLink on TikTok"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.74a4.85 4.85 0 01-1.01-.05z" />
                </svg>
              </a>
              {/* WhatsApp */}
              <a
                href={WHATSAPP_SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ArriveLink on WhatsApp"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.557 4.126 1.528 5.856L0 24l6.293-1.509A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.673-.497-5.212-1.368l-.374-.222-3.734.895.928-3.638-.245-.389A9.947 9.947 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 2 - Quick Links (traveler-facing) */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-5 font-body">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { href: '/', label: 'Book a Seat' },
                { href: '/onboarding', label: 'Sign In / Register' },
                { href: '/history', label: 'Trip History' },
                { href: '/about', label: 'About ArriveLink' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-white/60 hover:text-white transition-colors font-body">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 - For Operators */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-5 font-body">For Operators</h3>
            <ul className="space-y-3">
              {[
                { href: '/contact?subject=List%20my%20transport%20company', label: 'List Your Company' },
                { href: '/login?type=operator&redirect=/dashboard/routes', label: 'Manage Routes' },
                { href: '/login?type=operator&redirect=/dashboard/bookings', label: 'Manage Bookings' },
                { href: '/login?type=operator&redirect=/dashboard/wallet', label: 'Earnings & Wallet' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-white/60 hover:text-white transition-colors font-body">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4 - Legal & Support */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-5 font-body">Legal &amp; Support</h3>
            <ul className="space-y-3">
              {[
                { href: '/privacy', label: 'Privacy Policy' },
                { href: '/terms', label: 'Terms of Service' },
                { href: '/contact', label: 'Contact Us' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-white/60 hover:text-white transition-colors font-body">
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={WHATSAPP_SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white/60 hover:text-white transition-colors font-body"
                >
                  Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30 font-body">
            &copy; {year} ArriveLink Technologies Ltd. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
