import { ArrowUpRight, MapPin, SignalHigh } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/badge'
import { ProviderMark } from '@/components/provider-mark'
import { categoryLabels } from '@/config/site'
import type { ProviderSummary } from '@/lib/catalog'
import { formatPricePerMonth, formatSpeed } from '@/lib/utilities/format'
import { cn } from '@/lib/utilities/cn'
import type { ServiceCategory } from '@/lib/types'

export function ProviderCard({
  provider,
  category,
  className,
}: {
  provider: ProviderSummary
  category?: ServiceCategory
  className?: string
}) {
  const price = category
    ? provider.startingPrices[category]
    : provider.startingPrice
  const categories = provider.categories.slice(0, 3)

  return (
    <Link
      href={`/providers/${provider.slug}`}
      className={cn(
        'card-hover group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm hover:border-brand-300 hover:shadow-card',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 size-36 rounded-full bg-brand-100/60 blur-2xl transition-opacity duration-300 group-hover:opacity-100 sm:opacity-0"
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <ProviderMark name={provider.name} size="lg" />
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold tracking-tight text-ink-950">
              {provider.name}
            </h3>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-500">
              <MapPin className="size-3.5" />
              {provider.coverageCount} states
            </p>
          </div>
        </div>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sand-100 text-ink-500 transition-colors group-hover:bg-ink-950 group-hover:text-white">
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      {provider.shortDescription ? (
        <p className="relative mt-4 line-clamp-2 text-sm leading-6 text-ink-600">
          {provider.shortDescription}
        </p>
      ) : null}

      <div className="relative mt-4 flex flex-wrap gap-1.5">
        {categories.map((item) => (
          <Badge key={item} tone="neutral" className="normal-case tracking-normal">
            {categoryLabels[item] ?? item}
          </Badge>
        ))}
      </div>

      <div className="relative mt-auto grid grid-cols-2 gap-2 pt-5">
        <div className="rounded-2xl bg-sand-50 p-3 ring-1 ring-inset ring-ink-100">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
            {price !== null ? 'From' : 'Pricing'}
          </p>
          <p className="mt-0.5 text-lg font-semibold text-ink-950">
            {price !== null ? formatPricePerMonth(price) : 'See plans'}
          </p>
        </div>
        <div className="rounded-2xl bg-sand-50 p-3 ring-1 ring-inset ring-ink-100">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
            Top speed
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-lg font-semibold text-ink-950">
            <SignalHigh className="size-4 text-brand-600" />
            {formatSpeed(provider.maxSpeed)}
          </p>
        </div>
      </div>
    </Link>
  )
}
