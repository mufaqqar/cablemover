import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import { ArrowRight, LayoutGrid, Search, SlidersHorizontal } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { PageHero } from '@/components/page-hero'
import { ProviderCard } from '@/components/provider-card'
import { Badge } from '@/components/badge'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { keywordsFor } from '@/config/keywords'
import { categoryLabels, categoryOrder } from '@/config/site'
import { getProviders } from '@/lib/data'
import { toProviderSummary, type ProviderSummary } from '@/lib/catalog'
import {
  breadcrumbSchema,
  itemListSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import type { ServiceCategory } from '@/lib/types'
import { cn } from '@/lib/utilities/cn'

const title = 'Compare internet, TV & home service providers'
const description =
  'Browse every provider in the CableMover catalog. Compare coverage, starting prices, top speeds, and the services each provider offers.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/providers' },
  keywords: keywordsFor('providers'),
  openGraph: {
    title,
    description,
    url: '/providers',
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

const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price', label: 'Lowest price' },
  { value: 'speed', label: 'Fastest speed' },
  { value: 'name', label: 'A–Z' },
] as const

const validCategories: ServiceCategory[] = [
  'INTERNET',
  'TV',
  'HOME_PHONE',
  'HOME_SECURITY',
]

function isCategory(value: string | undefined): value is ServiceCategory {
  return Boolean(value && validCategories.includes(value as ServiceCategory))
}

function filterHref({
  q,
  category,
  sort,
}: {
  q: string
  category?: ServiceCategory
  sort?: string
}) {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (category) params.set('category', category)
  if (sort && sort !== 'recommended') params.set('sort', sort)
  const query = params.toString()
  return query ? `/providers?${query}` : '/providers'
}

function sortProviders(
  providers: ProviderSummary[],
  sort: string,
): ProviderSummary[] {
  const list = [...providers]
  if (sort === 'price') {
    return list.sort(
      (a, b) =>
        (a.startingPrice ?? Number.POSITIVE_INFINITY) -
        (b.startingPrice ?? Number.POSITIVE_INFINITY),
    )
  }
  if (sort === 'speed') {
    return list.sort(
      (a, b) => (b.maxSpeed ?? 0) - (a.maxSpeed ?? 0),
    )
  }
  if (sort === 'name') {
    return list.sort((a, b) => a.name.localeCompare(b.name))
  }
  return list.sort((a, b) => {
    if (b.categories.length !== a.categories.length) {
      return b.categories.length - a.categories.length
    }
    return b.coverageCount - a.coverageCount
  })
}

function ProviderGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-64 animate-pulse rounded-3xl border border-ink-200/80 bg-white"
        />
      ))}
    </div>
  )
}

