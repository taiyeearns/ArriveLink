import { Suspense } from 'react';
import { searchRoutes } from './actions';
import { Card, CardContent } from '@/components/ui/card';
import { SearchForm } from '../search-form';
import Link from 'next/link';
import { SearchResultsList } from './search-results-list';
import { MIN_BOOKING_DATE } from '@/lib/constants';
import { getMergedLocationsMap } from '@/lib/locations';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{
    from_state?: string;
    from_city?: string;
    to_state?: string;
    to_city?: string;
    date?: string;
    time_of_day?: string;
  }>;
}

export default async function SearchResultsPage({ searchParams }: Props) {
  const [sp, locationsMap] = await Promise.all([
    searchParams,
    getMergedLocationsMap(),
  ]);
  const fromState  = sp.from_state  || '';
  const fromCity   = sp.from_city   || '';
  const toState    = sp.to_state    || '';
  const toCity     = sp.to_city     || '';
  const date       = sp.date        || '';
  const timeOfDay  = sp.time_of_day || '';

  const hasSearch = fromState && fromCity && toState && toCity;

  // Human-readable date
  const dateLabel = date
    ? new Date(date + 'T00:00:00').toLocaleDateString('en-NG', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
      })
    : '';

  const timeLabel: Record<string, string> = {
    morning: 'Morning (12AM - 12PM)',
    afternoon: 'Afternoon (12 - 5PM)',
    evening: 'Evening (5PM - 12AM)',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/" className="w-8 h-8 rounded-full bg-muted-bg flex items-center justify-center hover:bg-mist transition-colors">
          <svg className="w-4 h-4 text-forest" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">Search Results</h1>
          {hasSearch && (
            <p className="text-xs text-foreground/50 font-body">
              {fromCity}, {fromState} → {toCity}, {toState}
              {dateLabel && <> · {dateLabel}</>}
              {timeOfDay && <> · {timeLabel[timeOfDay] || timeOfDay}</>}
            </p>
          )}
        </div>
      </div>

      <details className="group">
        <summary className="cursor-pointer list-none">
          <div className="flex items-center justify-between p-3 rounded-xl bg-mist border border-emerald/10">
            <span className="text-sm text-pine font-medium font-body">Modify search</span>
            <svg className="w-4 h-4 text-pine transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </summary>
        <div className="mt-3">
          <Card>
            <CardContent className="pt-4 pb-4">
              <SearchForm
                locationsMap={locationsMap}
                defaultFromState={fromState}
                defaultFromCity={fromCity}
                defaultToState={toState}
                defaultToCity={toCity}
                defaultDate={date}
                defaultTimeOfDay={timeOfDay}
              />
            </CardContent>
          </Card>
        </div>
      </details>

      <Suspense fallback={
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="py-5">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-muted-bg rounded-lg w-3/4" />
                  <div className="h-3 bg-muted-bg rounded-lg w-1/2" />
                  <div className="h-8 bg-muted-bg rounded-lg w-1/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      }>
        <SearchResults
          fromState={fromState}
          fromCity={fromCity}
          toState={toState}
          toCity={toCity}
          date={date}
          timeOfDay={timeOfDay}
        />
      </Suspense>
    </div>
  );
}

async function SearchResults({
  fromState, fromCity, toState, toCity, date, timeOfDay,
}: {
  fromState: string; fromCity: string;
  toState: string; toCity: string;
  date: string; timeOfDay: string;
}) {
  if (!fromState || !fromCity || !toState || !toCity) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-sm text-foreground/50 font-body">Fill in the search form above to find available buses.</p>
        </CardContent>
      </Card>
    );
  }

  if (date && date < MIN_BOOKING_DATE) {
    return (
      <Card>
        <CardContent className="py-10 text-center">
          <h2 className="font-display text-base font-semibold text-foreground mb-1">Booking opens 10 December 2026</h2>
          <p className="text-sm text-foreground/50 font-body">
            Please select a travel date from 10 December 2026 onward to view available buses.
          </p>
        </CardContent>
      </Card>
    );
  }

  const routes = await searchRoutes({ fromState, fromCity, toState, toCity, date, timeOfDay });

  if (routes.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-mist dark:bg-emerald/10 flex items-center justify-center mx-auto mb-4 text-forest dark:text-emerald">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-2">
            We are coming to your location soon
          </h2>
          <p className="text-sm text-foreground/60 font-body max-w-md mx-auto mb-6 leading-relaxed">
            We don&apos;t have active buses for {fromCity} to {toCity}
            {timeOfDay ? ' at this time of day' : ''} yet. Join our waitlist and be the first to know as soon as this route goes live.
          </p>
          <a
            href="https://tally.so/r/EqxvgB"
            target="_blank"
            rel="noopener noreferrer"
            className="font-display font-semibold text-sm inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-forest dark:bg-emerald text-white hover:bg-pine dark:hover:bg-lime shadow-sm hover:shadow-md transition-all duration-200"
          >
            Join the Waitlist
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
          {timeOfDay && (
            <p className="text-xs text-foreground/45 font-body mt-4">
              You can also modify your search above to check a different time of day.
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  return <SearchResultsList routes={routes} travelDate={date} />;
}
