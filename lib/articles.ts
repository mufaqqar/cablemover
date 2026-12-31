import { cacheLife, cacheTag } from 'next/cache'
import articleData from '@/data/articles.json'
import { getWpArticles } from '@/lib/wordpress/client'

export type ArticleCategory = {
  name: string
  slug: string
}

export type ArticleHeading = {
  id: string
  text: string
  level: number
}

export type Article = {
  id: number
  slug: string
  title: string
  excerpt: string
  content: string
  date: string
  modified: string
  category: ArticleCategory
  categories: ArticleCategory[]
  headings: ArticleHeading[]
  wordCount: number
  readingTime: number
  image: string | null
  sourceUrl: string
  /** Editor-chosen SEO title/description (Yoast), when available. */
  seoTitle?: string | null
  seoDescription?: string | null
}

export type ArticleSummary = Pick<
  Article,
  | 'slug'
  | 'title'
  | 'excerpt'
  | 'date'
  | 'readingTime'
  | 'image'
  | 'category'
  | 'categories'
>

export type ArticleCategorySummary = ArticleCategory & {
  count: number
}

function countArticleWords(content: string): number {
  const text = content
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text ? text.split(' ').length : 0
}

const fallbackArticles = (articleData as unknown as Article[])
  .map((article) => {
    const wordCount =
      article.wordCount > 0
        ? article.wordCount
        : countArticleWords(article.content ?? '')
    return {
      ...article,
      wordCount,
      readingTime:
        article.readingTime > 0
          ? article.readingTime
          : Math.max(1, Math.round(wordCount / 220)),
    }
  })
  .sort((a, b) => b.date.localeCompare(a.date))

/** Articles are read from WordPress posts; the local JSON is the migration fallback. */
export async function getArticles(): Promise<Article[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('wordpress', 'wordpress:articles')

  const wpArticles = await getWpArticles()
  return wpArticles?.length ? wpArticles : fallbackArticles
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const articles = await getArticles()
  return articles.find((article) => article.slug === slug) ?? null
}

export async function getArticleSlugs(): Promise<string[]> {
  const articles = await getArticles()
  return articles.map((article) => article.slug)
}

export async function getArticleCategories(): Promise<ArticleCategorySummary[]> {
  const articles = await getArticles()
  const counts = new Map<string, ArticleCategorySummary>()

  for (const article of articles) {
    for (const category of article.categories.length > 0
      ? article.categories
      : [article.category]) {
      const current = counts.get(category.slug)
      if (current) {
        current.count += 1
      } else {
        counts.set(category.slug, { ...category, count: 1 })
      }
    }
  }

  return [...counts.values()].sort((a, b) => b.count - a.count)
}

export async function getRelatedArticles(
  article: Article,
  limit = 3,
): Promise<Article[]> {
  const articles = await getArticles()
  const categorySlugs = new Set(
    (article.categories.length > 0 ? article.categories : [article.category]).map(
      (category) => category.slug,
    ),
  )

  const sameCategory = articles.filter(
    (item) =>
      item.slug !== article.slug &&
      item.categories.some((category) => categorySlugs.has(category.slug)),
  )

  const remaining = articles.filter(
    (item) => item.slug !== article.slug && !sameCategory.includes(item),
  )

  return [...sameCategory, ...remaining].slice(0, limit)
}

export function toArticleSummary(article: Article): ArticleSummary {
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    date: article.date,
    readingTime: article.readingTime,
    image: article.image,
    category: article.category,
    categories: article.categories,
  }
}

export function articleDate(value: string): Date {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? new Date() : date
}
