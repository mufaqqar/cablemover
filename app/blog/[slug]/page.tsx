import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  ListTree,
  RefreshCw,
} from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleCard } from '@/components/article-card'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { CtaBand } from '@/components/cta-band'
import { Disclaimer } from '@/components/disclaimer'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { absoluteUrl, siteConfig } from '@/config/site'
import {
  articleDate,
  getArticleBySlug,
  getArticleSlugs,
  getRelatedArticles,
  toArticleSummary,
  type Article,
} from '@/lib/articles'
import {
  defaultSocialImage,
  seoDescription,
  seoTitle,
  socialImages,
} from '@/lib/seo/meta'
import {
  articleSchema,
  breadcrumbSchema,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { formatDate } from '@/lib/utilities/format'
import { cn } from '@/lib/utilities/cn'

type ArticlePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = await getArticleSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticleBySlug(slug)

  if (!article) return {}

  const url = absoluteUrl(`/blog/${article.slug}`)
  const images = socialImages(article.image)
  const title = article.seoTitle
    ? article.seoTitle
    : seoTitle(article.title)
  const description = article.seoDescription
    ? seoDescription(article.seoDescription)
    : seoDescription(article.excerpt)

  return {
    title: { absolute: title },
    description,
    keywords: [
      ...article.categories.map((category) => category.name),
      'moving',
      'home services',
      'provider comparison',
    ],
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      siteName: siteConfig.name,
      publishedTime: article.date,
      modifiedTime: article.modified,
      section: article.category.name,
      tags: article.categories.map((category) => category.name),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.map((item) => item.url),
    },
  }
}

function buildTableOfContents(article: Article) {
  const primary = article.headings.filter((heading) => heading.level <= 3)
  const source = primary.length >= 3 ? primary : article.headings
  return source.slice(0, 14)
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const article = await getArticleBySlug(slug)

  if (!article) notFound()

  const relatedArticles = await getRelatedArticles(article, 3)
  const related = relatedArticles.map(toArticleSummary)
  const toc = buildTableOfContents(article)
  const published = articleDate(article.date)
  const updated = articleDate(article.modified)
  const showUpdated = updated.getTime() - published.getTime() > 86_400_000
  const path = `/blog/${article.slug}`

  const breadcrumb = [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/blog' },
    { name: article.title, path },
  ]

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path,
            name: article.title,
            description: article.excerpt,
            type: 'WebPage',
            breadcrumb,
            primaryImage: article.image ? absoluteUrl(article.image) : undefined,
            datePublished: published.toISOString(),
            dateModified: updated.toISOString(),
            keywords: [
              article.title,
              ...article.categories.map((category) => category.name),
              'internet comparison',
              'moving checklist',
            ],
            speakable: ['.article-prose h2', '.article-prose h3', '.article-prose p'],
          }),
          breadcrumbSchema(path, breadcrumb),
          articleSchema({
            path,
            headline: article.title,
            description: article.excerpt,
            image: article.image ? absoluteUrl(article.image) : undefined,
            datePublished: published.toISOString(),
            dateModified: updated.toISOString(),
            wordCount: article.wordCount,
            section: article.category.name,
            authorName: `${siteConfig.name} Editorial Team`,
          }),
        ])}
      />

      <section className="relative isolate overflow-hidden bg-ink-950 pb-14 pt-10 text-white sm:pb-16 sm:pt-12">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div
          className="absolute -left-24 top-10 size-80 animate-blob rounded-full glow-brand"
          aria-hidden="true"
        />
        <div
          className="absolute -right-20 bottom-0 size-80 animate-blob rounded-full glow-accent [animation-delay:-6s]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Guides', href: '/blog' },
              { label: article.category.name },
            ]}
            tone="dark"
            className="mb-8"
          />

          <div className="max-w-4xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
              <BookOpen className="size-4" />
              {article.category.name}
            </p>
            <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              {article.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-ink-300 sm:text-lg">
              {article.excerpt}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium text-ink-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4 text-brand-300" />
                {formatDate(article.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-4 text-brand-300" />
                {article.readingTime} min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="size-4 text-brand-300" />
                {article.wordCount.toLocaleString('en-US')} words
              </span>
              {showUpdated ? (
                <span className="inline-flex items-center gap-1.5">
                  <RefreshCw className="size-4 text-brand-300" />
                  Updated {formatDate(article.modified)}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
          <article className="min-w-0">
            {article.image ? (
              <figure className="relative mb-10 overflow-hidden rounded-3xl bg-ink-100 shadow-soft">
                <div className="relative aspect-[16/9]">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    priority
                    sizes="(min-width: 1024px) 820px, 100vw"
                    className="object-cover"
                  />
                </div>
              </figure>
            ) : null}

            {toc.length > 2 ? (
              <details className="mb-8 rounded-2xl border border-ink-200/80 bg-white p-4 shadow-sm lg:hidden">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink-950">
                  <ListTree className="size-4 text-brand-700" />
                  In this guide
                </summary>
                <ol className="mt-3 space-y-2 border-t border-ink-200/70 pt-3">
                  {toc.map((heading) => (
                    <li
                      key={heading.id}
                      className={cn(
                        'text-sm leading-5',
                        heading.level >= 4 && 'pl-3',
                      )}
                    >
                      <a
                        href={`#${heading.id}`}
                        className="text-ink-600 transition-colors hover:text-brand-800"
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            <div
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            <Disclaimer className="mt-10">
              This guide is provided for general comparison and educational
              purposes. Pricing, speeds, availability, and offers change
              frequently. Confirm current details directly with the provider
              before signing up.
            </Disclaimer>

            <div className="mt-8 flex flex-col gap-3 border-t border-ink-200/70 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink-700 transition-colors hover:text-ink-950"
              >
                <ArrowLeft className="size-4" />
                Back to all guides
              </Link>
              <ButtonLink href="/search" size="md">
                Compare providers by ZIP
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4">
              {toc.length > 2 ? (
                <nav
                  aria-label="On this page"
                  className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm"
                >
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-500">
                    <ListTree className="size-4 text-brand-700" />
                    On this page
                  </p>
                  <ol className="mt-4 space-y-2.5">
                    {toc.map((heading) => (
                      <li
                        key={heading.id}
                        className={cn(
                          'text-sm leading-5',
                          heading.level >= 4 && 'pl-3',
                          heading.level === 3 && 'pl-1.5',
                        )}
                      >
                        <a
                          href={`#${heading.id}`}
                          className="text-ink-600 transition-colors hover:text-brand-800"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}

              <div className="rounded-2xl bg-ink-950 p-5 text-white shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">
                  Compare your options
                </p>
                <p className="mt-2 text-lg font-semibold leading-snug">
                  See what is available at your address.
                </p>
                <p className="mt-2 text-xs leading-5 text-ink-300">
                  Enter a ZIP code to compare providers, starting prices, and
                  plan details in your area.
                </p>
                <ButtonLink
                  href="/search"
                  variant="white"
                  size="sm"
                  className="mt-4 w-full"
                >
                  Search by ZIP
                  <ArrowRight className="size-3.5" />
                </ButtonLink>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="border-y border-ink-200/70 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <SectionHeading
              eyebrow="Keep reading"
              title="Related guides"
              description="More plain-English advice for comparing, setting up, and saving on the services in your home."
              action={{ label: 'All guides', href: '/blog' }}
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={item.slug} article={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <CtaBand
          eyebrow="Put the guide to work"
          title="Ready to compare real plans?"
          description="Guides help you ask better questions. A ZIP search gives you local answers — providers, starting prices, and the plan details that matter."
        />
      </section>
    </>
  )
}
