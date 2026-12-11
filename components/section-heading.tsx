import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRightIcon } from '@/components/icons'
import { cn } from '@/lib/utilities/cn'

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  tone = 'light',
  className,
  children,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  action?: { label: string; href: string }
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        align === 'center' && 'items-center text-center',
        action && 'sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow ? (
          <p
            className={cn(
              'text-xs font-semibold uppercase tracking-[0.2em]',
              tone === 'dark' ? 'text-brand-300' : 'text-brand-700',
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            'mt-2 text-3xl font-semibold tracking-tight sm:text-4xl',
            tone === 'dark' ? 'text-white' : 'text-ink-950',
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              'mt-3 text-base leading-7',
              tone === 'dark' ? 'text-ink-300' : 'text-ink-600',
            )}
          >
            {description}
          </p>
        ) : null}
        {children}
      </div>
      {action ? (
        <Link
          href={action.href}
          className={cn(
            'group inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
            tone === 'dark'
              ? 'bg-white/10 text-white ring-1 ring-inset ring-white/15 hover:bg-white/15'
              : 'bg-white text-ink-900 ring-1 ring-inset ring-ink-200 hover:bg-sand-100',
          )}
        >
          {action.label}
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  )
}
