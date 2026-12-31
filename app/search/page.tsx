import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import { ArrowRight, Building2, MapPin, Search } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { PageHero } from '@/components/page-hero'
import { ProviderCard } from '@/components/provider-card'
import { SearchForm } from '@/components/search-form'
import { ButtonLink } from '@/components/ui/button'
import { keywordsFor } from '@/config/keywords'
import { getProviders, getStates } from '@/lib/data'
import {
  findZip,
  toProviderSummary,
  toStateSummary,
} from '@/lib/catalog'
import { formatCount, usStateName } from '@/lib/utilities/format'

const title = 'Search providers by ZIP, city, or state'
const description =
  'Search CableMover for internet, TV, home phone, and home security providers by ZIP code, city, state, or provider name.'

export const metadata: Metadata = {
  title,
  description,
  keywords: keywordsFor('locations'),
  alternates: { canonical: '/search' },
  openGraph: {
    title,
    description,
    url: '/search',
    type: 'website',
  
      images: socialImages(),
    },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  
      images: [defaultSocialImage],
    },
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
}

function SearchSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-16 max-w-lg animate-pulse rounded-full bg-ink-100" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-60 animate-pulse rounded-3xl bg-ink-100" />
        ))}
      </div>
    </div>
  )
}

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : ''
  const query = q.toLowerCase()

  const [providers, states] = await Promise.all([getProviders(), getStates()])
  const providerSummaries = providers.map(toProviderSummary)
  const stateSummaries = states.map((state) => toStateSummary(state, providers))

  const zipMatch = q ? findZip(states, q) : undefined

  const matchedProviders = query
    ? providerSummaries.filter(
        (provider) =>
          provider.name.toLowerCase().includes(query) ||
          (provider.shortDescription ?? '').toLowerCase().includes(query) ||
          provider.technologies.some((technology) =>
            technology.toLowerCase().replace(/_/g, ' ').includes(query),
          ),
      )
    : []

  const matchedStates = query
    ? stateSummaries.filter(
        (state) =>
          state.name.toLowerCase().includes(query) ||
          state.code.toLowerCase() === query ||
          state.slug.includes(query),
      )
    : []

  const cityMatches = query
    ? states.flatMap((state) =>
        state.cities
          .filter(
            (city) =>
              city.name.toLowerCase().includes(query) ||
              city.slug.includes(query),
          )
          .map((city) => ({ city, state })),
      )
    : []

  const zipMatches = query.length >= 2
    ? states.flatMap((state) =>
        state.cities.flatMap((city) =>
          city.zipCodes
            .filter((zip) => zip.code.startsWith(query))
            .map((zip) => ({ zip, city, state })),
        ),
      )
    : []

  const total =
    matchedProviders.length +
    matchedStates.length +
    cityMatches.length +
    zipMatches.length +
    (zipMatch ? 1 : 0)

  const popularProviders = [...providerSummaries]
    .sort((a, b) => b.coverageCount - a.coverageCount)
    .slice(0, 3)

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
    .slice(0, 8)

  if (!q) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="rounded-3xl border border-ink-200/80 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-ink-950">
            Where are you moving?
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-ink-600">
            Enter a ZIP code, city, state, or provider name. We will show the
            local providers and plans that match.
          </p>
          <div className="mt-5 max-w-xl">
            <SearchForm />
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-ink-500">
              Popular cities
            </h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {popularCities.map((city) => (
                <Link
                  key={city.slug}
                  href={`/zip/${city.zipCodes[0].code}`}
                  className="card-hover group flex items-center justify-between gap-3 rounded-2xl border border-ink-200/80 bg-white p-4 hover:border-brand-300"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-sand-100 text-[10px] font-bold text-ink-700">
                      {city.stateCode}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink-950">
                        {city.name}
                      </p>
                      <p className="text-[11px] text-ink-500">
                        {city.stateName}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-ink-500">
              Featured providers
            </h3>
            <div className="mt-4 grid gap-3">
              {popularProviders.map((provider) => (
                <ProviderCard key={provider.slug} provider={provider} />
              ))}
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-700">
              Search results
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink-950">
              “{q}”
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              {total} match{total === 1 ? '' : 'es'} across providers and
              locations.
            </p>
          </div>
          <div className="w-full max-w-md">
            <SearchForm defaultValue={q} id="search-results" />
          </div>
        </div>
      </div>

      {zipMatch ? (
        <div className="mt-6 rounded-3xl border border-brand-200 bg-brand-50 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-700">
                <MapPin className="size-3.5" />
                ZIP match
              </p>
              <h3 className="mt-1 text-xl font-semibold text-ink-950">
                {zipMatch.zip.code} · {zipMatch.city.name},{' '}
                {zipMatch.state.code}
              </h3>
              <p className="mt-1 text-sm text-ink-600">
                {zipMatch.city.county
                  ? `${zipMatch.city.county} County, `
                  : ''}
                {usStateName(zipMatch.state.code)}
              </p>
            </div>
            <ButtonLink href={`/zip/${zipMatch.zip.code}`} size="md">
              See local providers
              <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        </div>
      ) : null}

      {zipMatches.length > 0 ? (
        <div className="mt-10">
          <h3 className="text-lg font-semibold text-ink-950">
            ZIP codes starting with {q}
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {zipMatches.slice(0, 18).map((item) => (
              <Link
                key={`${item.zip.code}-${item.city.slug}`}
                href={`/zip/${item.zip.code}`}
                className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-800"
              >
                {item.zip.code}{' '}
                <span className="font-normal text-ink-400">
                  {item.city.name}, {item.state.code}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {matchedProviders.length > 0 ? (
        <div className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <h3 className="text-lg font-semibold text-ink-950">
              Providers ({matchedProviders.length})
            </h3>
            <Link
              href="/providers"
              className="text-xs font-semibold text-brand-700 hover:text-brand-800"
            >
              Browse all
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matchedProviders.map((provider) => (
              <ProviderCard key={provider.slug} provider={provider} />
            ))}
          </div>
        </div>
      ) : null}

      {matchedStates.length > 0 ? (
        <div className="mt-10">
          <h3 className="text-lg font-semibold text-ink-950">
            States ({matchedStates.length})
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matchedStates.map((state) => (
              <Link
                key={state.slug}
                href={`/locations/${state.slug}`}
                className="card-hover group flex items-center justify-between gap-3 rounded-2xl border border-ink-200/80 bg-white p-4 hover:border-brand-300"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-sand-100 text-xs font-bold text-ink-700">
                    {state.code}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink-950">
                      {state.name}
                    </p>
                    <p className="text-[11px] text-ink-500">
                      {state.cityCount} cities · {state.zipCount} ZIPs
                    </p>
                  </div>
                </div>
                <ArrowRight className="size-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {cityMatches.length > 0 ? (
        <div className="mt-10">
          <h3 className="text-lg font-semibold text-ink-950">
            Cities ({cityMatches.length})
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cityMatches.slice(0, 12).map(({ city, state }) => (
              <Link
                key={city.slug}
                href={`/locations/${state.slug}`}
                className="card-hover group flex items-start justify-between gap-3 rounded-2xl border border-ink-200/80 bg-white p-4 hover:border-brand-300"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-100 text-brand-700">
                    <Building2 className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink-950">
                      {city.name}
                    </p>
                    <p className="text-[11px] text-ink-500">
                      {state.name} · {city.zipCodes.length} ZIPs
                      {city.population
                        ? ` · ${formatCount(city.population)} people`
                        : ''}
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 size-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {total === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-ink-300 bg-white p-10 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
            <Search className="size-5" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink-950">
            No matches for “{q}”.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-600">
            Try a 5-digit ZIP code, the full city name, a state name, or a
            provider like “Xfinity” or “fiber”.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/providers" size="md">
              Browse providers
            </ButtonLink>
            <ButtonLink href="/locations" variant="secondary" size="md">
              Browse locations
            </ButtonLink>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default function SearchPage(props: PageProps<'/search'>) {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: 'Search' }]}
        eyebrow={
          <>
            <Search className="size-4" />
            Find your match
          </>
        }
        title={
          <>
            Search by ZIP, city, state, or provider.
          </>
        }
        description="One search. Every internet, TV, home phone, and home security option we have mapped for your area."
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-sm font-semibold text-white">Start here</p>
            <p className="mt-1 text-xs leading-5 text-ink-300">
              A 5-digit ZIP code gives the most precise result.
            </p>
            <div className="mt-4">
              <SearchForm />
            </div>
          </div>
        }
      />

      <Suspense fallback={<SearchSkeleton />}>
        <SearchResults searchParams={props.searchParams} />
      </Suspense>
    </>
  )
}
