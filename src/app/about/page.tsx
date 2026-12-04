import Image from 'next/image';
import Link from 'next/link';
import { LandingHeader } from '@/app/landing/landing-header';
import { LandingFooter } from '@/app/landing/landing-footer';

export const metadata = {
  title: 'About ArriveLink - Transparent Intercity Travel Across Nigeria',
  description:
    'Learn how ArriveLink is transforming intercity road travel in Nigeria with verified transport operators, upfront pricing, digital ticketing, institutional partnerships, and dedicated leadership.',
};

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Compare Verified Routes',
    body: 'Search by origin, destination, and travel date to view available buses, minivans, SUVs, and cars with real departure times and confirmed pickup terminals.',
  },
  {
    step: '02',
    title: 'Reserve & Pay Transparently',
    body: 'Lock your seats for 15 minutes and check out securely through Paystack with upfront operator fares and a clear 1% convenience fee.',
  },
  {
    step: '03',
    title: 'Board With Digital Peace of Mind',
    body: 'Receive your instant e-ticket and 6-character boarding code, show it at the terminal, and depart on schedule without park-to-park guesswork.',
  },
];

const LEADERSHIP = [
  {
    name: 'Praise Obasi',
    role: 'Founder & Chief Executive Officer (CEO)',
    image: '/praise_obasi.jpg',
    objectPosition: 'center 15%',
    bio: 'Driven by firsthand frustration with unpredictable motor parks and last-minute fare hikes, Praise founded ArriveLink to solve intercity travel uncertainty for everyday Nigerians - ensuring passengers can verify prices, departure times, and terminals before leaving home.',
  },
  {
    name: 'Taiye Aisekhame',
    role: 'Co-Founder & Chief Technology Officer (CTO)',
    image: '/taiye_aisekhame.webp',
    objectPosition: 'center 20%',
    bio: 'Taiye leads product design, engineering, and system architecture at ArriveLink - turning fragmented park-to-park transport into a fast, intuitive digital platform built for both travelers and modern transport operators.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-bg">
      <LandingHeader />

      {/* HERO */}
      <section className="bg-forest dark:bg-dark-surface pt-32 pb-20 px-5 relative overflow-hidden">
        <div className="max-w-5xl mx-auto relative">
          <div className="inline-flex items-center gap-2 bg-emerald/20 px-3.5 py-1.5 rounded-full mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald" />
            <span className="text-emerald text-xs font-semibold font-body uppercase tracking-wider">
              About ArriveLink
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight max-w-3xl mb-6">
            Travel Across Nigeria Without the Guesswork.
          </h1>
          <p className="text-white/70 font-body text-lg sm:text-xl max-w-2xl leading-relaxed mb-12">
            ArriveLink is Nigeria&apos;s transparent intercity transport booking platform - built to replace early-morning park hopping and surprise fares with verified operators, upfront pricing, and digital seat reservations.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: '36+', label: 'States Covered' },
              { value: '15 min', label: 'Seat Reservation Hold' },
              { value: '100%', label: 'Verified Operators' },
              { value: '1%', label: 'Transparent Booking Fee' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center"
              >
                <p className="font-display text-2xl sm:text-3xl font-bold text-white mb-1">
                  {stat.value}
                </p>
                <p className="text-xs text-white/55 font-body">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="flex-1">
        {/* STORY & MISSION */}
        <section className="max-w-5xl mx-auto px-5 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald">
                Our Story
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground leading-tight">
                Born out of real frustration at Nigerian motor parks.
              </h2>
              <p className="font-body text-base text-foreground/75 leading-relaxed">
                Every week across Nigeria, millions of travelers wake up before dawn hoping to catch an interstate vehicle, only to spend hours moving from one terminal to another, negotiating unclear fares, or watching buses depart before they arrive.
              </p>
              <p className="font-body text-base text-foreground/75 leading-relaxed">
                ArriveLink was created to change that reality for good. Before you step outside, you can see verified transport companies, exact vehicle types, confirmed pickup and drop-off terminals, real departure schedules, and fixed seat fares in one place.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-3xl bg-mist/60 dark:bg-dark-surface border border-mist dark:border-white/10">
                <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-2">
                  Our Mission
                </p>
                <p className="font-body text-sm sm:text-base text-foreground/80 leading-relaxed">
                  To bring dignity, price transparency, and scheduling reliability to intercity road transport in Nigeria - one verified route and reserved seat at a time.
                </p>
              </div>
              <div className="p-6 rounded-3xl bg-mist/60 dark:bg-dark-surface border border-mist dark:border-white/10">
                <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-2">
                  For Transport Operators
                </p>
                <p className="font-body text-sm sm:text-base text-foreground/80 leading-relaxed mb-4">
                  We equip transport companies with digital route management, multi-vehicle listings, boarding verification, and structured wallet settlements.
                </p>
                <Link
                  href="/contact?subject=List%20my%20transport%20company"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold font-body text-pine dark:text-emerald hover:underline"
                >
                  Partner with ArriveLink
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="bg-mist/35 dark:bg-dark-surface/60 border-y border-mist dark:border-white/5 py-16 sm:py-20 px-5">
          <div className="max-w-5xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-3">
                How ArriveLink Works
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                Three steps from home to highway.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-dark-surface border border-mist dark:border-white/10 flex flex-col"
                >
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-emerald/15 text-pine dark:text-emerald font-display font-bold text-sm mb-5">
                    {item.step}
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm text-foreground/70 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* INSTITUTIONAL PARTNER - NAUS */}
        <section className="max-w-5xl mx-auto px-5 pt-16 sm:pt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-3">
              Institutional Partner
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              Supporting Student Mobility Nationwide
            </h2>
          </div>

          <div className="p-7 sm:p-10 rounded-3xl border border-mist dark:border-white/10 bg-mist/40 dark:bg-dark-surface flex flex-col md:flex-row items-center gap-8">
            {/* NAUS Logo Placeholder */}
            <div
              className="w-36 h-36 rounded-3xl bg-white dark:bg-dark-bg border-2 border-dashed border-emerald/40 flex flex-col items-center justify-center shrink-0 p-4 text-center shadow-sm"
              aria-label="NAUS Institutional Partner Emblem"
            >
              <span className="font-display text-2xl font-extrabold tracking-tight text-forest dark:text-emerald">
                NAUS
              </span>
              <span className="text-[10px] font-body font-semibold uppercase tracking-widest text-foreground/45 mt-1">
                Official Partner
              </span>
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-emerald/15 px-3 py-1 rounded-full mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald" />
                <span className="text-xs font-semibold font-body text-pine dark:text-emerald">
                  Institutional Partnership
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground mb-2">
                National Association of University Students (NAUS)
              </h3>
              <p className="font-body text-sm sm:text-base text-foreground/75 leading-relaxed">
                ArriveLink partners with NAUS to champion safer, verified, and fairly priced interstate travel for Nigerian university students traveling between campuses and home states - reducing terminal uncertainty during resumption, breaks, and academic travel.
              </p>
            </div>
          </div>
        </section>

        {/* LEADERSHIP DRIVING THE VISION */}
        <section className="max-w-5xl mx-auto px-5 py-16 sm:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-3">
              Our Team
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-3">
              Leadership Driving the Vision
            </h2>
            <p className="font-body text-base text-foreground/65">
              Meet the founders building trustworthy digital infrastructure for intercity travel across Nigeria.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {LEADERSHIP.map((leader) => (
              <div
                key={leader.name}
                className="rounded-3xl border border-mist dark:border-white/10 bg-white dark:bg-dark-surface overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="relative w-full h-80 bg-mist/40 dark:bg-dark-bg">
                  <Image
                    src={leader.image}
                    alt={`${leader.name}, ${leader.role}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                    style={{ objectPosition: leader.objectPosition }}
                  />
                </div>
                <div className="p-6 sm:p-7 flex-1 flex flex-col">
                  <h3 className="font-display text-xl font-bold text-foreground mb-1">
                    {leader.name}
                  </h3>
                  <p className="text-xs uppercase tracking-wider font-semibold font-body text-emerald mb-4">
                    {leader.role}
                  </p>
                  <p className="font-body text-sm text-foreground/75 leading-relaxed">
                    {leader.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="bg-forest dark:bg-dark-surface py-16 px-5">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to travel smarter?
            </h2>
            <p className="font-body text-base sm:text-lg text-white/70 max-w-xl mx-auto mb-8">
              Search verified routes starting 10 December 2026 or reach out to onboard your transport fleet.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/search"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-emerald text-forest font-body font-bold text-base hover:bg-lime transition-colors"
              >
                Search Routes
              </Link>
              <Link
                href="/contact?subject=List%20my%20transport%20company"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl border border-white/25 text-white font-body font-semibold text-base hover:bg-white/10 transition-colors"
              >
                List Your Company
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
