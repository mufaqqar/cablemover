import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TrendingDown,
  Zap,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArticleCard } from '@/components/article-card'
import { CategoryCard } from '@/components/category-card'
import { CtaBand } from '@/components/cta-band'
import { FaqAccordion } from '@/components/faq-accordion'
import { HeroVisual } from '@/components/hero-visual'
import { PhoneIcon, SparklesIcon, WifiIcon } from '@/components/icons'
import { PlanExplorer, type PlanTab } from '@/components/plan-explorer'
import { ProviderCard } from '@/components/provider-card'
import { ProviderMarquee } from '@/components/provider-marquee'
import { Reveal } from '@/components/reveal'
import { SavingsCalculator, type CalcPlan } from '@/components/savings-calculator'
import { SectionHeading } from '@/components/section-heading'
import { StatCounter } from '@/components/stat-counter'
import { StructuredData } from '@/components/structured-data'
import { Testimonials } from '@/components/testimonials'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { homeFaqs } from '@/config/faqs'
import { keywordsFor } from '@/config/keywords'
import { categoryContent, categoryOrder } from '@/config/site'
import { getArticles, toArticleSummary } from '@/lib/articles'
import { getProviders, getStates } from '@/lib/data'
import {
  featuredProviders,
  formatTechnology,
  maxDownloadSpeed,
  planMonthlyPrice,
  planSpecs,
  plansInCategory,
  startingPrice,
  toProviderSummary,
} from '@/lib/catalog'
import {
  faqSchema,
  howToSchema,
  itemListSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { formatCount, formatSpeed } from '@/lib/utilities/format'

export const metadata: Metadata = {
  title: {
    absolute:
      'CableMover — Compare Internet, TV & Home Services by ZIP Code',
  },
  description:
    'Compare internet, TV, home phone, and home security providers by ZIP code. See advertised prices, speeds, fees, and the price after the promo before you choose.',
  alternates: { canonical: '/' },
  keywords: keywordsFor('home'),
}

function lowestPrice(
  providers: Awaited<ReturnType<typeof getProviders>>,
  category?: Parameters<typeof startingPrice>[1],
) {
  const prices = providers
    .map((provider) => startingPrice(provider, category))
    .filter((value): value is number => value !== null)
  return prices.length > 0 ? Math.min(...prices) : null
}

export default async function HomePage() {
  const [providers, states, articles] = await Promise.all([
    getProviders(),
    getStates(),
    getArticles(),
  ])
  const latestGuides = articles.slice(0, 3).map(toArticleSummary)

  const summaries = providers.map(toProviderSummary)
  const featured = featuredProviders(providers, 6).map(toProviderSummary)

  const zipCount = states.reduce(
    (total, state) =>
      total +
      state.cities.reduce((cityTotal, city) => cityTotal + city.zipCodes.length, 0),
    0,
  )
  const cityCount = states.reduce((total, state) => total + state.cities.length, 0)

  const fastestSpeed = providers
    .map(maxDownloadSpeed)
    .filter((value): value is number => value !== null)
  const maxSpeedLabel = formatSpeed(
    fastestSpeed.length > 0 ? Math.max(...fastestSpeed) : null,
  )

  const cheapestInternet = lowestPrice(providers, 'INTERNET')
  const cheapestOverall = lowestPrice(providers)

  const heroProviders = featured.slice(0, 4).map((provider) => ({
    name: provider.name,
    price: provider.startingPrice,
    highlight:
      provider.technologies.length > 0
        ? provider.technologies.slice(0, 2).map(formatTechnology).join(' + ')
        : 'Home internet',
  }))

  const popularCities = states
    .flatMap((state) =>
      state.cities.map((city) => ({
        ...city,
        stateCode: state.code,
        stateName: state.name,
      })),
    )
    .filter((city) => city.zipCodes[0])
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
    .slice(0, 4)

  const tabs: PlanTab[] = categoryOrder.map((category) => ({
    key: category,
    label: categoryContent[category].label,
    slug: categoryContent[category].slug,
    blurb: categoryContent[category].eyebrow,
    plans: plansInCategory(providers, category)
      .slice(0, 3)
      .map(({ plan, provider }) => {
        const price = planMonthlyPrice(plan)
        const afterPromo = plan.priceAfterPromo ?? null
        return {
          id: plan._id,
          name: plan.name,
          provider: provider.name,
          providerSlug: provider.slug,
          price,
          promoPrice:
            afterPromo !== null && price !== null && afterPromo > price
              ? afterPromo
              : null,
          specs: planSpecs(plan).slice(0, 3),
        }
      }),
  }))

  const calculatorPlans: CalcPlan[] = plansInCategory(providers, 'INTERNET')
    .slice(0, 40)
    .map(({ plan, provider }) => ({
      id: plan._id,
      name: plan.name,
      provider: provider.name,
      providerSlug: provider.slug,
      price: planMonthlyPrice(plan) ?? 0,
      speedMbps: plan.downloadSpeedMbps ?? null,
    }))
    .filter((plan) => plan.price > 0)

  const coverageStates = [...new Set(providers.flatMap((provider) => provider.coverageStates))]
    .sort()
    .slice(0, 24)

  const howItWorks = [
    {
      icon: Search,
      step: '01',
      title: 'Enter your ZIP',
      body: 'We map your address to the providers and technologies that serve your area.',
    },
    {
      icon: SlidersHorizontal,
      step: '02',
      title: 'Compare the real options',
      body: 'Filter by speed, price, contract, and the services you need. See the cost after the promo.',
    },
    {
      icon: BadgeCheck,
      step: '03',
      title: 'Choose with confidence',
      body: 'Go straight to the provider when you are ready. We never add a fee to your order.',
    },
  ]

  const homeSchema = schemaGraph([
    webPageSchema({
      path: '/',
      name: 'Compare internet, TV, home phone & home security by ZIP code',
      description:
        'CableMover helps US households compare internet, TV, home phone, and home security providers by ZIP code, including advertised prices and the price after the promo.',
      keywords: keywordsFor('home'),
      speakable: ['h1', '#quick-answer'],
    }),
    faqSchema('/', homeFaqs),
    itemListSchema({
      path: '/',
      name: 'Top internet, TV, and home service providers',
      description:
        'A starting list of providers ranked by service breadth, coverage, and plan variety.',
      items: featured.map((provider) => ({
        name: provider.name,
        path: `/providers/${provider.slug}`,
        description: provider.shortDescription,
      })),
    }),
    howToSchema({
      path: '/',
      name: 'How to compare internet and home services by ZIP code',
      description:
        'Find the providers that serve your new address, compare the real monthly cost, and choose a plan in three steps.',
      steps: howItWorks.map((item) => ({
        name: item.title,
        text: item.body,
      })),
    }),
  ])

  return (
    <>
      <StructuredData data={homeSchema} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink-950 pb-16 pt-10 text-white sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-16">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div className="absolute inset-0 bg-aurora" aria-hidden="true" />
        <div
          className="absolute -left-24 top-24 size-80 animate-blob rounded-full bg-brand-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -right-24 bottom-0 size-96 animate-blob rounded-full bg-accent-400/15 blur-3xl [animation-delay:-7s]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-10">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-200 backdrop-blur">
                <SparklesIcon className="size-3.5 text-accent-300" />
                Built for movers, renters & switchers
              </p>

              <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-[4rem]">
                Every connection at your new address.{' '}
                <span className="text-gradient">Sorted.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-ink-300 sm:text-lg">
                Compare internet, TV, home phone, and home security by ZIP code.
                See the real monthly price — including the details most sites
                hide — before you sign up.
              </p>

              <div className="mt-8 max-w-xl">
                <ZipSearchForm variant="hero" />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-300">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="size-4 text-brand-300" />
                  Independent
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="size-4 text-brand-300" />
                  Pricing checked regularly
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-brand-300" />
                  No spam, no pressure
                </span>
              </div>

              {popularCities.length > 0 ? (
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-ink-400">
                    Popular moves:
                  </span>
                  {popularCities.map((city) => (
                    <Link
                      key={city.slug}
                      href={`/zip/${city.zipCodes[0].code}`}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink-200 transition-colors hover:border-brand-300/40 hover:bg-white/10 hover:text-white"
                    >
                      {city.name}, {city.stateCode}
                    </Link>
                  ))}
                </div>
              ) : null}

              <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                    Providers
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold text-white">
                    <StatCounter value={providers.length} suffix="+" />
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                    States
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold text-white">
                    <StatCounter value={states.length} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                    ZIPs tracked
                  </dt>
                  <dd className="mt-1 text-2xl font-semibold text-white">
                    <StatCounter value={zipCount} />
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:pl-6">
              <HeroVisual
                providers={heroProviders}
                bestPrice={cheapestInternet}
                maxSpeedLabel={maxSpeedLabel}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Provider marquee */}
      <section className="border-b border-ink-200/70 bg-sand-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-10">
            <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-ink-500 lg:max-w-44">
              Compare plans from {providers.length}+ providers
            </p>
            <div className="min-w-0 flex-1">
              <ProviderMarquee providers={summaries} />
            </div>
          </div>
        </div>
      </section>

      {/* Quick answer — written for featured snippets and answer engines */}
      <section className="border-b border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
                The short answer
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">
                Internet and home services, compared by ZIP code.
              </h2>
              <p
                id="quick-answer"
                className="mt-3 max-w-2xl text-base leading-7 text-ink-700"
              >
                CableMover is a free US comparison service for internet, TV, home
                phone, and home security. Enter a ZIP code to see the providers
                that report coverage in your area, advertised starting prices,
                speeds, equipment fees, contract terms, and the price after any
                promotional period.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-600">
                Every listing links back to the provider so you can confirm the
                final offer at your exact street address. CableMover may earn a
                commission from some links, but it never changes the price you
                pay or the order providers appear in.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              {[
                {
                  label: 'Coverage',
                  value: `${states.length} states`,
                  detail: `${formatCount(cityCount)} cities, ${formatCount(zipCount)} ZIPs`,
                },
                {
                  label: 'Providers',
                  value: `${providers.length} tracked`,
                  detail: 'Internet, TV, phone, security',
                },
                {
                  label: 'Price basis',
                  value: 'Advertised + after promo',
                  detail: 'Fees and contract terms noted',
                },
                {
                  label: 'Cost to use',
                  value: 'Free',
                  detail: 'No account required',
                },
              ].map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl border border-ink-200/80 bg-sand-50 p-4"
                >
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-950">
                    {fact.value}
                  </dd>
                  <dd className="mt-0.5 text-xs leading-5 text-ink-500">
                    {fact.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="Shop by service"
            title="Four services. One simpler move."
            description="Start with the connection you need most, or compare everything at once. Each category shows local providers, real plan details, and the price after the promo."
            action={{ label: 'Compare all providers', href: '/providers' }}
          />
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryOrder.map((category, index) => (
            <Reveal key={category} delay={index * 0.06} className="h-full">
              <CategoryCard
                category={category}
                startingPrice={lowestPrice(providers, category)}
                providerCount={
                  providers.filter((provider) =>
                    provider.categories.includes(category),
                  ).length
                }
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured providers */}
      <section className="border-y border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Top picks"
              title="Providers worth a closer look."
              description="Ranked by service breadth, coverage, and plan variety — not by who pays us the most. Every provider links to a full breakdown of plans, pros, and trade-offs."
              action={{ label: 'Browse all providers', href: '/providers' }}
            />
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((provider, index) => (
              <Reveal key={provider.slug} delay={index * 0.05} className="h-full">
                <ProviderCard provider={provider} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Plan explorer */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="Live picks"
            title="The plans people actually compare."
            description="Switch between services to see a short list of plans that balance price, speed, and included features."
            action={{ label: 'See all internet plans', href: '/internet' }}
          />
        </Reveal>
        <Reveal delay={0.08} className="mt-10">
          <PlanExplorer tabs={tabs} />
        </Reveal>
      </section>

      {/* Savings calculator */}
      <section className="border-y border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <Reveal className="mb-10 max-w-2xl">
            <SectionHeading
              eyebrow="Reality check"
              title="Are you paying too much for internet?"
              description="Most households only need one plan. Find the cheapest option that actually fits how you use the internet — then see what the switch is worth."
            />
          </Reveal>
          <Reveal delay={0.08}>
            <SavingsCalculator plans={calculatorPlans} />
          </Reveal>
        </div>
      </section>

      {/* Why CableMover */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="Why CableMover"
            title="Comparison without the fine-print surprises."
            description="We built the site we wished existed when we moved. Clear pricing, local availability, and a short list instead of a hundred tabs."
          />
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2" delay={0.04}>
            <div className="relative h-full overflow-hidden rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
              <div className="absolute inset-0 bg-grid opacity-50" aria-hidden="true" />
              <div
                className="absolute -right-16 -top-16 size-56 rounded-full bg-brand-500/20 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative grid gap-8 sm:grid-cols-2 sm:items-center">
                <div>
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-400/15 text-brand-300">
                    <CircleDollarSign className="size-5" />
                  </span>
                  <h3 className="mt-4 text-2xl font-semibold tracking-tight">
                    Real cost, not promo math.
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink-300">
                    Equipment, installation, and the price after the promo all
                    belong in the comparison. We put them next to each other so
                    the cheapest plan is actually the cheapest plan.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                    Example monthly bill
                  </p>
                  <dl className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-300">Advertised plan</dt>
                      <dd className="font-semibold text-white">$30.00</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-300">Equipment rental</dt>
                      <dd className="font-semibold text-white">$15.00</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-300">Taxes & fees</dt>
                      <dd className="font-semibold text-white">$8.40</dd>
                    </div>
                    <div className="flex justify-between gap-3 border-t border-white/10 pt-2.5">
                      <dt className="font-semibold text-white">Real monthly cost</dt>
                      <dd className="text-base font-semibold text-accent-300">
                        $53.40
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-300">
                    <TrendingDown className="size-3" />
                    You still save $86/mo
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="flex h-full flex-col rounded-3xl border border-ink-200/80 bg-white p-6 shadow-sm sm:p-8">
              <span className="grid size-11 place-items-center rounded-2xl bg-accent-100 text-accent-700">
                <ShieldCheck className="size-5" />
              </span>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink-950">
                No pressure. Ever.
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-ink-600">
                No pushy calls, no fake countdowns, and no account required. You
                compare on your schedule and choose when you are ready.
              </p>
              <Link
                href="/about"
                className="group mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700"
              >
                How we make money
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex h-full flex-col rounded-3xl border border-ink-200/80 bg-white p-6 shadow-sm sm:p-8">
              <span className="grid size-11 place-items-center rounded-2xl bg-sky-100 text-sky-700">
                <MapPin className="size-5" />
              </span>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink-950">
                Built for the move.
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-ink-600">
                Filter by ZIP, check install timing, and line up service before
                the truck arrives. Compare TV and home security in the same
                place.
              </p>
              <Link
                href="/locations"
                className="group mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700"
              >
                Browse locations
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-2" delay={0.12}>
            <div className="flex h-full flex-col rounded-3xl border border-ink-200/80 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                    <Zap className="size-5" />
                  </span>
                  <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink-950">
                    Local coverage, national view.
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-ink-600">
                    From fiber in the city to fixed wireless and satellite
                    outside it, we show what is actually available where you are
                    moving.
                  </p>
                </div>
                <p className="rounded-full bg-sand-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-600">
                  {states.length} states · {cityCount} cities · {zipCount} ZIPs
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-1.5">
                {coverageStates.map((code) => (
                  <span
                    key={code}
                    className="rounded-lg border border-ink-200 bg-sand-50 px-2.5 py-1 text-[11px] font-semibold text-ink-600"
                  >
                    {code}
                  </span>
                ))}
                <span className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                  +{Math.max(0, states.length - coverageStates.length)} more
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="How it works"
              title="From ZIP code to connected in three steps."
              description="No sales calls. No mystery pricing. Just a clear path from “where am I moving?” to “which provider should I call?”"
            />
          </Reveal>

          <div className="relative mt-12 grid gap-4 md:grid-cols-3">
            <div
              className="absolute left-[16%] right-[16%] top-10 hidden border-t-2 border-dashed border-ink-200 md:block"
              aria-hidden="true"
            />
            {howItWorks.map((item, index) => (
              <Reveal key={item.step} delay={index * 0.08} className="h-full">
                <div className="relative flex h-full flex-col rounded-3xl border border-ink-200/80 bg-sand-50 p-6 text-center shadow-sm sm:p-8">
                  <span className="relative z-10 mx-auto grid size-20 place-items-center rounded-full border-4 border-white bg-ink-950 text-brand-300 shadow-card">
                    <item.icon className="size-7" />
                  </span>
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
                    Step {item.step}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink-600">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/search" size="lg">
              Find my providers
              <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="/providers" variant="secondary" size="lg">
              Compare all providers
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="Happy movers"
            title="People who skipped the guesswork."
            description="Real scenarios from households comparing internet, TV, and home services during a move."
          />
        </Reveal>
        <Reveal delay={0.08} className="mt-10">
          <Testimonials />
        </Reveal>
      </section>

      {/* Latest guides */}
      <section className="border-t border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="CableMover guides"
              title="Read before you choose."
              description="Practical explainers for decoding bills, fixing slow Wi-Fi, and planning the services your new home needs."
              action={{ label: 'Browse all guides', href: '/blog' }}
            />
          </Reveal>
          <Reveal delay={0.08} className="mt-10">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {latestGuides.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <div className="lg:sticky lg:top-32">
                <SectionHeading
                  eyebrow="Good questions"
                  title="The things people ask before they switch."
                  description="Straight answers about coverage, pricing, contracts, and what happens when you move."
                />
                <div className="mt-6 rounded-3xl bg-sand-100 p-5 ring-1 ring-inset ring-ink-200/70">
                  <p className="text-sm font-semibold text-ink-950">
                    Still deciding?
                  </p>
                  <p className="mt-1 text-sm leading-6 text-ink-600">
                    Start with your ZIP and compare the short list. It takes
                    less time than a phone call.
                  </p>
                  <Link
                    href="/search"
                    className="group mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700"
                  >
                    Search my area
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <FaqAccordion items={homeFaqs} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <CtaBand
          eyebrow="Ready when you are"
          title="Your best connection is one ZIP away."
          description="Compare internet, TV, home phone, and home security from providers that actually serve your new address."
        >
          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-ink-300">
            <span className="inline-flex items-center gap-1.5">
              <WifiIcon className="size-4 text-brand-300" />
              Fiber, cable & 5G
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PhoneIcon className="size-4 text-brand-300" />
              Bundle-friendly
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-brand-300" />
              Independent
            </span>
          </div>
        </CtaBand>
        <p className="mt-4 text-center text-[11px] text-ink-500">
          Plans from {cheapestOverall === null ? 'multiple providers' : `$${cheapestOverall}/mo`} ·{' '}
          <Link href="/about#affiliate-disclosure" className="underline underline-offset-4">
            affiliate disclosure
          </Link>
        </p>
      </section>
    </>
  )
}
