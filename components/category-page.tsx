import {
  ArrowRight,
  Check,
  Phone,
  ShieldCheck,
  Tv,
  Wifi,
} from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/badge'
import { CategoryCard } from '@/components/category-card'
import { CtaBand } from '@/components/cta-band'
import { Disclaimer } from '@/components/disclaimer'
import { FaqAccordion } from '@/components/faq-accordion'
import { PageHero } from '@/components/page-hero'
import { PlanCard } from '@/components/plan-card'
import { ProviderCard } from '@/components/provider-card'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { categoryKeywords } from '@/config/keywords'
import {
  categoryContent,
  categoryLabels,
  categoryOrder,
} from '@/config/site'
import { getProviders } from '@/lib/data'
import {
  plansInCategory,
  providersInCategory,
  startingPrice,
  toProviderSummary,
} from '@/lib/catalog'
import {
  breadcrumbSchema,
  faqSchema,
  itemListSchema,
  schemaGraph,
  serviceSchema,
  webPageSchema,
} from '@/lib/seo/schema'
import { formatPricePerMonth } from '@/lib/utilities/format'
import type { ServiceCategory } from '@/lib/types'

const icons: Record<ServiceCategory, typeof Wifi> = {
  INTERNET: Wifi,
  TV: Tv,
  HOME_PHONE: Phone,
  HOME_SECURITY: ShieldCheck,
}

const heroCopy: Record<ServiceCategory, { title: string; description: string }> = {
  INTERNET: {
    title: 'Internet that actually fits your household.',
    description:
      'Compare fiber, cable, 5G, and satellite plans by ZIP code. See speeds, data allowances, equipment fees, and the price after the promo — before you commit.',
  },
  TV: {
    title: 'A TV lineup built around what you watch.',
    description:
      'Compare live TV packages, local channels, sports coverage, DVR storage, and streaming features from providers in your area.',
  },
  HOME_PHONE: {
    title: 'A home phone plan without the surprise bill.',
    description:
      'Compare unlimited calling, international add-ons, equipment requirements, and bundle discounts for home phone service.',
  },
  HOME_SECURITY: {
    title: 'Protect your home without overpaying for extras.',
    description:
      'Compare professional monitoring, self-monitoring, cameras, sensors, and smart-home integration from home security providers.',
  },
}

