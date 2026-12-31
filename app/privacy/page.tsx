import { socialImages } from '@/lib/seo/meta'
import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Cookie, Lock, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { PageHero } from '@/components/page-hero'
import { StructuredData } from '@/components/structured-data'
import { absoluteUrl, siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'Privacy policy',
  description:
    'How CableMover handles ZIP codes, usage data, cookies, and affiliate links. Read our privacy policy in plain English.',
  alternates: { canonical: '/privacy' },
  keywords: [
    'CableMover privacy policy',
    'how CableMover uses ZIP codes',
    'CableMover cookies and analytics',
    'CableMover affiliate disclosure',
  ],
  openGraph: {
    title: 'Privacy policy | CableMover',
    description:
      'How CableMover handles location searches, analytics, cookies, and affiliate links.',
    url: absoluteUrl('/privacy'),
    type: 'website',
  
      images: socialImages(),
    },
}

const lastUpdated = 'December 12, 2026'

const highlights = [
  {
    icon: MapPin,
    title: 'No account required',
    body: 'You can compare providers without signing up or handing over an email address.',
  },
  {
    icon: Cookie,
    title: 'Limited cookies',
    body: 'We use cookies for basic site functionality, analytics, and affiliate attribution.',
  },
  {
    icon: ShieldCheck,
    title: 'We do not sell data',
    body: 'We do not sell your personal information to data brokers or advertisers.',
  },
]