async function ProviderBrowser({
  searchParams,
  allProviders,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  allProviders: ProviderSummary[]
}) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : ''
  const category = isCategory(
    typeof params.category === 'string' ? params.category : undefined,
  )
    ? (params.category as ServiceCategory)
    : undefined
  const sort = typeof params.sort === 'string' ? params.sort : 'recommended'

  const query = q.toLowerCase()

  const filtered = allProviders.filter((provider) => {
    const matchesCategory = category
      ? provider.categories.includes(category)
      : true
    const matchesQuery = query
      ? provider.name.toLowerCase().includes(query) ||
        (provider.shortDescription ?? '').toLowerCase().includes(query) ||
        provider.technologies.some((technology) =>
          technology.toLowerCase().replace(/_/g, ' ').includes(query),
        )
      : true
    return matchesCategory && matchesQuery
  })

  const results = sortProviders(filtered, sort)

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="rounded-3xl border border-ink-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <form action="/providers" className="flex min-w-0 flex-1 items-center gap-2">
            <label htmlFor="provider-search" className="sr-only">
              Search providers
            </label>
            <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-sand-50 px-4 ring-1 ring-inset ring-ink-200 focus-within:ring-2 focus-within:ring-brand-500">
              <Search className="size-4 shrink-0 text-ink-400" />
              <input
                id="provider-search"
                name="q"
                defaultValue={q}
                placeholder="Search providers, technology, or features"
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none placeholder:text-ink-400"
              />
              {category ? (
                <input type="hidden" name="category" value={category} />
              ) : null}
              {sort !== 'recommended' ? (
                <input type="hidden" name="sort" value={sort} />
              ) : null}
            </div>
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-ink-950 px-4 text-xs font-bold text-white transition-colors hover:bg-ink-800"
            >
              Filter
            </button>
          </form>

          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            <span className="mr-1 inline-flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
              <LayoutGrid className="size-3.5" />
              Sort
            </span>
            {sortOptions.map((option) => (
              <Link
                key={option.value}
                href={filterHref({ q, category, sort: option.value })}
                className={cn(
                  'whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                  sort === option.value
                    ? 'bg-ink-950 text-white'
                    : 'bg-sand-100 text-ink-600 hover:bg-sand-200',
                )}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-4">
          <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
            <SlidersHorizontal className="size-3.5" />
            Service
          </span>
          <Link
            href={filterHref({ q, sort })}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
              !category
                ? 'bg-brand-700 text-white'
                : 'bg-sand-100 text-ink-600 hover:bg-sand-200',
            )}
          >
            All services
          </Link>
          {categoryOrder.map((item) => (
            <Link
              key={item}
              href={filterHref({ q, category: item, sort })}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                category === item
                  ? 'bg-brand-700 text-white'
                  : 'bg-sand-100 text-ink-600 hover:bg-sand-200',
              )}
            >
              {categoryLabels[item]}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink-950">
            {results.length} provider{results.length === 1 ? '' : 's'}
            {category ? ` for ${categoryLabels[category].toLowerCase()}` : ''}
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {q
              ? `Matching “${q}” in our catalog.`
              : 'Coverage, starting prices, and plan counts are based on our current dataset.'}
          </p>
        </div>
        <ButtonLink href="/search" variant="secondary" size="sm">
          Search by ZIP
          <ArrowRight className="size-3.5" />
        </ButtonLink>
      </div>

      {results.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((provider) => (
            <ProviderCard
              key={provider.slug}
              provider={provider}
              category={category}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-ink-300 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-ink-950">
            No providers match that filter yet.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-600">
            Try a broader search or clear the service filter. You can also
            search by ZIP to see what is available in your area.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/providers" size="md">
              Clear filters
            </ButtonLink>
            <ButtonLink href="/search" variant="secondary" size="md">
              Search by ZIP
            </ButtonLink>
          </div>
        </div>
      )}
    </section>
  )
}

export default async function ProvidersPage(props: PageProps<'/providers'>) {
  const allProviders = (await getProviders()).map(toProviderSummary)
  const pagePath = '/providers'
  const breadcrumb = [
    { name: 'Home', path: '/' },
    { name: 'Providers', path: pagePath },
  ]

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path: pagePath,
            name: 'Compare internet, TV & home service providers',
            description:
              'Browse every provider in the CableMover catalog. Compare coverage, starting prices, top speeds, and the services each provider offers.',
            type: 'CollectionPage',
            breadcrumb,
            keywords: keywordsFor('providers'),
          }),
          breadcrumbSchema(pagePath, breadcrumb),
          itemListSchema({
            path: pagePath,
            name: 'Internet, TV, phone, and home security providers',
            description:
              'Every provider in the CableMover catalog, ranked by service breadth and coverage.',
            items: allProviders.map((provider) => ({
              name: provider.name,
              path: `/providers/${provider.slug}`,
              description: provider.shortDescription,
            })),
          }),
        ])}
      />
      <PageHero
        eyebrow="The full catalog"
        title={
          <>
            Every provider.{' '}
            <span className="text-gradient">Zero mystery.</span>
          </>
        }
        description="Compare coverage, starting prices, top speeds, and the services each provider offers. Filter the list, then dig into the plans that fit your move."
        breadcrumbs={[{ label: 'Providers' }]}
      >
        <div className="flex flex-wrap gap-2">
          {categoryOrder.map((category) => (
            <Badge key={category} tone="dark" className="bg-white/10 text-white">
              {categoryLabels[category]}
            </Badge>
          ))}
        </div>
      </PageHero>

      <Suspense fallback={<div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><ProviderGridSkeleton /></div>}>
        <ProviderBrowser
          searchParams={props.searchParams}
          allProviders={allProviders}
        />
      </Suspense>
    </>
  )
}
