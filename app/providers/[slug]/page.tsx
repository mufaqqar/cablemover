import { ArrowRight, Check, ExternalLink, MapPin, X } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Badge } from '@/components/badge'
import { Disclaimer } from '@/components/disclaimer'
import { FaqAccordion, type FaqItem } from '@/components/faq-accordion'
import { ExternalLinkIcon, GlobeIcon, SignalIcon } from '@/components/icons'
import { PageHero } from '@/components/page-hero'
import { PlanCard } from '@/components/plan-card'
import { ProviderCard } from '@/components/provider-card'
import { ProviderMark } from '@/components/provider-mark'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { providerKeywords } from '@/config/keywords'
import { categoryLabels, categoryOrder } from '@/config/site'
import { getProviderBySlug, getProviderSlugs, getProviders } from '@/lib/data'
import {
  formatTechnology,
  groupPlansByCategory,
  maxDownloadSpeed,
  providerOutboundLink,
  startingPrice,
  toProviderSummary,
} from '@/lib/catalog'
import { seoDescription, seoTitle } from '@/lib/seo/meta'
import {
  breadcrumbSchema,
  faqSchema,
  itemListSchema,
  pageUrl,
  providerSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { formatPricePerMonth, formatSpeed, STATE_NAMES } from '@/lib/utilities/format'

export async function generateStaticParams() {
  const slugs = await getProviderSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata(
  props: PageProps<'/providers/[slug]'>,
): Promise<Metadata> {
  const { slug } = await props.params
  const provider = await getProviderBySlug(slug)

  if (!provider) {
    return { title: 'Provider not found' }
  }

  const title = seoTitle(`${provider.name} plans & prices`)
  const categoryList = [
    ...new Set(provider.categories.map((c) => categoryLabels[c.toUpperCase()] ?? c)),
  ]
  const categories =
    categoryList.length > 2
      ? `${categoryList.slice(0, -1).join(', ')} & ${categoryList.at(-1)}`
      : categoryList.join(' and ')
  const price = startingPrice(provider)
  const highlights = [
    categories ? `${categories} plans` : null,
    price !== null ? `from $${price}/mo` : null,
    provider.coverageStates.length > 0
      ? `coverage in ${provider.coverageStates.length} states`
      : null,
  ]
    .filter(Boolean)
    .join(', ')
  const summary = provider.shortDescription?.trim()
  const base = summary
    ? `${provider.name}: ${summary.replace(/\.$/, '')}.`
    : `Compare ${provider.name} plans, prices, speeds, and availability.`
  const extra = highlights ? ` Compare ${highlights} on CableMover.` : ''
  const description = seoDescription(
    base.length + extra.length <= 160 ? `${base}${extra}` : base,
  )

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/providers/${provider.slug}` },
    keywords: providerKeywords(provider.name),
    openGraph: {
      title,
      description,
      url: `/providers/${provider.slug}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

function ProviderDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-48 animate-pulse rounded-3xl bg-ink-200/50" />
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-64 animate-pulse rounded-3xl bg-ink-100"
          />
        ))}
      </div>
    </div>
  )
}

