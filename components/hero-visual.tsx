'use client'

import { BadgeCheck, Check, SignalHigh, Zap } from 'lucide-react'
import { m } from 'motion/react'
import { MotionFeatures } from '@/components/motion-features'
import { ProviderMark } from '@/components/provider-mark'
import { usePrefersReducedMotion } from '@/components/use-prefers-reduced-motion'

type HeroProvider = {
  name: string
  price: number | null
  highlight: string
}

export function HeroVisual({
  providers,
  bestPrice,
  maxSpeedLabel,
}: {
  providers: HeroProvider[]
  bestPrice: number | null
  maxSpeedLabel: string
}) {
  const reduceMotion = usePrefersReducedMotion()
  const top = providers[0]
  const rest = providers.slice(1, 4)

  const float = (offset: number) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, -10, 0] },
          transition: {
            duration: 7 + offset,
            repeat: Infinity,
            ease: 'easeInOut' as const,
            delay: offset * 0.4,
          },
        }

  return (
    <MotionFeatures>
      <div className="relative mx-auto w-full max-w-[440px]">
        <div
          className="absolute -left-10 top-16 size-48 rounded-full bg-brand-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -right-8 bottom-8 size-56 rounded-full bg-accent-400/20 blur-3xl"
          aria-hidden="true"
        />

        {/* Main offer card */}
        <m.div
          initial={reduceMotion ? false : { y: 18, rotate: -0.8 }}
          animate={{ y: 0, rotate: -1.5 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="relative z-10 rounded-[28px] border border-white/15 bg-white/[0.97] p-5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.65)] sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-500">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Top match · 77001
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-ink-950 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
              <Zap className="size-3 text-accent-300" />
              Fast
            </span>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <ProviderMark name={top?.name ?? 'Xfinity'} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold tracking-tight text-ink-950">
                {top?.name ?? 'Xfinity'}
              </p>
              <p className="truncate text-xs font-medium text-ink-500">
                {top?.highlight ?? 'Fiber + cable internet'}
              </p>
            </div>
            <BadgeCheck className="ml-auto size-6 shrink-0 text-brand-600" />
          </div>

          <div className="mt-5 flex items-end justify-between gap-4 rounded-2xl bg-sand-100 p-4 ring-1 ring-inset ring-ink-950/5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Starting at
              </p>
              <p className="mt-0.5 text-4xl font-semibold tracking-tight text-ink-950">
                ${bestPrice ?? 30}
                <span className="text-base font-medium text-ink-500">/mo</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Up to
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-lg font-semibold text-brand-700">
                <SignalHigh className="size-4" />
                {maxSpeedLabel}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-ink-500">
              <span>Download speed</span>
              <span className="text-ink-950">{maxSpeedLabel}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100">
              <m.div
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.3, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
                style={{ originX: 0 }}
                className="h-full w-[88%] rounded-full bg-gradient-to-r from-brand-500 via-brand-400 to-accent-400"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {['Unlimited data', 'No contract', 'Free setup'].map((item) => (
              <span
                key={item}
                className="inline-flex items-center justify-center gap-1 rounded-full bg-white px-2 py-1.5 text-[10px] font-semibold text-ink-700 ring-1 ring-inset ring-ink-200"
              >
                <Check className="size-3 text-brand-600" />
                {item}
              </span>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-ink-100 pt-4">
            <div className="flex -space-x-2">
              {rest.map((provider) => (
                <ProviderMark
                  key={provider.name}
                  name={provider.name}
                  size="sm"
                  className="ring-2 ring-white"
                />
              ))}
            </div>
            <p className="text-[11px] font-medium leading-4 text-ink-500">
              <span className="font-semibold text-ink-950">
                {providers.length} providers
              </span>{' '}
              shown in this comparison
            </p>
          </div>
        </m.div>

        {/* Floating price-clarity card */}
        <m.div
          {...float(0)}
          className="absolute -left-4 bottom-6 z-20 hidden items-center gap-3 rounded-2xl border border-white/15 bg-ink-950/95 px-4 py-3 shadow-xl backdrop-blur sm:flex"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-brand-400/15 text-brand-300">
            <BadgeCheck className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
              Price details
            </p>
            <p className="text-sm font-semibold text-white">
              Promo &amp; post-promo rates
            </p>
          </div>
        </m.div>

        {/* Floating availability card */}
        <m.div
          {...float(1)}
          className="absolute -right-3 top-4 z-20 hidden items-center gap-2 rounded-2xl border border-white/15 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:flex"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-accent-100 text-accent-600">
            <Zap className="size-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
              Move-in ready
            </p>
            <p className="text-xs font-semibold text-ink-950">
              Same-week installs
            </p>
          </div>
        </m.div>
      </div>
    </MotionFeatures>
  )
}
