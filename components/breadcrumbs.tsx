import Link from 'next/link'
import { ChevronRightIcon } from '@/components/icons'
import { cn } from '@/lib/utilities/cn'

export type BreadcrumbItem = {
  label: string
  href?: string
}

export function Breadcrumbs({
  items,
  tone = 'light',
  className,
}: {
  items: BreadcrumbItem[]
  tone?: 'light' | 'dark'
  className?: string
}) {
  return (
    <nav aria-label="Breadcrumb" className={cn('min-w-0', className)}>
      <ol
        className={cn(
          'flex flex-wrap items-center gap-1 text-xs font-medium',
          tone === 'dark' ? 'text-ink-400' : 'text-ink-500',
        )}
      >
        <li>
          <Link
            href="/"
            className={cn(
              'rounded transition-colors',
              tone === 'dark' ? 'hover:text-white' : 'hover:text-ink-950',
            )}
          >
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
              <ChevronRightIcon className="size-3.5 shrink-0 opacity-60" />
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={cn(
                    'rounded transition-colors',
                    tone === 'dark' ? 'hover:text-white' : 'hover:text-ink-950',
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    'truncate',
                    tone === 'dark' ? 'text-white' : 'text-ink-900',
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