async function ProviderDetail({
  params,
}: Pick<PageProps<'/providers/[slug]'>, 'params'>) {
  const { slug } = await params
  const provider = await getProviderBySlug(slug)

  if (!provider) notFound()

  const allProviders = await getProviders()
  const related = allProviders
    .filter(
      (item) =>
        item.slug !== provider.slug &&
        item.categories.some((category) => provider.categories.includes(category)),
    )
    .slice(0, 3)
    .map(toProviderSummary)

  const groupedPlans = groupPlansByCategory(provider.plans)
  const outbound = providerOutboundLink(provider)
  const price = startingPrice(provider)
  const topSpeed = maxDownloadSpeed(provider)

  const faqs: FaqItem[] =
    provider.faqs.length > 0
      ? provider.faqs.map((faq) => ({
          question: faq.question,
          answer: faq.answer,
        }))
      : [
          {
            question: `Is ${provider.name} available at my address?`,
            answer: `${provider.name} lists coverage in ${provider.coverageStates.length} states, but availability is confirmed by address. Enter your ZIP code to see whether ${provider.name} serves your area, then use the provider's official availability checker for the final answer.`,
          },
          {
            question: `How much does ${provider.name} cost per month?`,
            answer: `Plans in our dataset start at ${formatPricePerMonth(price)}. That figure is an advertised starting price and may not include equipment, installation, taxes, or fees. Check the plan details and confirm the full monthly cost with ${provider.name}.`,
          },
          {
            question: `Does ${provider.name} require a contract?`,
            answer: `Contract terms vary by plan. Some ${provider.name} plans are month-to-month while others use a promotional term. We list contract requirements and early termination fees when the data is available, and we recommend confirming the terms before signing up.`,
          },
        ]

  const path = `/providers/${provider.slug}`
  const breadcrumb = [
    { name: 'Home', path: '/' },
    { name: 'Providers', path: '/providers' },
    { name: provider.name, path },
  ]
  const pageDescription =
    provider.shortDescription ??
    `Compare ${provider.name} internet, TV, home phone, and home security plans, prices, speeds, and availability.`

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path,
            name: `${provider.name} plans, prices & coverage`,
            description: pageDescription,
            type: 'WebPage',
            about: { '@id': `${pageUrl(path)}#organization` },
            breadcrumb,
            keywords: providerKeywords(provider.name),
            speakable: ['[data-speakable]'],
          }),
          breadcrumbSchema(path, breadcrumb),
          providerSchema(provider),
          faqSchema(path, faqs),
          itemListSchema({
            path,
            name: `${provider.name} plans`,
            description: `Plans and advertised prices from ${provider.name}.`,
            items: provider.plans.map((plan) => ({
              name: plan.name,
              path,
              description: plan.description ?? undefined,
            })),
          }),
        ])}
      />

      <PageHero
        breadcrumbs={[{ label: 'Providers', href: '/providers' }, { label: provider.name }]}
        eyebrow={
          <>
            <GlobeIcon className="size-4" />
            Provider profile
          </>
        }
        title={provider.name}
        description={provider.description ?? provider.shortDescription ?? undefined}
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <div className="flex items-center gap-3">
              <ProviderMark name={provider.name} size="lg" />
              <div>
                <p className="text-sm font-semibold text-white">
                  {provider.name} at a glance
                </p>
                <p className="text-xs text-ink-300">
                  {provider.plans.length} plans · {provider.coverageStates.length}{' '}
                  states
                </p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-white/5 p-3">
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Plans from
                </dt>
                <dd className="mt-1 text-lg font-semibold text-white">
                  {formatPricePerMonth(price)}
                </dd>
              </div>
              <div className="rounded-2xl bg-white/5 p-3">
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Top speed
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1 text-lg font-semibold text-white">
                  <SignalIcon className="size-4 text-brand-300" />
                  {formatSpeed(topSpeed)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {provider.internetTechnologies.map((technology) => (
                <span
                  key={technology}
                  className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-ink-200"
                >
                  {formatTechnology(technology)}
                </span>
              ))}
            </div>
            {outbound ? (
              <a
                href={outbound.href}
                target="_blank"
                rel={outbound.rel}
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-ink-950 transition-colors hover:bg-sand-100"
              >
                {outbound.label}
                <ExternalLinkIcon className="size-4" />
              </a>
            ) : null}
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          {categoryOrder
            .filter((category) => provider.categories.includes(category))
            .map((category) => (
              <Badge key={category} tone="dark" className="bg-white/10 text-white">
                {categoryLabels[category]}
              </Badge>
            ))}
          <ButtonLink href="#plans" variant="accent" size="sm">
            Jump to plans
          </ButtonLink>
        </div>
      </PageHero>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2
                  id="plans"
                  className="text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl"
                >
                  {provider.name} plans
                </h2>
                <p className="mt-1 text-sm text-ink-500" data-speakable>
                  Compare advertised prices, speeds, and contract terms.
                </p>
              </div>
              <Badge tone="outline">{provider.plans.length} plans</Badge>
            </div>

            <div className="mt-6 space-y-10">
              {[...groupedPlans.entries()].map(([category, plans]) => (
                <div key={category}>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-ink-950">
                      {categoryLabels[category]}
                    </h3>
                    <span className="h-px flex-1 bg-ink-200" />
                    <span className="text-xs font-medium text-ink-500">
                      {plans.length} plan{plans.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {plans.map((plan, index) => (
                      <PlanCard
                        key={plan._id}
                        item={{ plan, provider }}
                        featured={index === 0}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {provider.plans.length === 0 ? (
                <p className="rounded-2xl bg-sand-100 p-6 text-sm text-ink-600">
                  Plans for {provider.name} have not been added yet. Use the
                  availability link to see current offers directly.
                </p>
              ) : null}
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-ink-950">
                  What works well
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {provider.pros.map((pro) => (
                    <li
                      key={pro}
                      className="flex items-start gap-2 text-sm leading-6 text-ink-700"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      {pro}
                    </li>
                  ))}
                  {provider.pros.length === 0 ? (
                    <li className="text-sm text-ink-600">
                      No standout advantages have been added yet.
                    </li>
                  ) : null}
                </ul>
              </div>
              <div className="rounded-3xl border border-rose-200 bg-rose-50/60 p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-ink-950">
                  What to watch
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {provider.cons.map((con) => (
                    <li
                      key={con}
                      className="flex items-start gap-2 text-sm leading-6 text-ink-700"
                    >
                      <X className="mt-0.5 size-4 shrink-0 text-rose-500" />
                      {con}
                    </li>
                  ))}
                  {provider.cons.length === 0 ? (
                    <li className="text-sm text-ink-600">
                      No common drawbacks have been added yet.
                    </li>
                  ) : null}
                </ul>
              </div>
            </div>

            {provider.features.length > 0 ? (
              <div className="mt-8 rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
                <h3 className="text-lg font-semibold text-ink-950">
                  Features & extras
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {provider.features.map((feature) => (
                    <span
                      key={feature}
                      className="rounded-full bg-sand-100 px-3 py-1.5 text-xs font-medium text-ink-700"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-8 rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2">
                <MapPin className="size-5 text-brand-600" />
                <h3 className="text-lg font-semibold text-ink-950">
                  Coverage
                </h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-ink-600">
                {provider.name} lists service in {provider.coverageStates.length}{' '}
                states. Availability can vary by neighborhood, so confirm with a
                ZIP code and the provider&apos;s address checker.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {provider.coverageStates.map((code) => (
                  <span
                    key={code}
                    title={STATE_NAMES[code] ?? code}
                    className="rounded-lg border border-ink-200 bg-sand-50 px-2.5 py-1 text-[11px] font-semibold text-ink-600"
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-semibold text-ink-950">
                {provider.name} questions
              </h3>
              <FaqAccordion items={faqs} className="mt-4" />
            </div>

            {related.length > 0 ? (
              <div className="mt-12">
                <h3 className="text-lg font-semibold text-ink-950">
                  Compare similar providers
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {related.map((item) => (
                    <ProviderCard key={item.slug} provider={item} />
                  ))}
                </div>
              </div>
            ) : null}

            <Disclaimer className="mt-8" />
          </div>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-3xl bg-ink-950 p-5 text-white sm:p-6">
              <p className="text-sm font-semibold">Check your address</p>
              <p className="mt-1 text-xs leading-5 text-ink-300">
                See if {provider.name} and other providers serve your ZIP.
              </p>
              <div className="mt-4">
                <ZipSearchForm variant="panel" />
              </div>
            </div>

            <div className="rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-400">
                Quick facts
              </p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-500">Plans</dt>
                  <dd className="font-semibold text-ink-950">
                    {provider.plans.length}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-500">Starting price</dt>
                  <dd className="font-semibold text-ink-950">
                    {formatPricePerMonth(price)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-500">Top download</dt>
                  <dd className="font-semibold text-ink-950">
                    {formatSpeed(topSpeed)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-500">States covered</dt>
                  <dd className="font-semibold text-ink-950">
                    {provider.coverageStates.length}
                  </dd>
                </div>
              </dl>
              {outbound ? (
                <a
                  href={outbound.href}
                  target="_blank"
                  rel={outbound.rel}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-700 text-xs font-bold text-white transition-colors hover:bg-brand-800"
                >
                  {outbound.label}
                  <ExternalLink className="size-3.5" />
                </a>
              ) : null}
            </div>

            <div className="rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-400">
                Explore
              </p>
              <div className="mt-3 grid gap-1.5">
                {categoryOrder
                  .filter((category) => provider.categories.includes(category))
                  .map((category) => (
                    <Link
                      key={category}
                      href={`/${categoryLabels[category].toLowerCase().replace(/\s+/g, '-')}`}
                      className="group inline-flex items-center justify-between gap-2 rounded-xl px-2 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-sand-100 hover:text-ink-950"
                    >
                      Compare {categoryLabels[category].toLowerCase()}
                      <ArrowRight className="size-3.5 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
                    </Link>
                  ))}
                <Link
                  href="/providers"
                  className="group inline-flex items-center justify-between gap-2 rounded-xl px-2 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-sand-100 hover:text-ink-950"
                >
                  All providers
                  <ArrowRight className="size-3.5 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

export default function ProviderPage(props: PageProps<'/providers/[slug]'>) {
  return (
    <Suspense fallback={<ProviderDetailSkeleton />}>
      <ProviderDetail params={props.params} />
    </Suspense>
  )
}
