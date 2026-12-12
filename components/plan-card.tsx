import { ArrowRight, Check } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/badge'
import { ProviderMark } from '@/components/provider-mark'
import { categoryLabels } from '@/config/site'
import {
  planMonthlyPrice,
  planSpecs,
  providerOutboundLink,
  type PlanWithProvider,
} from '@/lib/catalog'
import { formatPricePerMonth } from '@/lib/utilities/format'
import { cn } from '@/lib/utilities/cn'

export function PlanCard({
  item,
  featured = false,
  className,
}: {
  item: PlanWithProvider
  featured?: boolean
  className?: string
}) {
  const { plan, provider } = item
  const price = planMonthlyPrice(plan)
  const specs = planSpecs(plan).slice(0, 4)
  const outbound = providerOutboundLink(provider)

  return (
    <article
      className={cn(
        'card-hover relative flex h-full flex-col rounded-3xl border bg-white p-5 sm:p-6',
        featured
          ? 'border-brand-300 shadow-card ring-1 ring-brand-200/70'
          : 'border-ink-200/80 shadow-sm hover:border-ink-300',
        className,
      )}
    >
      {featured ? (
        <span className="absolute right-5 top-5">
          <Badge tone="brand">Best value</Badge>
        </span>
      ) : null}

      <div className="flex items-center gap-2.5">
        <ProviderMark name={provider.name} size="md" />
        <div className="min-w-0">
          <Link
            href={`/providers/${provider.slug}`}
            className="block truncate text-xs font-semibold text-ink-600 hover:text-brand-700"
          >
            {provider.name}
          </Link>
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-400">
            {categoryLabels[plan.category]}
          </p>
        </div>
      </div>

      <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink-950">
        {plan.name}
      </h3>

      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold tracking-tight text-ink-950">
          {formatPricePerMonth(price)}
        </span>
        {plan.promotionDurationMonths ? (
          <span className="text-xs text-ink-500">
            for {plan.promotionDurationMonths} mos
          </span>
        ) : null}
      </div>

      {plan.description ? (
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-ink-600">
          {plan.description}
        </p>
      ) : null}

      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {specs.map((spec) => (
          <li
            key={`${plan._id}-${spec.label}`}
            className="flex items-start gap-1.5 text-xs text-ink-600"
          >
            <Check className="mt-0.5 size-3.5 shrink-0 text-brand-600" />
            <span>
              <span className="font-medium text-ink-800">{spec.value}</span>{' '}
              {spec.label.toLowerCase()}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        {outbound ? (
          <a
            href={outbound.href}
            rel={outbound.rel}
            target="_blank"
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-ink-950 px-4 text-xs font-bold text-white transition-colors hover:bg-ink-800"
          >
            Check availability
            <ArrowRight className="size-3.5" />
          </a>
        ) : null}
        <Link
          href={`/providers/${provider.slug}`}
          className={cn(
            'inline-flex h-10 items-center justify-center rounded-full px-4 text-xs font-bold transition-colors',
            outbound
              ? 'bg-sand-100 text-ink-800 hover:bg-sand-200'
              : 'flex-1 bg-ink-950 text-white hover:bg-ink-800',
          )}
        >
          Plan details
        </Link>
      </div>
    </article>
  )
}
