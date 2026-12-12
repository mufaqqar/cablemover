'use client'

import { Search, X } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { ArticleCard } from '@/components/article-card'
import type {
  ArticleCategorySummary,
  ArticleSummary,
} from '@/lib/articles'
import { cn } from '@/lib/utilities/cn'

export function BlogExplorer({
  articles,
  categories,
}: {
  articles: ArticleSummary[]
  categories: ArticleCategorySummary[]
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())

  const filtered = useMemo(() => {
    return articles.filter((article) => {
      const matchesCategory =
        category === 'all' ||
        article.category.slug === category ||
        article.categories.some((item) => item.slug === category)

      if (!matchesCategory) return false

      if (!deferredQuery) return true

      const haystack = [
        article.title,
        article.excerpt,
        article.category.name,
        ...article.categories.map((item) => item.name),
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(deferredQuery)
    })
  }, [articles, category, deferredQuery])

  return (
    <div>
      <div className="rounded-3xl border border-ink-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="blog-search" className="sr-only">
              Search guides
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
            <input
              id="blog-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides, topics, or providers"
              className="h-11 w-full rounded-full border border-ink-200 bg-sand-50 pl-11 pr-11 text-sm text-ink-950 outline-none transition-colors placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-500/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <p className="text-xs font-medium text-ink-500">
            <span className="font-semibold text-ink-950">{filtered.length}</span>{' '}
            {filtered.length === 1 ? 'guide' : 'guides'}
            {category !== 'all'
              ? ` in ${categories.find((item) => item.slug === category)?.name ?? category}`
              : ''}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-200/70 pt-4">
          <button
            type="button"
            onClick={() => setCategory('all')}
            aria-pressed={category === 'all'}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
              category === 'all'
                ? 'bg-ink-950 text-white'
                : 'bg-sand-100 text-ink-600 hover:bg-ink-100 hover:text-ink-950',
            )}
          >
            All guides
          </button>
          {categories.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setCategory(item.slug)}
              aria-pressed={category === item.slug}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                category === item.slug
                  ? 'bg-ink-950 text-white'
                  : 'bg-sand-100 text-ink-600 hover:bg-ink-100 hover:text-ink-950',
              )}
            >
              {item.name}
              <span
                className={cn(
                  'text-[10px] font-bold',
                  category === item.slug ? 'text-ink-300' : 'text-ink-400',
                )}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-ink-300 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-ink-950">
            No guides match that search.
          </p>
          <p className="mt-2 text-sm text-ink-600">
            Try a shorter phrase or switch back to all guides.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('all')
            }}
            className="mt-5 rounded-full bg-ink-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  )
}
