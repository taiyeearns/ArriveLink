import Image from 'next/image';
import Link from 'next/link';
import { SearchForm } from '@/app/(traveler)/search-form';
import { LandingHeader } from './landing-header';
import { LandingFooter } from './landing-footer';
import { PartnerCarousel } from './partner-carousel';
import { HowItWorksCards } from './how-it-works-cards';
import { ProblemRoad } from './problem-road';
import { LandingThemeGuard } from './landing-theme-guard';
import { GradientBoldCard } from '@/components/ui/gradient-bold-card';
import { getPartnerOperators } from '@/app/operators/[id]/actions';
import { getMergedLocationsMap } from '@/lib/locations';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'ArriveLink - Stop Going From Park to Park',
  description:
    'ArriveLink shows you every transport company, verified prices, and real departure times before you leave your house.',
};

export default async function LandingPage() {
  const [operators, locationsMap] = await Promise.all([
    getPartnerOperators(),
    getMergedLocationsMap(),
  ]);

  return (
    <div data-landing-light className="flex flex-col bg-white text-forest [color-scheme:light]">
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{var r=document.documentElement;r.classList.remove('dark');r.classList.add('light');r.style.colorScheme='light';}catch(e){}",
        }}
      />
      <LandingThemeGuard />
      <LandingHeader forceLight />

      <main>

        {/* ════════════════════════════════════════════════════════════════
            HERO
        ════════════════════════════════════════════════════════════════ */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          {/* Background image - slightly blurred with overlay */}
          <div className="absolute inset-0 pointer-events-none select-none">
            <Image
              src="/hero.png"
              alt="ArriveLink hero background"
              fill
              priority
              className="w-full h-full object-cover"
              style={{ filter: 'blur(3px)', transform: 'scale(1.05)' }}
            />
            {/* Dark overlay so text pops */}
            <div className="absolute inset-0 bg-forest/60" />
            {/* Subtle vignette at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-forest/80 to-transparent" />
          </div>

          <div className="relative z-10 w-full max-w-6xl mx-auto px-5 pt-36 md:pt-48 pb-24 text-center" style={{ isolation: 'isolate' }}>
            <h1 className="font-display font-semibold tracking-[-0.03em] text-5xl sm:text-7xl lg:text-[6.5rem] xl:text-[7.25rem] text-white leading-[0.98] mb-8 drop-shadow-lg">
              Stop Going<br />
              Park to Park.
            </h1>
            <p className="text-lg sm:text-[22px] leading-[1.6] text-white/75 font-body font-medium tracking-wide mb-16">
              Book with ArriveLink.
            </p>

            {/* Search form card */}
            <div id="hero-search" className="relative scroll-mt-32 bg-white/98 backdrop-blur border border-white/30 rounded-[28px] p-7 sm:p-10 shadow-2xl text-left max-w-4xl mx-auto" style={{ zIndex: 20, isolation: 'isolate' }}>
              <SearchForm forceLight landingScale locationsMap={locationsMap} />
            </div>
          </div>
        </section>


        {/* ════════════════════════════════════════════════════════════════
            PROBLEM SECTION - "The Bad Road"
        ════════════════════════════════════════════════════════════════ */}
        <ProblemRoad />


        {/* ════════════════════════════════════════════════════════════════
            HOW IT WORKS
        ════════════════════════════════════════════════════════════════ */}
        <section id="how-it-works" className="px-5 py-28 lg:py-36 bg-white">
          <div className="max-w-7xl mx-auto w-full">
            <HowItWorksCards />
          </div>
        </section>


        {/* ════════════════════════════════════════════════════════════════
            PARTNER CARRIERS
        ════════════════════════════════════════════════════════════════ */}
        <section className="min-h-screen flex flex-col items-center justify-center bg-white px-5 py-28 lg:py-36 overflow-hidden">
          <div className="w-full max-w-6xl mx-auto text-center mb-16">
            <p className="text-emerald text-base uppercase tracking-widest font-semibold font-body mb-4">Our Transport Partners</p>
            <h2 className="font-display font-semibold tracking-[-0.03em] text-[2.75rem] sm:text-[3.5rem] lg:text-[4.5rem] text-forest leading-[1.06]">
              Trusted Operators.<br />One platform.
            </h2>
          </div>

          <div className="w-full">
            <PartnerCarousel operators={operators} />
          </div>

          <Link
            href="#hero-search"
            className="mt-16 inline-flex items-center gap-2.5 px-9 py-4 bg-forest text-white rounded-2xl font-body font-semibold text-[18px] hover:bg-pine transition-all shadow-lg hover:shadow-xl active:scale-[0.98]"
          >
            Find a Bus Now
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </section>


        {/* ════════════════════════════════════════════════════════════════
            FOUNDER STORY
        ════════════════════════════════════════════════════════════════ */}
        <section className="min-h-screen flex items-center px-5 py-28 lg:py-36 bg-white">
          <div className="max-w-5xl mx-auto w-full">
            <p className="text-emerald text-base uppercase tracking-widest font-semibold font-body text-center mb-12">Why We Built This</p>

            <blockquote className="relative bg-mist/50 border border-mist rounded-[28px] p-8 sm:p-12 lg:p-14">
              {/* Large quote mark */}
              <div className="absolute top-6 left-7 sm:top-8 sm:left-10 text-8xl font-display text-emerald/20 leading-none select-none">
                &ldquo;
              </div>

              <p className="font-display text-2xl sm:text-3xl lg:text-[2.5rem] text-forest leading-[1.35] relative z-10 mt-6">
                I woke at 5AM to catch a 6AM bus from Benin City to Kaduna. I went from terminal to terminal. Nobody was going there. By the time I found the right park, the bus was gone. I waited until 11AM and broke my journey across two days.
              </p>
              <p className="font-display text-2xl sm:text-3xl lg:text-[2.5rem] text-emerald leading-[1.35] mt-5 relative z-10">
                This happens to millions of Nigerians every week. It doesn&rsquo;t have to.
              </p>

              <footer className="mt-10 flex items-center gap-4">
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-emerald/30 shadow-md">
                  <Image
                    src="/praise_obasi.jpg"
                    alt="Praise Obasi, Founder of ArriveLink"
                    fill
                    sizes="56px"
                    className="object-cover"
                    style={{ objectPosition: 'center 15%' }}
                  />
                </div>
                <div>
                  <p className="font-semibold text-forest font-body text-[18px]">Praise Obasi</p>
                  <p className="text-base text-forest/65 font-body">Founder, ArriveLink</p>
                </div>
              </footer>
            </blockquote>
          </div>
        </section>


        {/* ════════════════════════════════════════════════════════════════
            DUAL CTA
        ════════════════════════════════════════════════════════════════ */}
        <section className="min-h-screen flex items-center px-5 py-28 lg:py-36 bg-[#0F1C14]">
          <div className="max-w-6xl mx-auto w-full">
            <div className="text-center mb-16">
              <h2 className="font-display font-semibold tracking-[-0.03em] text-[2.75rem] sm:text-[3.5rem] lg:text-[4.5rem] text-white leading-[1.06] mb-5">
                Ready to change how<br />Nigeria travels?
              </h2>
              <p className="text-white/60 font-body text-xl sm:text-[22px] leading-[1.6]">Whether you&apos;re catching a bus or running one.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* For Travelers */}
              <GradientBoldCard accent="emerald">
                <div className="w-16 h-16 rounded-2xl bg-emerald/20 flex items-center justify-center mb-8 group-hover:bg-emerald/30 transition-colors">
                  <svg className="w-8 h-8 text-emerald" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <span className="text-emerald text-[15px] sm:text-base font-body uppercase tracking-widest font-semibold mb-3">For Travellers</span>
                <h3 className="font-display font-semibold text-3xl sm:text-4xl lg:text-[2.5rem] text-white mb-4 leading-tight">
                  Book your next<br />journey now.
                </h3>
                <p className="text-white/60 font-body text-[18px] leading-[1.6] mb-10 flex-1">
                  Search across every listed transport company. Compare fares.
                  Reserve your seat instantly. No phone calls. No surprises.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/onboarding"
                    className="flex-1 flex items-center justify-center px-6 py-4 bg-emerald text-forest rounded-2xl font-body font-bold text-[17px] hover:bg-emerald/90 transition-all shadow-lg hover:shadow-emerald/20 active:scale-[0.98]"
                  >
                    Create Free Account
                  </Link>
                  <Link
                    href="#hero-search"
                    className="flex-1 flex items-center justify-center px-6 py-4 border border-white/20 text-white rounded-2xl font-body font-semibold text-[17px] hover:bg-white/10 transition-all"
                  >
                    Search Buses
                  </Link>
                </div>
              </GradientBoldCard>

              {/* For Operators */}
              <GradientBoldCard accent="mist">
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mb-8 group-hover:bg-white/15 transition-colors">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
                <span className="text-white/55 text-[15px] sm:text-base font-body uppercase tracking-widest font-semibold mb-3">For Transport Operators</span>
                <h3 className="font-display font-semibold text-3xl sm:text-4xl lg:text-[2.5rem] text-white mb-4 leading-tight">
                  List your buses.<br />Fill your seats.
                </h3>
                <p className="text-white/60 font-body text-[18px] leading-[1.6] mb-10 flex-1">
                  Join Nigeria&apos;s fastest growing transport booking platform.
                  Reach thousands of passengers searching for your routes every day. Free to join.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/contact?subject=List%20my%20transport%20company"
                    className="flex-1 flex items-center justify-center px-6 py-4 bg-white text-forest rounded-2xl font-body font-bold text-[17px] hover:bg-white/90 transition-all shadow-lg active:scale-[0.98]"
                  >
                    List Your Company
                  </Link>
                  <Link
                    href="/contact"
                    className="flex-1 flex items-center justify-center px-6 py-4 border border-white/20 text-white rounded-2xl font-body font-semibold text-[17px] hover:bg-white/10 transition-all"
                  >
                    Contact Us
                  </Link>
                </div>
              </GradientBoldCard>
            </div>

            {/* Stats row */}
            <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-6 text-center">
              {[
                { stat: '36+', label: 'States covered' },
                { stat: '10min', label: 'Seat reservation window' },
                { stat: '100%', label: 'Verified operators' },
              ].map(({ stat, label }) => (
                <div key={stat}>
                  <p className="font-display font-semibold text-5xl sm:text-6xl lg:text-7xl text-white leading-none mb-3">{stat}</p>
                  <p className="text-white/55 font-body text-base sm:text-lg">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <LandingFooter />
    </div>
  );
}
