import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import { ArrowRight, MapPin, Search } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { keywordsFor } from '@/config/keywords'
import { getProviders, getStates } from '@/lib/data'
import { toStateSummary } from '@/lib/catalog'
import {
  breadcrumbSchema,
  itemListSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { formatCount } from '@/lib/utilities/format'

const title = 'Browse internet & home services by location'
const description =
  'Browse internet, TV, home phone, and home security providers by state, city, and ZIP code. Find local plans and availability.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/locations' },
  keywords: keywordsFor('locations'),
  openGraph: {
    title,
    description,
    url: '/locations',
    type: 'website',
  
      images: socialImages(),
    },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  
      images: [defaultSocialImage],
    },
}

export default async function LocationsPage() {
  const [states, providers] = await Promise.all([getStates(), getProviders()])
  const summaries = states
    .map((state) => toStateSummary(state, providers))
    .sort((a, b) => a.name.localeCompare(b.name))

  const popularCities = states
    .flatMap((state) =>
      state.cities.map((city) => ({
        ...city,
        stateCode: state.code,
        stateSlug: state.slug,
        stateName: state.name,
      })),
    )
    .filter((city) => city.zipCodes[0])
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
    .slice(0, 12)

  const zipCount = summaries.reduce((total, state) => total + state.zipCount, 0)
  const cityCount = summaries.reduce((total, state) => total + state.cityCount, 0)

  const pagePath = '/locations'
  const breadcrumb = [
    { name: 'Home', path: '/' },
    { name: 'Locations', path: pagePath },
  ]

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path: pagePath,
            name: 'Browse internet & home services by location',
            description:
              'Browse internet, TV, home phone, and home security providers by state, city, and ZIP code.',
            type: 'CollectionPage',
            breadcrumb,
            keywords: keywordsFor('locations'),
          }),
          breadcrumbSchema(pagePath, breadcrumb),
          itemListSchema({
            path: pagePath,
            name: 'States in the CableMover coverage catalog',
            description:
              'Every state with mapped cities, ZIP codes, and providers in the CableMover catalog.',
            items: summaries.map((state) => ({
              name: state.name,
              path: `/locations/${state.slug}`,
              description: `${state.cityCount} cities, ${state.zipCount} ZIP codes, and ${state.providerCount} providers.`,
            })),
          }),
        ])}
      />
      <PageHero
        breadcrumbs={[{ label: 'Locations' }]}
        eyebrow={
          <>
            <MapPin className="size-4" />
            Local coverage
          </>
        }
        title={
          <>
            Find your state.{' '}
            <span className="text-gradient">Then your street.</span>
          </>
        }
        description="Browse the states, cities, and ZIP codes in our dataset. Pick a location to see the providers and plans available there, or jump straight to a ZIP search."
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Faster route
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              Search by ZIP code
            </p>
            <div className="mt-4">
              <ZipSearchForm variant="panel" />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  States
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {summaries.length}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Cities
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {formatCount(cityCount)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  ZIPs
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {formatCount(zipCount)}
                </dd>
              </div>
            </dl>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {['Search by ZIP', 'Browse by state', 'See local providers'].map(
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
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Popular cities"
            title="Start with a city people are moving to."
            description="The largest cities in our current dataset. Each link opens a local ZIP page with providers and plan options."
            action={{ label: 'Search another area', href: '/search' }}
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {popularCities.map((city) => (
              <Link
                key={city.slug}
                href={`/zip/${city.zipCodes[0].code}`}
                className="card-hover group flex items-center justify-between gap-3 rounded-2xl border border-ink-200/80 bg-sand-50 p-4 hover:border-brand-300 hover:bg-white"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink-950 text-[10px] font-bold text-brand-300">
                    {city.stateCode}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-950">
                      {city.name}
                    </p>
                    <p className="truncate text-xs text-ink-500">
                      {city.stateName} · {city.zipCodes[0].code}
                    </p>
                  </div>
                </div>
                <ArrowRight className="size-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="All states"
            title="Browse every state in the catalog."
            description="Counts show the cities, ZIP codes, and providers currently mapped in each state."
          />
          <ButtonLink href="/search" variant="secondary" size="md">
            <Search className="size-4" />
            Search locations
          </ButtonLink>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {summaries.map((state) => (
            <Link
              key={state.slug}
              href={`/locations/${state.slug}`}
              className="card-hover group flex items-start justify-between gap-3 rounded-2xl border border-ink-200/80 bg-white p-4 shadow-sm hover:border-brand-300"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sand-100 text-xs font-bold text-ink-700 ring-1 ring-inset ring-ink-200">
                  {state.code}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-950">
                    {state.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-500">
                    {state.cityCount} cities · {state.zipCount} ZIPs
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-brand-700">
                    {state.providerCount} provider
                    {state.providerCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
            </Link>
          ))}
        </div>

        {summaries.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-ink-300 bg-white p-10 text-center">
            <p className="text-lg font-semibold text-ink-950">
              Locations are not loaded yet.
            </p>
            <p className="mt-2 text-sm text-ink-600">
              Search by ZIP to see whether your area is available.
            </p>
            <ButtonLink href="/search" className="mt-5" size="md">
              Search by ZIP
            </ButtonLink>
          </div>
        ) : null}
      </section>
    </>
  )
}