export async function CategoryPage({ category }: { category: ServiceCategory }) {
  const providers = await getProviders()
  const content = categoryContent[category]
  const Icon = icons[category]
  const copy = heroCopy[category]

  const inCategory = providersInCategory(providers, category)
  const summaries = inCategory.map(toProviderSummary)
  const plans = plansInCategory(providers, category).slice(0, 6)
  const prices = inCategory
    .map((provider) => startingPrice(provider, category))
    .filter((value): value is number => value !== null)
  const cheapest = prices.length > 0 ? Math.min(...prices) : null

  const providerCountLabel =
    inCategory.length > 0
      ? `${inCategory.length} provider${inCategory.length === 1 ? '' : 's'} in our dataset offer ${categoryLabels[category].toLowerCase()} service`
      : `Providers in our dataset offer ${categoryLabels[category].toLowerCase()} service`
  const priceAnswer =
    cheapest !== null
      ? `Advertised prices in our dataset start at ${formatPricePerMonth(cheapest)}. The final bill can include equipment, installation, taxes, and fees, and promotional prices may increase after the term. Compare the total monthly cost, not just the headline price.`
      : `Pricing varies by plan and location. The final bill can include equipment, installation, taxes, and fees, and promotional prices may increase after the term. Enter your ZIP to see available offers, then compare the total monthly cost with the provider.`

  const faqs = [
    {
      question: `Which ${categoryLabels[category].toLowerCase()} providers are available near me?`,
      answer: `Availability depends on your address. ${providerCountLabel}, and the list changes by ZIP code. Enter your ZIP to narrow it down, then confirm with the provider.`,
    },
    {
      question: `How much does ${categoryLabels[category].toLowerCase()} cost per month?`,
      answer: priceAnswer,
    },
    ...(category === 'INTERNET'
      ? [
          {
            question: 'Should I bundle internet with TV or phone?',
            answer:
              'Bundling can lower the total, but only when you need both services and the bundle price lasts. Compare the bundle against buying each service separately, and check the price after any promotional period.',
          },
        ]
      : [
          {
            question: `Should I bundle ${categoryLabels[category].toLowerCase()} with internet?`,
            answer:
              'Bundling can lower the total, but only when you need both services and the bundle price lasts. Compare the bundle against buying each service separately, and check the price after any promotional period.',
          },
        ]),
  ]

  const path = `/${content.slug}`
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: categoryLabels[category], path },
  ]

  const categorySchema = schemaGraph([
    webPageSchema({
      path,
      name: `${categoryLabels[category]} providers by ZIP code`,
      description: copy.description,
      type: 'CollectionPage',
      breadcrumb: breadcrumbs,
      keywords: categoryKeywords(content.slug),
      speakable: ['h1', '#category-answer'],
    }),
    breadcrumbSchema(path, breadcrumbs),
    serviceSchema({
      path,
      category,
      name: `${categoryLabels[category]} plans and providers`,
      description: content.description,
      lowPrice: cheapest,
      offerCount: inCategory.length,
    }),
    itemListSchema({
      path,
      name: `${categoryLabels[category]} providers`,
      description: content.description,
      items: summaries.slice(0, 12).map((provider) => ({
        name: provider.name,
        path: `/providers/${provider.slug}`,
        description: provider.shortDescription,
      })),
    }),
    faqSchema(path, faqs),
  ])

  return (
    <>
      <StructuredData data={categorySchema} />
      <PageHero
        breadcrumbs={[{ label: categoryLabels[category] }]}
        eyebrow={
          <>
            <Icon className="size-4" />
            {content.eyebrow}
          </>
        }
        title={copy.title}
        description={copy.description}
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Start here
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              Check {categoryLabels[category].toLowerCase()} at your address
            </p>
            <div className="mt-4">
              <ZipSearchForm variant="panel" />
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Providers
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {inCategory.length}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Plans from
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {formatPricePerMonth(cheapest)}
                </dd>
              </div>
            </dl>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {content.highlights.map((highlight) => (
            <span
              key={highlight}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink-200"
            >
              <Check className="size-3.5 text-brand-300" />
              {highlight}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-center gap-2">
          {categoryOrder.map((item) => (
            <Link
              key={item}
              href={`/${categoryContent[item].slug}`}
              className={
                item === category
                  ? 'rounded-full bg-ink-950 px-4 py-2 text-xs font-semibold text-white'
                  : 'rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-600 ring-1 ring-inset ring-ink-200 transition-colors hover:bg-sand-100'
              }
            >
              {categoryLabels[item]}
            </Link>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="The short list"
              title={`${categoryLabels[category]} providers in our catalog`}
              description={content.description}
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {summaries.slice(0, 6).map((provider) => (
                <ProviderCard
                  key={provider.slug}
                  provider={provider}
                  category={category}
                />
              ))}
            </div>
            {summaries.length > 6 ? (
              <div className="mt-6">
                <ButtonLink href="/providers" variant="secondary" size="md">
                  See all {summaries.length} providers
                  <ArrowRight className="size-4" />
                </ButtonLink>
              </div>
            ) : null}
          </div>

          <div className="rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight text-ink-950">
                What to compare
              </h2>
              <Badge tone="brand">Buyer&apos;s guide</Badge>
            </div>
            <div className="mt-4 space-y-4">
              {content.compareTips.map((tip) => (
                <div
                  key={tip.title}
                  className="rounded-2xl bg-sand-50 p-4 ring-1 ring-inset ring-ink-100"
                >
                  <p className="text-sm font-semibold text-ink-950">
                    {tip.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-600">
                    {tip.body}
                  </p>
                </div>
              ))}
            </div>
            <p
              id="category-answer"
              className="mt-4 text-xs leading-5 text-ink-500"
            >
              {content.intro}
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-ink-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="Plan picks"
            title={`Popular ${categoryLabels[category].toLowerCase()} plans`}
            description="A starting point based on price and included features. Availability and final pricing vary by address."
            action={{ label: `All ${categoryLabels[category].toLowerCase()} plans`, href: '/providers' }}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((item, index) => (
              <PlanCard key={item.plan._id} item={item} featured={index === 0} />
            ))}
          </div>
          {plans.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-sand-100 p-6 text-sm text-ink-600">
              We do not have plan-level pricing for {categoryLabels[category].toLowerCase()} yet.
              Browse providers to see current offers.
            </p>
          ) : null}
          <Disclaimer className="mt-8" />
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Good questions"
              title={`${categoryLabels[category]} questions, answered.`}
              description={`The details that matter before you choose a ${categoryLabels[category].toLowerCase()} provider.`}
            />
            <div className="mt-6 grid gap-3">
              {categoryOrder
                .filter((item) => item !== category)
                .map((item) => (
                  <CategoryCard
                    key={item}
                    category={item}
                    startingPrice={
                      providers
                        .map((provider) => startingPrice(provider, item))
                        .filter((value): value is number => value !== null)
                        .sort((a, b) => a - b)[0] ?? null
                    }
                    providerCount={
                      providers.filter((provider) =>
                        provider.categories.includes(item),
                      ).length
                    }
                  />
                ))}
            </div>
          </div>
          <div>
            <FaqAccordion items={faqs} />
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/providers" variant="dark" size="md">
                Compare all providers
                <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/search" variant="secondary" size="md">
                Search by ZIP
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <CtaBand
          eyebrow="One ZIP away"
          title={`Find the best ${categoryLabels[category].toLowerCase()} deal at your address.`}
        />
      </section>
    </>
  )
}
