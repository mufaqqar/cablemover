'use client'

import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import Link from 'next/link'
import { useState } from 'react'
import { MotionFeatures } from '@/components/motion-features'
import { ProviderMark } from '@/components/provider-mark'
import { usePrefersReducedMotion } from '@/components/use-prefers-reduced-motion'
import { cn } from '@/lib/utilities/cn'

export type PlanTab = {
  key: string
  label: string
  slug: string
  blurb: string
  plans: {
    id: string
    name: string
    provider: string
    providerSlug: string
    price: number | null
    promoPrice: number | null
    specs: { label: string; value: string }[]
  }[]
}

function priceLabel(value: number | null) {
  return value === null ? '—' : `$${value}`
}

export function PlanExplorer({ tabs }: { tabs: PlanTab[] }) {
  const [active, setActive] = useState(0)
  const reduceMotion = usePrefersReducedMotion()
  const current = tabs[active]

  if (!current) return null

  return (
    <MotionFeatures>
      <div className="overflow-hidden rounded-4xl border border-ink-200/80 bg-white shadow-soft">
        <div className="flex flex-col gap-3 border-b border-ink-100 bg-sand-50/70 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div
            role="tablist"
            aria-label="Compare plans by service"
            className="no-scrollbar flex gap-1 overflow-x-auto"
          >
            {tabs.map((tab, index) => {
              const selected = index === active
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  id={`plan-tab-${tab.key}`}
                  aria-selected={selected}
                  aria-controls={`plan-panel-${tab.key}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(index)}
                  className={cn(
                    'relative isolate whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                    selected ? 'text-white' : 'text-ink-600 hover:text-ink-950',
                  )}
                >
                  {selected ? (
                    <AnimatePresence initial={false}>
                      <m.span
                        key={tab.key}
                        className="absolute inset-0 -z-10 rounded-full bg-ink-950"
                        initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.92 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </AnimatePresence>
                  ) : null}
                  {tab.label}
                </button>
              )
            })}
          </div>
          <Link
            href={`/${current.slug}`}
            className="group inline-flex shrink-0 items-center gap-1.5 px-2 text-xs font-semibold text-brand-700 hover:text-brand-800"
          >
            All {current.label.toLowerCase()} plans
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="p-3 sm:p-5">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={current.key}
              id={`plan-panel-${current.key}`}
              role="tabpanel"
              aria-labelledby={`plan-tab-${current.key}`}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-3 lg:grid-cols-3"
            >
              {current.plans.map((plan, index) => (
                <Link
                  key={plan.id}
                  href={`/providers/${plan.providerSlug}`}
                  className={cn(
                    'card-hover group relative flex flex-col rounded-3xl border p-5',
                    index === 0
                      ? 'border-brand-200 bg-gradient-to-br from-brand-50 via-white to-white'
                      : 'border-ink-200/80 bg-white hover:border-ink-300',
                  )}
                >
                  {index === 0 ? (
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-brand-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                      <Sparkles className="size-3" />
                      Best value
                    </span>
                  ) : null}

                  <div className="flex items-center gap-2.5">
                    <ProviderMark name={plan.provider} size="sm" />
                    <span className="text-xs font-semibold text-ink-600">
                      {plan.provider}
                    </span>
                  </div>

                  <p className="mt-4 text-lg font-semibold tracking-tight text-ink-950">
                    {plan.name}
                  </p>

                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold tracking-tight text-ink-950">
                      {priceLabel(plan.price)}
                    </span>
                    <span className="text-xs font-medium text-ink-500">/mo</span>
                    {plan.promoPrice !== null && plan.price !== null ? (
                      <span className="ml-1 text-xs text-ink-400 line-through">
                        ${plan.promoPrice}
                      </span>
                    ) : null}
                  </div>

                  <ul className="mt-4 space-y-2">
                    {plan.specs.slice(0, 3).map((spec) => (
                      <li
                        key={`${plan.id}-${spec.label}`}
                        className="flex items-center gap-2 text-xs text-ink-600"
                      >
                        <Check className="size-3.5 shrink-0 text-brand-600" />
                        <span className="truncate">
                          <span className="font-medium text-ink-800">{spec.value}</span>{' '}
                          {spec.label.toLowerCase()}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-950 group-hover:text-brand-700">
                    See plan details
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </MotionFeatures>
  )
}
