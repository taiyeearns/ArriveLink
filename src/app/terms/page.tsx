import Link from 'next/link';
import { LandingHeader } from '@/app/landing/landing-header';
import { LandingFooter } from '@/app/landing/landing-footer';

export const metadata = {
  title: 'Terms and Conditions - ArriveLink',
  description: 'Terms and conditions governing the use of the ArriveLink intercity transport booking platform.',
};

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: [
      'By accessing or using ArriveLink ("the Platform"), operated by ArriveLink Technologies Ltd, you agree to comply with and be bound by these Terms and Conditions. If you do not agree to these terms, please do not use the Platform.',
    ],
  },
  {
    title: '2. Platform Role',
    body: [
      'ArriveLink is a digital transport marketplace and booking platform that connects travelers with independent, verified transport operators across Nigeria. ArriveLink does not own or operate commercial buses or motor parks directly; each journey is fulfilled by the transport company listed on your booking.',
    ],
  },
  {
    title: '3. Seat Reservations and Payments',
    bullets: [
      {
        label: '10-minute seat hold:',
        text: 'When you reserve seats on a route, those seats are held for 10 minutes while you complete payment. Unpaid reservations expire automatically after 10 minutes and return to public availability.',
      },
      {
        label: 'Pricing and convenience fee:',
        text: 'Fares displayed on ArriveLink are set by the transport operator. A tiered platform convenience fee (2% for fares up to ₦10,000; 1.5% for ₦10,001 to ₦20,000; 1% for ₦20,001 to ₦30,000; and 1% + ₦100 above ₦30,000) is added per transaction to cover booking infrastructure and digital ticketing.',
      },
      {
        label: 'Payment processing:',
        text: 'All online payments are processed securely through Paystack. E-tickets and 6-character boarding codes are issued immediately upon verified payment.',
      },
    ],
  },
  {
    title: '4. Cancellations and No-Refund Policy',
    bullets: [
      {
        label: 'Before payment:',
        text: 'You may cancel a reserved, unpaid booking before completing payment. Repeated cancellations (3 or more consecutive cancellations) trigger a temporary booking cooldown to prevent seat hoarding.',
      },
      {
        label: 'No-Refund Policy:',
        text: 'All confirmed and paid bookings on ArriveLink are final and strictly non-refundable. Both ticket fares and the convenience fee cannot be refunded once payment has been completed and your seat is confirmed.',
      },
      {
        label: 'Punctuality at departure:',
        text: 'Please arrive at your designated pickup terminal before the scheduled departure time with your e-ticket and boarding code ready. Missed departures are not eligible for refunds.',
      },
    ],
  },
  {
    title: '5. User Accounts and Conduct',
    body: [
      'You are responsible for maintaining the confidentiality of your account credentials and providing accurate name and contact details during registration and booking.',
      'We reserve the right to suspend or terminate accounts involved in fraudulent bookings, chargeback abuse, false dispute claims, or violation of these terms.',
    ],
  },
  {
    title: '6. Transport Operator Responsibilities and Disputes',
    body: [
      'Independent transport operators are responsible for vehicle safety, roadworthiness, driver conduct, pickup and drop-off terminals, and adherence to published departure times.',
      'If a major service issue occurs during your trip, you may submit a booking dispute from your Trip History page or reach out to ArriveLink Support so we can review the matter with the operator.',
    ],
  },
  {
    title: '7. Limitation of Liability',
    body: [
      'The Platform is provided on an "as is" and "as available" basis. To the fullest extent permitted by applicable law, ArriveLink Technologies Ltd is not liable for indirect, incidental, or consequential losses resulting from carrier delays, route disruptions, or third-party service interruptions.',
    ],
  },
  {
    title: '8. Governing Law and Updates',
    body: [
      'These Terms and Conditions are governed by the laws of the Federal Republic of Nigeria. We may revise these terms from time to time; continued use of ArriveLink after an update indicates acceptance of the revised terms.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-bg">
      <LandingHeader />

      {/* Header Banner */}
      <section className="bg-[#0F1C14] pt-32 pb-14 px-5">
        <div className="max-w-4xl mx-auto">
          <p className="text-emerald text-xs uppercase tracking-widest font-semibold font-body mb-3">
            Legal
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-white font-bold mb-3 leading-tight">
            Terms &amp; Conditions
          </h1>
          <p className="text-white/60 font-body text-sm sm:text-base max-w-2xl">
            Rules governing seat reservations, payments, boarding, and platform use on ArriveLink.
          </p>
          <p className="text-white/40 font-body text-xs mt-4">
            Last updated: December 2026
          </p>
        </div>
      </section>

      {/* Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 py-14">
        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="p-6 sm:p-8 rounded-2xl border border-mist dark:border-white/10 bg-white dark:bg-dark-surface"
            >
              <h2 className="font-display text-lg sm:text-xl font-bold text-foreground mb-3">
                {section.title}
              </h2>
              {section.body && (
                <div className="space-y-3">
                  {section.body.map((paragraph, i) => (
                    <p key={i} className="font-body text-sm sm:text-base text-foreground/75 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}
              {section.bullets && (
                <ul className="space-y-2.5 mt-2">
                  {section.bullets.map((item) => (
                    <li key={item.label} className="flex items-start gap-2.5 font-body text-sm sm:text-base text-foreground/75 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald mt-2 shrink-0" />
                      <span>
                        <strong className="font-semibold text-foreground">{item.label}</strong>{' '}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Contact Box */}
          <div className="p-6 sm:p-8 rounded-2xl bg-mist/60 dark:bg-emerald/10 border border-emerald/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-base font-bold text-foreground mb-1">
                Need clarification on these terms?
              </p>
              <p className="font-body text-sm text-foreground/70">
                Contact us at{' '}
                <a href="mailto:arrivelink@gmail.com" className="text-pine dark:text-emerald font-semibold hover:underline">
                  arrivelink@gmail.com
                </a>{' '}
                or chat with support on WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/privacy"
                className="px-4 py-2.5 rounded-xl border border-mist dark:border-white/15 bg-white dark:bg-dark-surface text-sm font-semibold font-body text-foreground hover:border-emerald transition-colors"
              >
                Privacy Policy
              </Link>
              <a
                href="https://wa.me/2348163626748"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold font-body hover:bg-pine transition-colors"
              >
                WhatsApp Support
              </a>
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
