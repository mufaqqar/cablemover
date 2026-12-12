import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock3,
  Headphones,
  ShieldCheck,
  Tv,
  Wifi,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { ArticleSummary } from '@/lib/articles'
import { formatDate } from '@/lib/utilities/format'
import { cn } from '@/lib/utilities/cn'

const categoryStyles: Record<
  string,
  { icon: typeof Wifi; gradient: string; badge: string }
> = {
  internet: {
    icon: Wifi,
    gradient: 'from-brand-500 via-brand-700 to-ink-950',
    badge: 'bg-brand-100 text-brand-800',
  },
  tv: {
    icon: Tv,
    gradient: 'from-violet-500 via-violet-700 to-ink-950',
    badge: 'bg-violet-100 text-violet-800',
  },
  'home-security': {
    icon: ShieldCheck,
    gradient: 'from-amber-400 via-amber-600 to-ink-950',
    badge: 'bg-amber-100 text-amber-800',
  },
  accessories: {
    icon: Headphones,
    gradient: 'from-sky-500 via-sky-700 to-ink-950',
    badge: 'bg-sky-100 text-sky-800',
  },
  accecories: {
    icon: Headphones,
    gradient: 'from-sky-500 via-sky-700 to-ink-950',
    badge: 'bg-sky-100 text-sky-800',
  },
}

function styleFor(category: string) {
  return (
    categoryStyles[category] ?? {
      icon: BookOpen,
      gradient: 'from-ink-600 via-ink-800 to-ink-950',
      badge: 'bg-sand-200 text-ink-800',
    }
  )
}

export function ArticleCard({
  article,
  featured = false,
  className,
}: {
  article: ArticleSummary
  featured?: boolean
  className?: string
}) {
  const style = styleFor(article.category.slug)
  const Icon = style.icon

  return (
    <Link
      href={`/blog/${article.slug}`}
      className={cn(
        'card-hover group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-200/80 bg-white shadow-sm hover:border-brand-300 hover:shadow-card',
        featured && 'sm:grid sm:grid-cols-[1.05fr_0.95fr]',
        className,
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden bg-ink-950',
          featured ? 'aspect-[16/10] sm:aspect-auto sm:min-h-72' : 'aspect-[16/9]',
        )}
      >
        {article.image ? (
          <Image
            src={article.image}
            alt={article.title}
            fill
            sizes={
              featured
                ? '(min-width: 1024px) 640px, (min-width: 640px) 50vw, 100vw'
                : '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw'
            }
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div
            className={cn(
              'absolute inset-0 grid place-items-center bg-gradient-to-br',
              style.gradient,
            )}
          >
            <div className="absolute inset-0 bg-grid opacity-40" aria-hidden="true" />
            <Icon className="relative size-16 text-white/20" strokeWidth={1.2} />
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent"
          aria-hidden="true"
        />
        <span
          className={cn(
            'absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] shadow-sm',
            style.badge,
          )}
        >
          <Icon className="size-3" />
          {article.category.name}
        </span>
      </div>

      <div
        className={cn(
          'flex flex-1 flex-col p-5 sm:p-6',
          featured && 'sm:justify-center sm:p-7 lg:p-9',
        )}
      >
        <h3
          className={cn(
            'text-balance font-semibold tracking-tight text-ink-950 transition-colors group-hover:text-brand-800',
            featured ? 'text-2xl sm:text-3xl' : 'text-lg',
          )}
        >
          {article.title}
        </h3>
        <p
          className={cn(
            'mt-2 text-sm leading-6 text-ink-600',
            featured ? 'line-clamp-3 sm:text-base sm:leading-7' : 'line-clamp-2',
          )}
        >
          {article.excerpt}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-xs font-medium text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-ink-400" />
            {formatDate(article.date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5 text-ink-400" />
            {article.readingTime} min read
          </span>
          <span className="ml-auto inline-flex items-center gap-1 font-semibold text-brand-700">
            Read
            <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
