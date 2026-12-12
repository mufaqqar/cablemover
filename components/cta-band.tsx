import type { ReactNode } from 'react'
import { ZipSearchForm } from '@/components/zip-search-form'
import { cn } from '@/lib/utilities/cn'

export function CtaBand({
  eyebrow = 'Start with your address',
  title,
  description,
  className,
  children,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-4xl bg-ink-950 px-6 py-10 shadow-soft sm:px-10 sm:py-12 lg:px-14',
        className,
      )}
    >
      <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
      <div
        className="absolute -right-24 -top-24 size-72 rounded-full bg-brand-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-32 left-1/3 size-72 rounded-full bg-accent-400/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
            {eyebrow}
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 max-w-xl text-sm leading-6 text-ink-300">
              {description}
            </p>
          ) : null}
          {children}
        </div>
        <div className="rounded-3xl bg-white/5 p-4 ring-1 ring-inset ring-white/10 sm:p-5">
          <p className="mb-3 text-sm font-semibold text-white">
            See what&apos;s available at your address
          </p>
          <ZipSearchForm variant="panel" />
          <p className="mt-2 text-[11px] leading-5 text-ink-400">
            No account needed. We only use your location to show providers and
            plans in your area.
          </p>
        </div>
      </div>
    </section>
  )
}
