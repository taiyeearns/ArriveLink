import { getOperatorProfile } from './actions';
import { LandingHeader } from '@/app/landing/landing-header';
import { LandingFooter } from '@/app/landing/landing-footer';
import { getPartnerLogo } from '@/lib/partners';
import { MIN_BOOKING_DATE } from '@/lib/constants';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

function avatarColor(name: string) {
  const palette = ['#1A6B4A', '#2E7D32', '#1565C0', '#6A1B9A', '#AD1457', '#E65100', '#00695C', '#283593', '#4527A0', '#558B2F'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return palette[Math.abs(h) % palette.length];
}

function fmtTime(t: string) {
  const [h, m] = t.split(':');
  const hr = parseInt(h, 10);
  return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

function StarIcon({ filled, dim }: { filled: boolean; dim?: boolean }) {
  return (
    <svg
      className={`w-4 h-4 ${filled ? 'text-amber-400' : dim ? 'text-white/20' : 'text-gray-200 dark:text-white/15'}`}
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function Stars({ value, dim }: { value: number; dim?: boolean }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <StarIcon key={s} filled={s <= Math.round(value)} dim={dim} />
      ))}
    </div>
  );
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OperatorProfilePage({ params }: Props) {
  const { id } = await params;
  const op = await getOperatorProfile(id);

  if (!op) {
    notFound();
  }

  const name = op.business_name;
  const tagline = op.tagline || 'Verified ArriveLink Partner';
  const bio = op.bio || `${name} is a verified transport partner on ArriveLink offering scheduled intercity passenger routes with transparent fares.`;
  const avgRating = op.avgRating;
  const reviewCount = op.ratings.length;
  const routes = op.routes;
  const reviews = op.ratings;
  const color = avatarColor(name);
  const joinedYear = new Date(op.created_at).getFullYear();
  const logoSrc = getPartnerLogo(name, op.logo_url);

  const todayStr = new Date().toISOString().split('T')[0];
  const defaultSearchDate = todayStr >= MIN_BOOKING_DATE ? todayStr : MIN_BOOKING_DATE;

  return (
    <div className="min-h-screen bg-white dark:bg-dark-bg flex flex-col">
      <LandingHeader />

      {/* HERO */}
      <section className="bg-forest dark:bg-dark-surface pt-32 pb-16 px-5 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${color}22 0%, transparent 70%)` }}
        />
        <div className="max-w-5xl mx-auto relative">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-7">
            {logoSrc ? (
              <div className="w-28 h-24 sm:w-32 sm:h-28 rounded-3xl bg-white p-3 flex items-center justify-center shadow-2xl shrink-0 overflow-hidden">
                <Image
                  src={logoSrc}
                  alt={name}
                  width={112}
                  height={80}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl flex items-center justify-center text-white text-3xl font-bold font-display shadow-2xl shrink-0"
                style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}
              >
                {initials(name)}
              </div>
            )}
            <div className="text-center sm:text-left flex-1">
              <div className="inline-flex items-center gap-2 bg-emerald/20 px-3 py-1 rounded-full mb-3">
                <div className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
                <span className="text-emerald text-xs font-semibold font-body">Verified Operator</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl text-white mb-1 leading-tight">{name}</h1>
              <p className="text-white/60 font-body text-base">{tagline}</p>
            </div>
            <div className="flex flex-col items-center sm:items-end gap-1 shrink-0">
              {avgRating !== null ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-3xl font-bold text-white">{avgRating.toFixed(1)}</span>
                    <Stars value={avgRating} dim />
                  </div>
                  <p className="text-white/40 font-body text-xs">
                    {reviewCount} review{reviewCount !== 1 ? 's' : ''}
                  </p>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs font-semibold font-body">
                    New Partner
                  </span>
                  <p className="text-white/40 font-body text-xs">No reviews yet</p>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10">
            {[
              { label: 'Active Routes', value: `${routes.length}` },
              { label: 'Joined', value: `${joinedYear}` },
              { label: 'Rating', value: avgRating !== null ? `${avgRating.toFixed(1)}/5` : 'New' },
              { label: 'Status', value: 'Active' },
            ].map((s) => (
              <div key={s.label} className="bg-white/5 rounded-2xl px-4 py-4 text-center border border-white/10">
                <p className="font-display text-xl font-bold text-white mb-0.5">{s.value}</p>
                <p className="text-white/40 text-xs font-body">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="flex-1 max-w-5xl mx-auto w-full px-5 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Sidebar */}
          <div className="space-y-8">
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-3">About</p>
              <p className="text-sm text-foreground/75 font-body leading-relaxed whitespace-pre-line">{bio}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-3">What we offer</p>
              <ul className="space-y-2.5">
                {[
                  'Fixed, transparent pricing',
                  'No surprise gate charges',
                  'Clean, air-conditioned vehicles',
                  'Departure time guarantee',
                  'ArriveLink verified',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm font-body text-foreground/75">
                    <svg className="w-4 h-4 text-emerald shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 rounded-2xl bg-forest/5 dark:bg-emerald/10 border border-forest/10 dark:border-emerald/20">
              <p className="text-sm font-semibold text-foreground font-body mb-1">Ready to book?</p>
              <p className="text-xs text-foreground/55 font-body mb-4">
                Search available seats across {name}&apos;s routes from 10 December 2026.
              </p>
              <Link
                href="/search"
                className="flex items-center justify-center w-full py-3 bg-forest text-white rounded-xl text-sm font-semibold font-body hover:bg-pine transition-colors"
              >
                Search Seats
              </Link>
            </div>
          </div>

          {/* Main */}
          <div className="lg:col-span-2 space-y-10">

            {/* Routes */}
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald mb-4">
                Available Routes
              </p>
              {routes.length === 0 ? (
                <div className="border border-mist dark:border-white/10 rounded-2xl p-6 text-center">
                  <p className="text-sm text-foreground/50 font-body">
                    No active routes listed at the moment. Check back soon.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {routes.map((r) => {
                    const gr = r.general_route;
                    const routeHref = gr
                      ? `/search?from_state=${encodeURIComponent(gr.origin_state)}&from_city=${encodeURIComponent(gr.origin_city)}&to_state=${encodeURIComponent(gr.destination_state)}&to_city=${encodeURIComponent(gr.destination_city)}&date=${defaultSearchDate}`
                      : `/booking/${r.id}?date=${defaultSearchDate}`;

                    return (
                      <Link
                        key={r.id}
                        href={routeHref}
                        className="block border border-mist dark:border-white/10 rounded-2xl p-4 hover:border-emerald/50 hover:bg-mist/20 dark:hover:bg-white/[0.03] transition-colors group"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 font-body text-sm font-semibold text-foreground mb-1 flex-wrap">
                              <span>{gr?.origin_city ?? 'Origin'}</span>
                              <svg className="w-4 h-4 text-emerald shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                              </svg>
                              <span>{gr?.destination_city ?? 'Destination'}</span>
                            </div>
                            <p className="text-xs text-foreground/50 font-body">
                              {gr?.origin_state} to {gr?.destination_state} &middot; {r.vehicle_type || 'Bus'}{r.bus_number ? ` #${r.bus_number}` : ''} &middot; Departs {fmtTime(r.departure_time)}
                            </p>
                            {(r.pickup_terminal || r.dropoff_terminal) && (
                              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-foreground/45 font-body">
                                {r.pickup_terminal && <span>Pickup: {r.pickup_terminal}</span>}
                                {r.dropoff_terminal && <span>Drop-off: {r.dropoff_terminal}</span>}
                              </div>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-display text-lg font-bold text-forest dark:text-emerald">
                              &#8358;{Number(r.fare).toLocaleString()}
                            </p>
                            <p className="text-xs text-foreground/50 font-body">
                              {r.seats_available} seat{r.seats_available !== 1 ? 's' : ''} left
                            </p>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald mt-1 group-hover:translate-x-0.5 transition-transform font-body">
                              Search &amp; Book
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                              </svg>
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Reviews */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs uppercase tracking-widest font-semibold font-body text-emerald">
                  Traveler Reviews
                </p>
                {avgRating !== null && (
                  <div className="flex items-center gap-1.5">
                    <Stars value={avgRating} />
                    <span className="text-xs text-foreground/50 font-body">{avgRating.toFixed(1)} avg</span>
                  </div>
                )}
              </div>

              {reviews.length === 0 ? (
                <div className="border border-mist dark:border-white/10 rounded-2xl p-6 text-center">
                  <p className="text-sm text-foreground/50 font-body">
                    No traveler reviews yet. Verified ratings will appear here once trips are completed.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="border border-mist dark:border-white/10 rounded-2xl p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold font-body text-foreground">Verified Traveler</p>
                          <p className="text-xs text-foreground/45 font-body">
                            {new Date(rev.created_at).toLocaleDateString('en-NG', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                        <Stars value={rev.stars} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
