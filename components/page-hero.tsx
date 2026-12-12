import type { ReactNode } from 'react'
import { Breadcrumbs, type BreadcrumbItem } from '@/components/breadcrumbs'
import { cn } from '@/lib/utilities/cn'

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
  side,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  breadcrumbs?: BreadcrumbItem[]
  children?: ReactNode
  side?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden bg-ink-950 pb-16 pt-10 text-white sm:pb-20 sm:pt-12',
        className,
      )}
    >
      <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
      <div
        className="absolute -left-24 top-10 size-80 animate-blob rounded-full bg-brand-500/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -right-20 bottom-0 size-80 animate-blob rounded-full bg-accent-400/15 blur-3xl [animation-delay:-6s]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {breadcrumbs ? (
          <Breadcrumbs items={breadcrumbs} tone="dark" className="mb-8" />
        ) : null}

        <div
          className={cn(
            'grid gap-10',
            side ? 'items-center lg:grid-cols-[1.1fr_0.9fr]' : '',
          )}
        >
          <div className={cn(!side && 'max-w-4xl')}>
            {eyebrow ? (
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-5 max-w-2xl text-base leading-7 text-ink-300 sm:text-lg">
                {description}
              </p>
            ) : null}
            {children ? <div className="mt-8">{children}</div> : null}
          </div>
          {side ? <div>{side}</div> : null}
        </div>
      </div>
    </section>
  )
}
