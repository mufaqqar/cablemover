import { cn } from '@/lib/utilities/cn'

export function Logo({
  variant = 'light',
  className,
}: {
  variant?: 'light' | 'dark'
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="relative grid size-10 place-items-center rounded-[14px] bg-ink-950 shadow-sm ring-1 ring-inset ring-white/10">
        <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
          <g
            fill="none"
            stroke="#6ee7d0"
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <path d="M9 12.5a7.5 7.5 0 0 1 0 7" />
            <path d="M13.5 9.5a12.5 12.5 0 0 1 0 13" />
            <path d="M18 6.5a17.5 17.5 0 0 1 0 19" />
          </g>
          <circle cx="24.5" cy="16" r="2.4" fill="#fbbf24" />
        </svg>
      </span>
      <span
        className={cn(
          'text-[19px] font-semibold tracking-tight',
          variant === 'dark' ? 'text-white' : 'text-ink-950',
        )}
      >
        Cable
        <span
          className={variant === 'dark' ? 'text-brand-300' : 'text-brand-700'}
        >
          Mover
        </span>
      </span>
    </span>
  )
}
