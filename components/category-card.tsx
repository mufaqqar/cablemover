import { ArrowUpRight, Phone, ShieldCheck, Tv, Wifi } from 'lucide-react'
import Link from 'next/link'
import { categoryContent } from '@/config/site'
import { formatPricePerMonth } from '@/lib/utilities/format'
import { cn } from '@/lib/utilities/cn'
import type { ServiceCategory } from '@/lib/types'

const styles: Record<
  ServiceCategory,
  { icon: typeof Wifi; tile: string; glow: string; accent: string }
> = {
  INTERNET: {
    icon: Wifi,
    tile: 'bg-brand-100 text-brand-700',
    glow: 'from-brand-200/70',
    accent: 'text-brand-700',
  },
  TV: {
    icon: Tv,
    tile: 'bg-violet-100 text-violet-700',
    glow: 'from-violet-200/70',
    accent: 'text-violet-700',
  },
  HOME_PHONE: {
    icon: Phone,
    tile: 'bg-sky-100 text-sky-700',
    glow: 'from-sky-200/70',
    accent: 'text-sky-700',
  },
  HOME_SECURITY: {
    icon: ShieldCheck,
    tile: 'bg-amber-100 text-amber-700',
    glow: 'from-amber-200/70',
    accent: 'text-amber-700',
  },
}

export function CategoryCard({
  category,
  startingPrice,
  providerCount,
}: {
  category: ServiceCategory
  startingPrice: number | null
  providerCount: number
}) {
  const content = categoryContent[category]
  const style = styles[category]
  const Icon = style.icon

  return (
    <Link
      href={`/${content.slug}`}
      className="card-hover group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-200/80 bg-white p-5 shadow-sm hover:border-ink-300 hover:shadow-card sm:p-6"
    >
      <div
        className={cn(
          'pointer-events-none absolute -right-14 -top-14 size-40 rounded-full bg-gradient-to-br to-transparent blur-2xl transition-opacity duration-300 group-hover:opacity-100',
          style.glow,
          'opacity-40',
        )}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between">
        <span
          className={cn(
            'grid size-12 place-items-center rounded-2xl ring-1 ring-inset ring-white/60',
            style.tile,
          )}
        >
          <Icon className="size-6" />
        </span>
        <span className="grid size-8 place-items-center rounded-full bg-sand-100 text-ink-500 transition-all group-hover:bg-ink-950 group-hover:text-white">
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      <h3 className="relative mt-5 text-xl font-semibold tracking-tight text-ink-950">
        {content.label}
      </h3>
      <p className="relative mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
        {content.eyebrow}
      </p>
      <p className="relative mt-3 line-clamp-3 text-sm leading-6 text-ink-600">
        {content.description}
      </p>

      <div className="relative mt-auto flex items-end justify-between gap-3 pt-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
            {startingPrice !== null ? 'Plans from' : 'Pricing'}
          </p>
          <p className={cn('mt-0.5 text-lg font-semibold', style.accent)}>
            {startingPrice !== null ? formatPricePerMonth(startingPrice) : 'See plans'}
          </p>
        </div>
        <p className="text-xs font-medium text-ink-500">
          {providerCount} provider{providerCount === 1 ? '' : 's'}
        </p>
      </div>
    </Link>
  )
}