const sections: { id: string; title: string; body: ReactNode }[] = [
  {
    id: 'overview',
    title: '1. Overview',
    body: (
      <>
        <p>
          CableMover (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) operates{' '}
          {siteConfig.domain}. This policy explains what information we collect
          when you use the site, why we collect it, and the choices you have.
        </p>
        <p>
          By using CableMover, you agree to the practices described here. If you
          do not agree, please do not use the site.
        </p>
      </>
    ),
  },
  {
    id: 'information-we-collect',
    title: '2. Information we collect',
    body: (
      <>
        <p>
          We collect two kinds of information: information you give us and
          information collected automatically.
        </p>
        <p className="font-semibold text-ink-950">Information you provide</p>
        <ul>
          <li>
            <strong>Search terms.</strong> ZIP codes, city names, state names,
            and provider searches you enter. These are used to return local
            results and are not tied to an account.
          </li>
          <li>
            <strong>Messages you send us.</strong> If you email us, we receive
            your email address and whatever you include in the message.
          </li>
        </ul>
        <p className="font-semibold text-ink-950">Information collected automatically</p>
        <ul>
          <li>
            <strong>Device and usage data.</strong> Browser type, device type,
            operating system, approximate region, pages viewed, referring URLs,
            and timestamps.
          </li>
          <li>
            <strong>Cookies and similar technologies.</strong> Small files used
            to remember preferences, measure traffic, and attribute affiliate
            referrals. See the cookies section below.
          </li>
        </ul>
        <p>
          We do not ask for payment card details, Social Security numbers, or
          government identification. If a provider needs those details, you
          share them directly with that provider, not with CableMover.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use-information',
    title: '3. How we use information',
    body: (
      <>
        <p>We use the information we collect to:</p>
        <ul>
          <li>Show providers and plans that serve the location you searched.</li>
          <li>Operate, maintain, and improve the site and its data.</li>
          <li>Understand which pages and comparisons are useful.</li>
          <li>Respond to questions, corrections, and support requests.</li>
          <li>Detect abuse, fraud, and technical problems.</li>
          <li>Comply with legal obligations and enforce our terms.</li>
        </ul>
        <p>
          We may aggregate or de-identify data so that it no longer identifies
          you, and use that aggregated data for research and product
          improvement.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: '4. Cookies and analytics',
    body: (
      <>
        <p>
          Cookies are small text files stored on your device. CableMover uses a
          small number of them:
        </p>
        <ul>
          <li>
            <strong>Essential cookies.</strong> Needed for the site to function,
            such as remembering a preference or protecting forms.
          </li>
          <li>
            <strong>Analytics cookies.</strong> Help us understand traffic
            patterns and improve content. These are aggregated where possible.
          </li>
          <li>
            <strong>Affiliate cookies.</strong> Set when you click a provider
            link so the provider knows the visit came from CableMover. They
            typically expire within a set window and do not contain your name.
          </li>
        </ul>
        <p>
          You can block or delete cookies through your browser settings. Blocking
          essential cookies may affect how parts of the site work. Because there
          is no industry consensus on &quot;Do Not Track&quot; signals, we do not
          currently respond to them.
        </p>
      </>
    ),
  },
  {
    id: 'affiliate-links',
    title: '5. Affiliate links and third parties',
    body: (
      <>
        <p>
          CableMover earns commissions when readers sign up with some providers
          through our links. When you click an outbound provider link, you leave
          CableMover and become subject to that provider&apos;s own privacy
          policy and terms.
        </p>
        <p>
          We do not control how providers or their partners handle your data.
          Review their policies before sharing personal or payment information.
          Our{' '}
          <Link href="/about#affiliate-disclosure" className="font-semibold text-brand-700 underline underline-offset-4">
            affiliate disclosure
          </Link>{' '}
          explains the commercial relationship in more detail.
        </p>
      </>
    ),
  },
  {
    id: 'sharing',
    title: '6. How we share information',
    body: (
      <>
        <p>We do not sell your personal information. We may share it with:</p>
        <ul>
          <li>
            <strong>Service providers.</strong> Vendors that help us host,
            analyze, secure, or support the site, bound by confidentiality
            obligations.
          </li>
          <li>
            <strong>Affiliate networks.</strong> Limited click and referral data
            needed to attribute a visit to CableMover.
          </li>
          <li>
            <strong>Legal and safety.</strong> When required by law or when we
            believe disclosure is necessary to protect rights, safety, or the
            integrity of the site.
          </li>
          <li>
            <strong>Business transfers.</strong> If CableMover is merged, sold,
            or reorganized, information may transfer as part of that
            transaction.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'retention',
    title: '7. Data retention',
    body: (
      <p>
        We keep information only as long as needed for the purposes described in
        this policy. Search logs and analytics are retained in identifiable form
        for a limited period and then aggregated or deleted. Email
        correspondence is kept for as long as needed to resolve the request and
        meet legal obligations.
      </p>
    ),
  },
  {
    id: 'security',
    title: '8. Security',
    body: (
      <p>
        We use reasonable technical and organizational measures to protect the
        information we hold. No method of transmission or storage is completely
        secure, so we cannot guarantee absolute security. If we become aware of a
        breach affecting personal information, we will notify affected users and
        authorities as required by law.
      </p>
    ),
  },
  {
    id: 'your-choices',
    title: '9. Your choices and rights',
    body: (
      <>
        <p>
          Depending on where you live, you may have rights to access, correct,
          delete, or restrict the use of your personal information. You may also
          have the right to opt out of certain sharing or targeted advertising.
        </p>
        <p>
          To make a request, email{' '}
          <a
            href={`mailto:${siteConfig.email}`}
            className="font-semibold text-brand-700 underline underline-offset-4"
          >
            {siteConfig.email}
          </a>
          . We may need to verify your identity before acting on a request.
          You can also use browser controls to limit cookies and analytics.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: '10. Children&apos;s privacy',
    body: (
      <p>
        CableMover is intended for adults comparing household services. We do not
        knowingly collect personal information from children under 13. If you
        believe a child has provided information to us, contact us and we will
        delete it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: '11. Changes to this policy',
    body: (
      <p>
        We may update this policy as the site or the law changes. When we do, we
        will update the date at the top of this page. Material changes will be
        highlighted on the site where practical. Continued use after an update
        means you accept the revised policy.
      </p>
    ),
  },
  {
    id: 'contact',
    title: '12. Contact us',
    body: (
      <>
        <p>
          Questions about this policy or your data? Email{' '}
          <a
            href={`mailto:${siteConfig.email}`}
            className="font-semibold text-brand-700 underline underline-offset-4"
          >
            {siteConfig.email}
          </a>
          .
        </p>
        <p>
          {siteConfig.name}
          <br />
          {siteConfig.address}
        </p>
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'PrivacyPolicy',
          name: 'CableMover Privacy Policy',
          url: absoluteUrl('/privacy'),
          dateModified: '2026-12-12',
          publisher: {
            '@type': 'Organization',
            name: siteConfig.name,
            url: siteConfig.url,
          },
        }}
      />

      <PageHero
        breadcrumbs={[{ label: 'Privacy' }]}
        eyebrow={
          <>
            <Lock className="size-4" />
            Legal
          </>
        }
        title={
          <>
            Your privacy, in <span className="text-gradient">plain English.</span>
          </>
        }
        description="No account. No sold data. Just the information we need to show local plans, keep the site working, and measure what helps readers."
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              The short version
            </p>
            <ul className="mt-4 space-y-4">
              {highlights.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.title} className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-ink-300">
                        {item.body}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="mt-5 border-t border-white/10 pt-4 text-xs text-ink-400">
              Last updated {lastUpdated}
            </p>
          </div>
        }
      />

      <section className="border-b border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.32fr_0.68fr]">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-ink-200/80 bg-sand-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
                  On this page
                </p>
                <nav aria-label="Privacy policy sections" className="mt-3">
                  <ol className="space-y-1.5">
                    {sections.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="block rounded-lg px-2.5 py-1.5 text-sm text-ink-600 transition-colors hover:bg-white hover:text-ink-950"
                        >
                          {section.title.replace(/^\d+\.\s*/, '')}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <div className="mt-5 border-t border-ink-200/70 pt-4">
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
                  >
                    <Mail className="size-4" />
                    Contact privacy
                  </a>
                </div>
              </div>
            </aside>

            <div className="min-w-0">
              <div className="rounded-3xl border border-ink-200/80 bg-sand-50 p-5 sm:p-6">
                <p className="text-sm leading-6 text-ink-600">
                  <strong className="font-semibold text-ink-950">
                    Summary:
                  </strong>{' '}
                  We collect search terms and basic usage data, use cookies for
                  functionality, analytics, and affiliate attribution, and do not
                  sell personal information. You can contact us any time to ask
                  about your data.
                </p>
              </div>

              <div className="mt-8 divide-y divide-ink-200/70">
                {sections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 py-8 first:pt-0 last:pb-0"
                  >
                    <h2 className="text-xl font-semibold tracking-tight text-ink-950 sm:text-2xl">
                      {section.title}
                    </h2>
                    <div className="mt-3 space-y-3 text-sm leading-7 text-ink-600 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.7em] [&_li]:before:size-1.5 [&_li]:before:rounded-full [&_li]:before:bg-brand-500 [&_ul]:space-y-2">
                      {section.body}
                    </div>
                  </section>
                ))}
              </div>

              <div className="mt-10 rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">
                      Still have a question?
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-ink-300">
                      We answer privacy questions directly — no ticket maze.
                    </p>
                  </div>
                  <a
                    href={`mailto:${siteConfig.email}?subject=Privacy%20question`}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-sand-100"
                  >
                    Email us
                    <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>

              <p className="mt-8 text-xs leading-6 text-ink-500">
                This policy is provided for general information and is not legal
                advice. It should be reviewed against the laws that apply to your
                organization and jurisdiction before launch.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
