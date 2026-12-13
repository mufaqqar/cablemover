import { ArrowRight, MapPin, Navigation } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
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
import { getProviders, getStates } from '@/lib/data'
import {
  findZip,
  plansInCategory,
  providersForState,
  toProviderSummary,
} from '@/lib/catalog'
import { seoDescription, seoTitle } from '@/lib/seo/meta'
import {
  breadcrumbSchema,
  itemListSchema,
  pageUrl,
  placeSchema,
  schemaGraph,
  webPageSchema,
  type BreadcrumbItem,
} from '@/lib/seo/schema'
import { formatPricePerMonth, formatCount } from '@/lib/utilities/format'

export async function generateStaticParams() {
  const states = await getStates()
  return states.flatMap((state) =>
    state.cities.flatMap((city) =>
      city.zipCodes.map((zip) => ({ code: zip.code })),
    ),
  )
}

export async function generateMetadata(
  props: PageProps<'/zip/[code]'>,
): Promise<Metadata> {
  const { code } = await props.params
  const states = await getStates()
  const match = findZip(states, code)

  if (!match) {
    return {
      title: `Internet providers in ZIP ${code}`,
      description: `Compare internet, TV, home phone, and home security providers for ZIP code ${code}.`,
      robots: { index: false, follow: true },
    }
  }

  const title = seoTitle(
    `Internet & TV in ${match.city.name}, ${match.state.code} (${code})`,
  )
  const description = seoDescription(
    `Compare internet, TV, home phone, and home security providers in ZIP code ${code}, ${match.city.name}, ${match.state.name}. See local plans, starting prices, and availability.`,
  )

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/zip/${code}` },
    keywords: locationKeywords(`${match.city.name}, ${match.state.code}`, [
      `internet providers ZIP ${code}`,
      `cable internet ${match.city.name}`,
      `providers near ZIP ${code}`,
    ]),
    openGraph: {
      title,
      description,
      url: `/zip/${code}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

function ZipSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-10 w-1/2 animate-pulse rounded-full bg-ink-200/60" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-60 animate-pulse rounded-3xl bg-ink-100" />
        ))}
      </div>
    </div>
  )
}

