import { cacheLife } from 'next/cache'
import type { MetadataRoute } from 'next'
import {
  absoluteUrl,
  categoryContent,
  categoryOrder,
  siteConfig,
} from '@/config/site'
import { getArticles } from '@/lib/articles'
import { getProviders, getStates } from '@/lib/data'
import { toProviderSummary } from '@/lib/catalog'

const baseUrl = siteConfig.url.replace(/\/$/, '')

export async function generateSitemaps() {
  return [{ id: 'pages' }, { id: 'blog' }, { id: 'providers' }, { id: 'zipcodes' }]
}

async function getLastModified() {
  'use cache'
  cacheLife('days')
  return new Date()
}

export default async function sitemap(props: {
  id: Promise<string>
}): Promise<MetadataRoute.Sitemap> {
  const id = await props.id
  const [providers, states, articles, lastModified] = await Promise.all([
    getProviders(),
    getStates(),
    getArticles(),
    getLastModified(),
  ])

  switch (id) {
    case 'pages': {
      const staticRoutes: MetadataRoute.Sitemap = [
        { url: `${baseUrl}/`, lastModified, priority: 1, changeFrequency: 'weekly' },
        { url: `${baseUrl}/providers`, lastModified, priority: 0.9, changeFrequency: 'weekly' },
        { url: `${baseUrl}/locations`, lastModified, priority: 0.8, changeFrequency: 'weekly' },
        { url: `${baseUrl}/blog`, lastModified, priority: 0.8, changeFrequency: 'weekly' },
        { url: `${baseUrl}/speed-test`, lastModified, priority: 0.6, changeFrequency: 'monthly' },
        {
          url: `${baseUrl}/wifi-coverage-calculator`,
          lastModified,
          priority: 0.6,
          changeFrequency: 'monthly',
        },
        {
          url: `${baseUrl}/data-usage-calculator`,
          lastModified,
          priority: 0.6,
          changeFrequency: 'monthly',
        },
        { url: `${baseUrl}/about`, lastModified, priority: 0.4, changeFrequency: 'monthly' },
        { url: `${baseUrl}/privacy`, lastModified, priority: 0.2, changeFrequency: 'yearly' },
      ]

      const categoryRoutes: MetadataRoute.Sitemap = categoryOrder.map((category) => ({
        url: `${baseUrl}/${categoryContent[category].slug}`,
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.9,
      }))

      const stateRoutes: MetadataRoute.Sitemap = states.map((state) => ({
        url: `${baseUrl}/locations/${state.slug}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.6,
      }))

      return [...staticRoutes, ...categoryRoutes, ...stateRoutes]
    }

    case 'blog': {
      return articles.map((article) => {
        const modified = new Date(article.modified)
        return {
          url: `${baseUrl}/blog/${article.slug}`,
          lastModified: Number.isNaN(modified.getTime()) ? lastModified : modified,
          changeFrequency: 'monthly',
          priority: 0.7,
          images: article.image ? [absoluteUrl(article.image)] : undefined,
        }
      })
    }

    case 'providers': {
      return providers.map(toProviderSummary).map((provider) => ({
        url: `${baseUrl}/providers/${provider.slug}`,
        lastModified,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))
    }

    case 'zipcodes': {
      return states.flatMap((state) =>
        state.cities.flatMap((city) =>
          city.zipCodes.map((zip) => ({
            url: `${baseUrl}/zip/${zip.code}`,
            lastModified,
            changeFrequency: 'monthly' as const,
            priority: 0.5,
          })),
        ),
      )
    }

    default:
      return []
  }
}
