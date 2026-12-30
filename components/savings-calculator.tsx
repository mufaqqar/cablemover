'use client'

import { ArrowRight, Check, Minus, TrendingDown, Users } from 'lucide-react'
import { m } from 'motion/react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { MotionFeatures } from '@/components/motion-features'
import { ProviderMark } from '@/components/provider-mark'
import { usePrefersReducedMotion } from '@/components/use-prefers-reduced-motion'
import { cn } from '@/lib/utilities/cn'

export type CalcPlan = {
  id: string
  name: string
  provider: string
  providerSlug: string
  price: number
  speedMbps: number | null
}

const households = [
  { label: 'Just me', detail: 'Browsing + streaming', minSpeed: 0 },
  { label: '2–3 people', detail: 'Work, stream, game', minSpeed: 200 },
  { label: 'Family of 4', detail: 'Multiple screens', minSpeed: 500 },
  { label: 'Full house', detail: 'Everything at once', minSpeed: 1000 },
]

export function SavingsCalculator({ plans }: { plans: CalcPlan[] }) {
  const [bill, setBill] = useState(140)
  const [household, setHousehold] = useState(1)
  const reduceMotion = usePrefersReducedMotion()

  const recommendation = useMemo(() => {
    const minSpeed = households[household].minSpeed
    const matching = plans.filter((plan) => (plan.speedMbps ?? 0) >= minSpeed)
    const pool = matching.length > 0 ? matching : plans
    return pool.reduce<CalcPlan | null>((best, plan) => {
      if (!best || plan.price < best.price) return plan
      return best
    }, null)
  }, [household, plans])

  const monthlySaving = recommendation
    ? Math.max(0, Math.round(bill - recommendation.price))
    : 0
  const annualSaving = monthlySaving * 12
  const bestPrice = recommendation?.price ?? 0
  const currentPct = Math.min(100, Math.round((bestPrice / Math.max(bill, 1)) * 100))

  return (
    <MotionFeatures>
      <div className="grid overflow-hidden rounded-4xl border border-white/10 bg-ink-950 shadow-soft lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative p-6 sm:p-8 lg:p-10">
          <div className="absolute inset-0 bg-grid opacity-50" aria-hidden="true" />
          <div
            className="absolute -left-20 -top-20 size-64 rounded-full bg-brand-500/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
              <TrendingDown className="size-4" />
              Overpaying?
            </p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Find out what your internet should cost.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-ink-300">
              Slide your current bill and tell us how busy your household is. We
              will match you with the cheapest plan that can keep up.
            </p>

            <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                    Your current internet bill
                  </p>
                  <p className="mt-1 text-3xl font-semibold text-white">
                    ${bill}
                    <span className="text-sm font-medium text-ink-400">/mo</span>
                  </p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-300">
                  Drag me
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={260}
                step={5}
                value={bill}
                onChange={(event) => setBill(Number(event.target.value))}
                aria-label="Your current monthly internet bill"
                className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-brand-500 to-accent-400 accent-brand-400"
              />
              <div className="mt-2 flex justify-between text-[10px] font-semibold text-ink-500">
                <span>$40</span>
                <span>$260+</span>
              </div>
            </div>

            <div className="mt-6">
              <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                <Users className="size-3.5" />
                Who is online?
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {households.map((option, index) => {
                  const selected = index === household
                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => setHousehold(index)}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-2xl border px-3 py-2.5 text-left transition-colors',
                        selected
                          ? 'border-brand-300/60 bg-brand-400/15'
                          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]',
                      )}
                    >
                      <span
                        className={cn(
                          'block text-xs font-semibold',
                          selected ? 'text-white' : 'text-ink-200',
                        )}
                      >
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-ink-400">
                        {option.detail}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex flex-col justify-between gap-6 bg-gradient-to-br from-brand-500/15 via-ink-900 to-ink-950 p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
              Your estimated savings
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-300">
              <Check className="size-3" />
              Instant
            </span>
          </div>

          <div>
            <m.p
              key={annualSaving}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="text-5xl font-semibold tracking-tight text-white sm:text-6xl"
            >
              ${annualSaving.toLocaleString('en-US')}
              <span className="ml-1 text-lg font-medium text-ink-300">/yr</span>
            </m.p>
            <p className="mt-1 text-sm text-ink-300">
              Save about{' '}
              <span className="font-semibold text-white">${monthlySaving}/mo</span>{' '}
              compared with your current bill.
            </p>
          </div>

          {recommendation ? (
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-300">
                Best match for {households[household].label.toLowerCase()}
              </p>
              <Link
                href={`/providers/${recommendation.providerSlug}`}
                className="group mt-3 flex items-center gap-3"
              >
                <ProviderMark name={recommendation.provider} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {recommendation.provider}
                  </p>
                  <p className="truncate text-xs text-ink-300">
                    {recommendation.name}
                  </p>
                </div>
                <p className="text-right text-lg font-semibold text-white">
                  ${recommendation.price}
                  <span className="block text-[10px] font-medium text-ink-400">
                    /mo
                  </span>
                </p>
              </Link>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-semibold text-ink-400">
                  <span>Recommended</span>
                  <span className="text-white">${bestPrice}/mo</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <m.div
                    initial={reduceMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: currentPct / 100 }}
                    style={{ originX: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full rounded-full bg-gradient-to-r from-brand-400 to-accent-400"
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-ink-400">
                  <span className="inline-flex items-center gap-1">
                    <Minus className="size-3" />
                    Current bill
                  </span>
                  <span>${bill}/mo</span>
                </div>
              </div>

              <Link
                href={`/providers/${recommendation.providerSlug}`}
                className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink-950 transition-colors hover:bg-sand-100"
              >
                See this plan
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          ) : null}

          <p className="text-[10px] leading-4 text-ink-500">
            Estimates use advertised starting prices in our dataset and exclude
            taxes, equipment, and fees. Confirm the final price with the provider.
          </p>
        </div>
      </div>
    </MotionFeatures>
  )
}
