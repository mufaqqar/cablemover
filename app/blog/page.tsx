import { socialImages } from '@/lib/seo/meta'
import { ArrowRight, BookOpen, Clock3, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArticleCard } from '@/components/article-card'
import { BlogExplorer } from '@/components/blog-explorer'
import { CtaBand } from '@/components/cta-band'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { StructuredData } from '@/components/structured-data'
import { ButtonLink } from '@/components/ui/button'
import { keywordsFor } from '@/config/keywords'
import { absoluteUrl } from '@/config/site'
import {
  getArticleCategories,
  getArticles,
  toArticleSummary,
} from '@/lib/articles'
import {
  breadcrumbSchema,
  itemListSchema,
  pageUrl,
  schemaGraph,
  webPageSchema,
} from '@/lib/seo/schema'
import { formatDate } from '@/lib/utilities/format'

export const metadata: Metadata = {
  title: 'Guides & articles',
  description:
    'Practical guides to internet, TV, home phone, and home security. Learn how to decode pricing, fix slow Wi-Fi, compare providers, and plan a move.',
  alternates: { canonical: '/blog' },
  keywords: keywordsFor('blog'),
  openGraph: {
    title: 'CableMover guides & articles',
    description:
      'Practical guides to internet, TV, home phone, and home security from the CableMover team.',
    url: absoluteUrl('/blog'),
    type: 'website',
  
      images: socialImages(),
    },
}

export default async function BlogPage() {
  const [articles, categories] = await Promise.all([
    getArticles(),
    getArticleCategories(),
  ])
  const featured = articles[0]
  const summaries = articles.map(toArticleSummary)

  const pagePath = '/blog'
  const breadcrumb = [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: pagePath },
  ]

  return (
    <>
      <StructuredData
        data={schemaGraph([
          webPageSchema({
            path: pagePath,
            name: 'CableMover guides & articles',
            description:
              'Practical guides to internet, TV, home phone, and home security. Learn how to decode pricing, fix slow Wi-Fi, compare providers, and plan a move.',
            type: 'CollectionPage',
            breadcrumb,
            keywords: keywordsFor('blog'),
          }),
          breadcrumbSchema(pagePath, breadcrumb),
          itemListSchema({
            path: pagePath,
            name: 'CableMover guides',
            description:
              'Plain-English guides to internet, TV, home phone, home security, and moving.',
            items: summaries.map((article) => ({
              name: article.title,
              path: `/blog/${article.slug}`,
              description: article.excerpt,
              image: article.image ? absoluteUrl(article.image) : undefined,
            })),
          }),
          {
            '@type': 'Blog',
            '@id': `${pageUrl(pagePath)}#blog`,
            name: 'CableMover Journal',
            url: pageUrl(pagePath),
            description:
              'Plain-English explainers, money-saving tactics, and practical setup guides for home services.',
            isPartOf: { '@id': `${pageUrl('/')}#website` },
            publisher: { '@id': `${pageUrl('/')}#organization` },
            blogPost: summaries.map((article) => ({
              '@type': 'BlogPosting',
              headline: article.title,
              url: pageUrl(`/blog/${article.slug}`),
              description: article.excerpt,
              image: article.image ? absoluteUrl(article.image) : undefined,
              datePublished: article.date,
            })),
          },
        ])}
      />

      <PageHero
        breadcrumbs={[{ label: 'Guides' }]}
        eyebrow={
          <>
            <BookOpen className="size-4" />
            CableMover Journal
          </>
        }
        title={
          <>
            Guides for a <span className="text-gradient">smarter move.</span>
          </>
        }
        description="Plain-English explainers, money-saving tactics, and practical setup guides for the services that make a home run. No jargon, no hype — just the details that matter."
        side={
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Start here
            </p>
            {featured ? (
              <Link href={`/blog/${featured.slug}`} className="group mt-3 block">
                <p className="text-lg font-semibold leading-snug text-white transition-colors group-hover:text-brand-200">
                  {featured.title}
                </p>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink-300">
                  {featured.excerpt}
                </p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300">
                  <Clock3 className="size-3.5" />
                  {featured.readingTime} min read
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </p>
              </Link>
            ) : null}
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Guides
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {articles.length}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Topics
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-white">
                  {categories.length}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                  Latest
                </dt>
                <dd className="mt-0.5 text-xs font-semibold text-white">
                  {featured ? formatDate(featured.date) : '—'}
                </dd>
              </div>
            </dl>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {['Pricing decoded', 'Wi-Fi fixes', 'Moving checklists', 'Provider comparisons'].map(
            (item) => (
              <span
                key={item}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink-200"
              >
                {item}
              </span>
            ),
          )}
        </div>
      </PageHero>

      {featured ? (
        <section className="border-b border-ink-200/70 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="Featured guide"
                title="Start with the story behind your bill."
                description="The newest deep dive from the CableMover team."
              />
              <ButtonLink href={`/blog/${featured.slug}`} variant="secondary" size="md">
                Read the guide
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
            <div className="mt-8">
              <ArticleCard article={toArticleSummary(featured)} featured />
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="All guides"
          title="Browse the journal."
          description="Filter by topic or search for a problem you are trying to solve. Every guide is written for real households, not industry insiders."
          action={{ label: 'Compare providers', href: '/providers' }}
        />
        <div className="mt-8">
          <BlogExplorer articles={summaries} categories={categories} />
        </div>
      </section>

      <section className="border-t border-ink-200/70 bg-sand-50">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 rounded-3xl border border-ink-200/80 bg-white p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
                <Sparkles className="size-4" />
                Keep exploring
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
                Ready to compare what is available at your address?
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600">
                Guides help you ask better questions. A ZIP search gives you the
                local answers — providers, starting prices, and plan details.
              </p>
            </div>
            <ButtonLink href="/search" size="lg" className="justify-self-start lg:justify-self-end">
              Search by ZIP
              <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <CtaBand
          eyebrow="Compare with context"
          title="Use the guides. Then check your ZIP."
          description="See the providers and plans that actually serve your new address, with the pricing details most comparison sites leave out."
        />
      </section>
    </>
  )
}