async function ZipDetail({
  params,
}: Pick<PageProps<'/zip/[code]'>, 'params'>) {
  const { code } = await params
  const [states, providers] = await Promise.all([getStates(), getProviders()])
  const match = findZip(states, code)

  if (!match) {
    return (
      <>
        <PageHero
          breadcrumbs={[{ label: 'Search', href: '/search' }, { label: `ZIP ${code}` }]}
          eyebrow={
            <>
              <MapPin className="size-4" />
              ZIP {code}
            </>
          }
          title={
            <>
              We have not mapped ZIP {code}{' '}
              <span className="text-gradient">yet.</span>
            </>
          }
          description="This ZIP code is not in our current dataset. You can still search by city or state, or check availability directly with providers."
          side={
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
              <p className="text-sm font-semibold text-white">
                Try a nearby ZIP or city
              </p>
              <div className="mt-4">
                <ZipSearchForm variant="panel" />
              </div>
            </div>
          }
        >
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/locations" variant="white" size="md">
              Browse locations
            </ButtonLink>
            <ButtonLink href="/providers" variant="dark" size="md">
              Compare providers
            </ButtonLink>
          </div>
        </PageHero>
      </>
    )
  }

  const localProviders = providersForState(providers, match.state.code)
  const summaries = localProviders.map(toProviderSummary)
  const plans = plansInCategory(localProviders, 'INTERNET').slice(0, 3)
  const nearbyZips = match.city.zipCodes
    .filter((zip) => zip.code !== match.zip.code)
    .slice(0, 8)

  const cheapest = summaries
    .map((provider) => provider.startingPrice)
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b)[0]

  const path = `/zip/${match.zip.code}`
  const placeName = `${match.city.name}, ${match.state.name} ${match.zip.code}`
  const breadcrumb: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: 'Locations', path: '/locations' },
    { name: match.state.name, path: `/locations/${match.state.slug}` },
    { name: `ZIP ${match.zip.code}`, path },
  ]

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path,
            name: `Internet & home services in ${match.city.name}, ${match.state.code} (${match.zip.code})`,
            description: `Compare internet, TV, home phone, and home security providers for ZIP code ${match.zip.code} in ${placeName}.`,
            type: 'WebPage',
            about: { '@id': `${pageUrl(path)}#place` },
            breadcrumb,
            keywords: locationKeywords(`${match.city.name}, ${match.state.code}`),
            speakable: ['[data-speakable]'],
          }),
          breadcrumbSchema(path, breadcrumb),
          placeSchema({
            path,
            name: placeName,
            type: 'Place',
            postalCode: match.zip.code,
            locality: match.city.name,
            region: match.state.code,
            county: match.city.county ?? undefined,
            population: match.city.population ?? undefined,
          }),
          itemListSchema({
            path,
            name: `Internet, TV, phone, and home security providers covering ZIP ${match.zip.code}`,
            description: `Providers in the CableMover catalog that cover ${match.state.name}, where ZIP ${match.zip.code} is located.`,
            items: summaries.map((provider) => ({
              name: provider.name,
              path: `/providers/${provider.slug}`,
              description: provider.shortDescription,
            })),
          }),
        ])}
      />
      <PageHero
        breadcrumbs={[
          { label: 'Locations', href: '/locations' },
          { label: match.state.name, href: `/locations/${match.state.slug}` },
          { label: `${match.city.name} ${match.zip.code}` },
        ]}
        eyebrow={
          <>
            <MapPin className="size-4" />
            ZIP {match.zip.code} · {match.city.name}, {match.state.code}
          </>
        }
        title={
          <>
            Your {match.city.name} connection,{' '}
            <span className="text-gradient">compared.</span>
          </>
        }
        description={`Compare internet, TV, home phone, and home security providers for ZIP code ${match.zip.code}. ${summaries.length} providers in our catalog cover ${match.state.name}, and availability can vary street by street.`}
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              At this address
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              Check exact availability
            </p>
            <div className="mt-4">
              <ZipSearchForm variant="panel" defaultValue={match.zip.code} />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Providers
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {summaries.length}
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
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  City ZIPs
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {match.city.zipCodes.length}
                </dd>
              </div>
            </dl>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="dark" className="bg-white/10 text-white">
            {formatCount(match.city.population ?? 0)} residents
          </Badge>
          <Badge tone="dark" className="bg-white/10 text-white">
            {match.city.county ? `${match.city.county} County` : match.state.name}
          </Badge>
          <Link
            href={`/locations/${match.state.slug}`}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-ink-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            All of {match.state.name}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </PageHero>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="Local providers"
          title={`Providers covering ZIP ${match.zip.code}`}
          description="These providers report statewide coverage. Confirm service at the exact address before ordering."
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
              No mapped providers for {match.state.name} yet.
            </p>
            <p className="mt-2 text-sm text-ink-600">
              Try the ZIP search above or contact providers directly.
            </p>
          </div>
        ) : null}
      </section>

      {plans.length > 0 ? (
        <section className="border-y border-ink-200/70 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <SectionHeading
              eyebrow="Internet picks"
              title={`Plans available near ${match.zip.code}`}
              description="Advertised starting prices from providers that cover this state."
              action={{ label: 'Compare internet', href: '/internet' }}
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((item, index) => (
                <PlanCard key={item.plan._id} item={item} featured={index === 0} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading
              eyebrow="Nearby"
              title={`Other ZIP codes in ${match.city.name}.`}
              description="Compare a nearby ZIP if you are still narrowing down the exact address."
            />
            <div className="mt-6 flex flex-wrap gap-2">
              {nearbyZips.map((zip) => (
                <Link
                  key={zip.code}
                  href={`/zip/${zip.code}`}
                  className="rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-800"
                >
                  {zip.code}
                </Link>
              ))}
              {nearbyZips.length === 0 ? (
                <p className="text-sm text-ink-500">
                  This is the only ZIP we have mapped for {match.city.name}.
                </p>
              ) : null}
            </div>
            <div className="mt-6">
              <ButtonLink
                href={`/locations/${match.state.slug}`}
                variant="secondary"
                size="md"
              >
                <Navigation className="size-4" />
                Browse {match.state.name}
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="text-lg font-semibold text-ink-950">
              What to check before you order
            </h3>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-ink-600" data-speakable>
              {[
                'Confirm the exact street address, not just the ZIP code — coverage can change block by block.',
                'Ask for the total monthly cost after equipment, taxes, and fees.',
                'Check the price after any promotional period and the contract length.',
                'Schedule installation before you cancel your current service.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <CtaBand
          eyebrow={`${match.city.name} moves`}
          title="Compare every connection at your new address."
          description={`Internet, TV, home phone, and home security options around ZIP ${match.zip.code}.`}
        />
      </section>
    </>
  )
}

export default function ZipPage(props: PageProps<'/zip/[code]'>) {
  return (
    <Suspense fallback={<ZipSkeleton />}>
      <ZipDetail params={props.params} />
    </Suspense>
  )
}
