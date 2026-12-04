import Link from 'next/link';
import { LandingHeader } from '@/app/landing/landing-header';
import { LandingFooter } from '@/app/landing/landing-footer';

export const metadata = {
  title: 'Privacy Policy - ArriveLink',
  description: 'How ArriveLink Technologies Ltd collects, uses, stores, and protects your personal information.',
};

const SECTIONS = [
  {
    title: '1. Overview',
    body: [
      'ArriveLink Technologies Ltd ("ArriveLink", "we", "our", or "us") respects your privacy and is committed to protecting the personal data you share when searching routes, booking seats, or operating a transport fleet on our platform.',
      'This Privacy Policy explains what information we collect, why we collect it, who we share it with, and how you can exercise control over your personal data.',
    ],
  },
  {
    title: '2. Information We Collect',
    bullets: [
      {
        label: 'Account and profile details:',
        text: 'Your full name, email address, phone number, and account role provided when you sign up or onboard as an operator representative.',
      },
      {
        label: 'Booking and ticket records:',
        text: 'Routes searched, travel dates, seat counts, pickup and drop-off terminals, ticket codes, boarding codes, and payment references.',
      },
      {
        label: 'Support and enquiry messages:',
        text: 'Information submitted through our contact page, support tickets, or booking disputes so our team can assist you.',
      },
      {
        label: 'Technical and usage data:',
        text: 'Basic device, browser, and session telemetry needed to keep accounts secure, maintain sign-in state, and improve platform reliability.',
      },
    ],
  },
  {
    title: '3. How We Use Your Data',
    bullets: [
      {
        label: 'Fulfilling bookings:',
        text: 'To hold seats, process checkout transactions, issue digital tickets, and share passenger manifests with your selected transport operator.',
      },
      {
        label: 'Service communications:',
        text: 'To deliver booking confirmations, ticket receipts, reservation expiry notices, and responses to support enquiries.',
      },
      {
        label: 'Safety and fraud prevention:',
        text: 'To verify boarding codes, prevent unauthorized access, enforce cancellation cooldown rules, and resolve trip disputes.',
      },
      {
        label: 'Platform improvements:',
        text: 'To diagnose errors and improve search accuracy, schedules, and overall booking experience.',
      },
    ],
  },
  {
    title: '4. When We Share Information',
    intro: 'We do not sell, rent, or trade your personal data. We share necessary information only with:',
    bullets: [
      {
        label: 'Transport operators:',
        text: 'Your name, contact details, seat count, travel date, and boarding code so the carrier you booked can verify and complete your journey.',
      },
      {
        label: 'Paystack:',
        text: 'Our payment processor, which handles card and transfer transactions securely on PCI-DSS compliant infrastructure. ArriveLink does not store raw card numbers.',
      },
      {
        label: 'Infrastructure and email providers:',
        text: 'Trusted hosting, database authentication (Supabase), and transactional email delivery providers operating under strict security controls.',
      },
      {
        label: 'Legal compliance:',
        text: 'Where disclosure is reasonably required by Nigerian law, court order, or valid regulatory request.',
      },
    ],
  },
  {
    title: '5. Security and Data Retention',
    body: [
      'We protect personal information using encrypted HTTPS connections, secure token-based authentication, and database access controls that restrict records to authorized users.',
      'Account information is retained while your account remains active. Booking, payment, and ticket records may be retained for up to 24 months for dispute resolution, operator settlement audits, and statutory compliance.',
    ],
  },
  {
    title: '6. Your Rights and Choices',
    bullets: [
      {
        label: 'Access and updates:',
        text: 'You can view and update your account profile details directly inside your dashboard at any time.',
      },
      {
        label: 'Account deletion:',
        text: 'You can request deletion or correction of your personal data by emailing arrivelink@gmail.com.',
      },
      {
        label: 'Privacy enquiries:',
        text: 'Questions about how your data is handled can be sent to arrivelink@gmail.com or via WhatsApp Support.',
      },
    ],
  },
  {
    title: '7. Updates to This Policy',
    body: [
      'We may update this Privacy Policy as ArriveLink introduces new features or regulatory requirements change. The updated date at the top of this page reflects the most recent revision.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-bg">
      <LandingHeader />

      {/* Header Banner */}
      <section className="bg-forest dark:bg-dark-surface pt-32 pb-14 px-5">
        <div className="max-w-4xl mx-auto">
          <p className="text-emerald text-xs uppercase tracking-widest font-semibold font-body mb-3">
            Legal
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-white font-bold mb-3 leading-tight">
            Privacy Policy
          </h1>
          <p className="text-white/60 font-body text-sm sm:text-base max-w-2xl">
            How ArriveLink collects, uses, and safeguards your information across the platform.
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
              {section.intro && (
                <p className="font-body text-sm sm:text-base text-foreground/75 leading-relaxed mb-3">
                  {section.intro}
                </p>
              )}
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
                Questions about your privacy?
              </p>
              <p className="font-body text-sm text-foreground/70">
                Email us at{' '}
                <a href="mailto:arrivelink@gmail.com" className="text-pine dark:text-emerald font-semibold hover:underline">
                  arrivelink@gmail.com
                </a>{' '}
                or reach support on WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/terms"
                className="px-4 py-2.5 rounded-xl border border-mist dark:border-white/15 bg-white dark:bg-dark-surface text-sm font-semibold font-body text-foreground hover:border-emerald transition-colors"
              >
                Terms of Service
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
