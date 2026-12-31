import { ArrowRight, Building2, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Badge } from '@/components/badge'
import { CtaBand } from '@/components/cta-band'
import { PageHero } from '@/components/page-hero'
import { PlanCard } from '@/components/plan-card'
import { ProviderCard } from '@/components/provider-card'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { locationKeywords } from '@/config/keywords'
import { getProviders, getStateBySlug, getStates } from '@/lib/data'
import {
  plansInCategory,
  providersForState,
  toProviderSummary,
} from '@/lib/catalog'
import {
  defaultSocialImage,
  seoDescription,
  seoTitle,
  socialImages,
} from '@/lib/seo/meta'
import {
  breadcrumbSchema,
  itemListSchema,
  pageUrl,
  placeSchema,
  schemaGraph,
  webPageSchema,
  type BreadcrumbItem,
} from '@/lib/seo/schema'
import { formatCount, formatPricePerMonth, usStateName } from '@/lib/utilities/format'

export async function generateStaticParams() {
  const states = await getStates()
  return states.map((state) => ({ state: state.slug }))
}

export async function generateMetadata(
  props: PageProps<'/locations/[state]'>,
): Promise<Metadata> {
  const { state: slug } = await props.params
  const state = await getStateBySlug(slug)

  if (!state) return { title: 'Location not found' }

  const title = seoTitle(`Internet & TV providers in ${state.name}`)
  const description = seoDescription(
    `Compare internet, TV, home phone, and home security providers available in ${state.name}. Browse ${state.cities.length} cities and local ZIP codes.`,
  )

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/locations/${state.slug}` },
    keywords: locationKeywords(state.name, [
      `internet providers in ${state.name}`,
      `TV providers in ${state.name}`,
      `best internet in ${state.name}`,
    ]),
    openGraph: {
      title,
      description,
      url: `/locations/${state.slug}`,
      images: socialImages(),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    
      images: [defaultSocialImage],
    },
  }
}

function StateSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-12 w-1/2 animate-pulse rounded-full bg-ink-200/60" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-60 animate-pulse rounded-3xl bg-ink-100" />
        ))}
      </div>
    </div>
  )
}

async function StateDetail({
  params,
}: Pick<PageProps<'/locations/[state]'>, 'params'>) {
  const { state: slug } = await params
  const [state, providers] = await Promise.all([getStateBySlug(slug), getProviders()])

  if (!state) notFound()

  const localProviders = providersForState(providers, state.code)
  const summaries = localProviders.map(toProviderSummary)
  const zipCount = state.cities.reduce(
    (total, city) => total + city.zipCodes.length,
    0,
  )
  const internetPlans = plansInCategory(
    providers.filter((provider) => provider.coverageStates.includes(state.code)),
    'INTERNET',
  ).slice(0, 3)

  const cheapestProviderPrice = summaries
    .map((provider) => provider.startingPrice)
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b)[0]

  const path = `/locations/${state.slug}`
  const breadcrumb: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: 'Locations', path: '/locations' },
    { name: state.name, path },
  ]

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path,
            name: `Internet, TV & home services in ${state.name}`,
            description: `Compare internet, TV, home phone, and home security providers available in ${state.name}. Browse ${state.cities.length} cities and local ZIP codes.`,
            type: 'CollectionPage',
            about: { '@id': `${pageUrl(path)}#place` },
            breadcrumb,
            keywords: locationKeywords(state.name),
            speakable: ['[data-speakable]'],
          }),
          breadcrumbSchema(path, breadcrumb),
          placeSchema({
            path,
            name: state.name,
            type: 'AdministrativeArea',
            region: state.code,
          }),
          itemListSchema({
            path,
            name: `Internet, TV, phone, and home security providers in ${state.name}`,
            description: `Providers in the CableMover catalog that report coverage in ${state.name}.`,
            items: summaries.map((provider) => ({
              name: provider.name,
              path: `/providers/${provider.slug}`,
              description: provider.shortDescription,
            })),
          }),
          itemListSchema({
            path,
            id: 'cities',
            name: `Cities and ZIP codes in ${state.name}`,
            items: state.cities.map((city) => ({
              name: city.name,
              path: `/zip/${city.zipCodes[0]?.code ?? ''}`,
              description: city.county ? `${city.county} County` : undefined,
            })),
          }),
        ])}
      />
      <PageHero
        breadcrumbs={[
          { label: 'Locations', href: '/locations' },
          { label: state.name },
        ]}
        eyebrow={
          <>
            <MapPin className="size-4" />
            {usStateName(state.code)}
          </>
        }
        title={
          <>
            {state.name} connections,{' '}
            <span className="text-gradient">compared.</span>
          </>
        }
        description={`Find internet, TV, home phone, and home security providers serving ${state.name}. Browse local cities and ZIP codes, then compare plans before you connect.`}
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Check your address
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              See what reaches your street
            </p>
            <div className="mt-4">
              <ZipSearchForm variant="panel" />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Providers
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {localProviders.length}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Cities
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {state.cities.length}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  ZIPs
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {zipCount}
                </dd>
              </div>
            </dl>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="dark" className="bg-white/10 text-white">
            Plans from {formatPricePerMonth(cheapestProviderPrice)}
          </Badge>
          <Badge tone="dark" className="bg-white/10 text-white">
            {formatCount(state.cities.length)} cities
          </Badge>
          <Badge tone="dark" className="bg-white/10 text-white">
            {formatCount(zipCount)} ZIP codes
          </Badge>
        </div>
      </PageHero>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="Local providers"
          title={`Providers serving ${state.name}`}
          description={
            <span data-speakable>
              Based on the statewide coverage each provider reports. Neighborhood
              availability can still vary, so confirm with your ZIP and the
              provider.
            </span>
          }
          action={{ label: 'Compare all providers', href: '/providers' }}
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((provider) => (
            <ProviderCard key={provider.slug} provider={provider} />
          ))}
        </div>

        {summaries.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-ink-300 bg-white p-8 text-center">
            <p className="font-semibold text-ink-950">
              We do not have mapped providers for {state.name} yet.
            </p>
            <p className="mt-2 text-sm text-ink-600">
              Search by ZIP to check availability directly.
            </p>
            <ButtonLink href="/search" className="mt-4" size="md">
              Search by ZIP
            </ButtonLink>
          </div>
        ) : null}
      </section>

      {internetPlans.length > 0 ? (
        <section className="border-y border-ink-200/70 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <SectionHeading
              eyebrow="Top internet picks"
              title={`Plans available in ${state.name}`}
              description="A quick look at internet plans from providers that cover this state."
              action={{ label: 'Compare internet', href: '/internet' }}
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {internetPlans.map((item, index) => (
                <PlanCard key={item.plan._id} item={item} featured={index === 0} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="Cities & ZIPs"
          title={`Browse ${state.name} by city.`}
          description="Pick a city to see its ZIP codes, or jump directly to a local ZIP page for providers and plans."
        />

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {state.cities.map((city) => (
            <div
              key={city.slug}
              className="rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-100 text-brand-700">
                    <Building2 className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-ink-950">
                      {city.name}
                    </h3>
                    <p className="text-xs text-ink-500">
                      {city.county ? `${city.county} County` : state.name}
                      {city.population
                        ? ` · ${formatCount(city.population)} people`
                        : ''}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-sand-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">
                  {city.zipCodes.length} ZIPs
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {city.zipCodes.map((zip) => (
                  <Link
                    key={zip.code}
                    href={`/zip/${zip.code}`}
                    className="rounded-lg border border-ink-200 bg-sand-50 px-2.5 py-1.5 text-[11px] font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                  >
                    {zip.code}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <ButtonLink href="/locations" variant="secondary" size="md">
            Browse all states
            <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <CtaBand
          eyebrow={`${state.name} moves`}
          title="Get connected before the truck arrives."
          description={`Compare local providers and move-in offers across ${state.name}.`}
        />
      </section>
    </>
  )
}

export default function StatePage(props: PageProps<'/locations/[state]'>) {
  return (
    <Suspense fallback={<StateSkeleton />}>
      <StateDetail params={props.params} />
    </Suspense>
  )
}
