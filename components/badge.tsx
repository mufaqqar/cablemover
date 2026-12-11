import type { ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

export type BadgeTone =
  | 'neutral'
  | 'brand'
  | 'accent'
  | 'dark'
  | 'outline'
  | 'positive'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-sand-200/80 text-ink-700',
  brand: 'bg-brand-100 text-brand-800',
  accent: 'bg-accent-100 text-accent-700',
  dark: 'bg-ink-950 text-white',
  outline: 'bg-transparent text-ink-600 ring-1 ring-inset ring-ink-200',
  positive: 'bg-emerald-100 text-emerald-800',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
