import { socialImages } from '@/lib/seo/meta'
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  Eye,
  Handshake,
  Layers,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CategoryCard } from '@/components/category-card'
import { CtaBand } from '@/components/cta-band'
import { PageHero } from '@/components/page-hero'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { keywordsFor } from '@/config/keywords'
import { absoluteUrl, categoryOrder, siteConfig } from '@/config/site'
import { getProviders, getStates } from '@/lib/data'
import {
  providersInCategory,
  startingPrice,
  toStateSummary,
} from '@/lib/catalog'
import {
  breadcrumbSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { formatCount } from '@/lib/utilities/format'

export const metadata: Metadata = {
  title: { absolute: 'About CableMover' },
  description:
    'CableMover is an independent comparison service for internet, TV, home phone, and home security. Learn how we research plans, rank providers, and make money.',
  alternates: { canonical: '/about' },
  keywords: keywordsFor('about'),
  openGraph: {
    title: 'About CableMover',
    description:
      'How CableMover researches internet, TV, home phone, and home security plans — and how we stay independent.',
    url: absoluteUrl('/about'),
    type: 'website',
  
      images: socialImages(),
    },
}

const principles = [
  {
    icon: Eye,
    title: 'Clarity over clutter',
    body: 'We lead with the details that change your bill: real monthly price, speed, data allowance, equipment fees, and contract terms.',
  },
  {
    icon: Scale,
    title: 'Independent by design',
    body: 'Rankings are based on plan data and coverage, not on which provider pays the most. Advertising never buys a top spot.',
  },
  {
    icon: Handshake,
    title: 'Honest about money',
    body: 'Some links earn us a commission. It never changes the price you pay, and we tell you exactly how it works below.',
  },
  {
    icon: BadgeCheck,
    title: 'Clear labels, no guesswork',
    body: 'We flag prices that still need a check and show the fine print so you can confirm the final offer with the provider.',
  },
]

const methodology = [
  {
    step: '01',
    icon: Compass,
    title: 'Map what reaches your address',
    body: 'We start with availability. A plan only appears for a location when the provider serves that area, so you are never comparing something you cannot order.',
  },
  {
    step: '02',
    icon: Layers,
    title: 'Normalize the details',
    body: 'Advertised prices are unpacked into monthly cost, promo length, equipment fees, data allowances, and contract terms so plans can be compared fairly.',
  },
  {
    step: '03',
    icon: Search,
    title: 'Score for real households',
    body: 'We weigh value, speed, reliability signals, and flexibility. A cheap plan with a two-year lock-in does not automatically beat a flexible one.',
  },
  {
    step: '04',
    icon: ShieldCheck,
    title: 'Re-check and correct',
    body: 'Offers change constantly. We revisit provider data on a regular cadence and correct errors quickly when a reader or provider flags one.',
  },
]

export default async function AboutPage() {
  const [providers, states] = await Promise.all([getProviders(), getStates()])

  const summaries = states.map((state) => toStateSummary(state, providers))
  const cityCount = summaries.reduce((total, state) => total + state.cityCount, 0)
  const zipCount = summaries.reduce((total, state) => total + state.zipCount, 0)
  const stateCount = summaries.length

  const stats = [
    { label: 'Providers tracked', value: formatCount(providers.length) },
    { label: 'States covered', value: formatCount(stateCount) },
    { label: 'Cities mapped', value: formatCount(cityCount) },
    { label: 'ZIP codes indexed', value: formatCount(zipCount) },
  ]

  const categoryCards = categoryOrder.map((category) => {
    const inCategory = providersInCategory(providers, category)
    const prices = inCategory
      .map((provider) => startingPrice(provider, category))
      .filter((value): value is number => value !== null)

    return {
      category,
      providerCount: inCategory.length,
      startingPrice: prices.length > 0 ? Math.min(...prices) : null,
    }
  })

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path: '/about',
            name: 'About CableMover',
            description: siteConfig.description,
            type: 'AboutPage',
            breadcrumb: [
              { name: 'Home', path: '/' },
              { name: 'About', path: '/about' },
            ],
            keywords: keywordsFor('about'),
          }),
          breadcrumbSchema('/about', [
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
        ])}
      />

      <PageHero
        breadcrumbs={[{ label: 'About' }]}
        eyebrow={
          <>
            <Sparkles className="size-4" />
            About CableMover
          </>
        }
        title={
          <>
            Built for the moment you type in a{' '}
            <span className="text-gradient">new ZIP code.</span>
          </>
        }
        description="Moving is stressful enough. CableMover turns a pile of provider websites, promo prices, and fine print into one clear comparison — so you can pick a connection and get on with the move."
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              At a glance
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              Independent, reader-first comparisons
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white/[0.04] p-3 ring-1 ring-inset ring-white/10"
                >
                  <dd className="text-xl font-semibold text-white">
                    {stat.value}
                  </dd>
                  <dt className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-400">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
            <Link
              href="/providers"
              className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 hover:text-brand-200"
            >
              Browse the full catalog
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {['No paid rankings', 'Price-check flags', 'Plain-English fine print'].map(
            (item) => (
              <span
                key={item}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink-200"
              >
                {item}
              </span>
            ),
          )}
        </div>
      </PageHero>

      <section className="border-b border-ink-200/70 bg-white">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:py-20 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
              Why we exist
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
              Comparison should feel like a shortcut, not a second job.
            </h2>
            <p className="mt-4 text-base leading-7 text-ink-600">
              Most movers do not need every plan in America. They need the five
              or six options that actually reach their new address, with the
              monthly price spelled out honestly.
            </p>
            <p className="mt-4 text-base leading-7 text-ink-600">
              CableMover is built around that moment: one ZIP code, a short list
              of providers, and enough detail to choose without opening six more
              tabs.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/search" size="md">
                <MapPin className="size-4" />
                Check your area
              </ButtonLink>
              <ButtonLink href="/providers" variant="secondary" size="md">
                <Users className="size-4" />
                Meet the providers
              </ButtonLink>
            </div>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-2">
            {principles.map((principle, index) => {
              const Icon = principle.icon
              return (
                <Reveal key={principle.title} delay={index * 0.06}>
                  <div className="h-full rounded-3xl border border-ink-200/80 bg-sand-50 p-5">
                    <span className="grid size-11 place-items-center rounded-2xl bg-white text-brand-700 ring-1 ring-inset ring-ink-200">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-ink-950">
                      {principle.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-ink-600">
                      {principle.body}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section
        id="methodology"
        className="scroll-mt-24 bg-sand-50 bg-dots"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="Methodology"
            title="How we build a comparison."
            description="A repeatable process, not a vibe. Every plan goes through the same four checks before it reaches a results page."
            align="center"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {methodology.map((item, index) => {
              const Icon = item.icon
              return (
                <Reveal key={item.step} delay={index * 0.07}>
                  <div className="relative h-full overflow-hidden rounded-3xl border border-ink-200/80 bg-white p-6 shadow-sm">
                    <span className="absolute right-5 top-4 text-4xl font-bold tracking-tight text-ink-100">
                      {item.step}
                    </span>
                    <span className="relative grid size-11 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="relative mt-4 text-lg font-semibold text-ink-950">
                      {item.title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-ink-600">
                      {item.body}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>

          <div className="mt-8 rounded-3xl border border-ink-200/80 bg-white p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-ink-950">
                  What we do not do
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-600">
                  Knowing the limits of a comparison is as important as knowing
                  its inputs.
                </p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {[
                  'We do not sell a top ranking.',
                  'We do not hide a fee to make a plan look cheaper.',
                  'We do not list a provider where it cannot serve you.',
                  'We do not guarantee an offer until the provider confirms it.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink-700">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                      <BadgeCheck className="size-3.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section
        id="affiliate-disclosure"
        className="scroll-mt-24 border-y border-ink-200/70 bg-white"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
            <div>
              <SectionHeading
                eyebrow="Affiliate disclosure"
                title="How CableMover makes money."
                description="CableMover is free to use. When you choose a provider through one of our links, we may earn a commission from that provider."
              />
              <div className="mt-6 space-y-4 text-sm leading-6 text-ink-600">
                <p>
                  This is the same model used by most independent comparison
                  sites. It keeps the lights on without a paywall or an account
                  requirement.
                </p>
                <p>
                  The commission comes from the provider, not from you. The
                  price you see on the provider&apos;s site is the price you
                  would get if you arrived there directly.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
                The firewall
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                Money never moves a ranking.
              </h3>
              <ul className="mt-5 space-y-4">
                {[
                  {
                    title: 'Rankings use plan data',
                    body: 'Price, speed, coverage, and flexibility decide order. Commercial terms do not.',
                  },
                  {
                    title: 'Every option is labeled',
                    body: 'If a link can earn us a commission, we treat it the same as any other outbound link and disclose it.',
                  },
                  {
                    title: 'You can always go direct',
                    body: 'Nothing stops you from visiting a provider directly. We would rather earn your trust than a single click.',
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-300">
                      <BadgeCheck className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-sm leading-6 text-ink-300">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link
                href="/about#methodology"
                className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 hover:text-brand-200"
              >
                Read the full methodology
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sand-50">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="What we cover"
            title="Four services, one move."
            description="Internet is usually the anchor. TV, home phone, and home security are where bundles get complicated — so we cover them together."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryCards.map(({ category, providerCount, startingPrice }) => (
              <CategoryCard
                key={category}
                category={category}
                providerCount={providerCount}
                startingPrice={startingPrice}
              />
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-ink-200/80 bg-white p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <h3 className="text-lg font-semibold text-ink-950">
                  Spotted something out of date?
                </h3>
                <p className="mt-1 text-sm leading-6 text-ink-600">
                  Providers change prices and speeds without warning. If a detail
                  looks wrong, tell us and we will re-check it.
                </p>
              </div>
              <a
                href={`mailto:${siteConfig.email}?subject=CableMover%20data%20correction`}
                className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
              >
                Email the team
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <CtaBand
          eyebrow="Ready when you are"
          title="Compare what is actually available at your address."
          description="One ZIP code is all it takes to see local providers, starting prices, and the details that change your monthly bill."
        />
      </section>
    </>
  )
}
