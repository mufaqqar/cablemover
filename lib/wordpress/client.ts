import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'
import { getFallbackFaqs } from '@/lib/data/fallback'
import { getFallbackProviders, getFallbackStates } from '@/lib/data/fallback'
import type { Faq, Provider, State } from '@/lib/sanity/types'
import type { Article } from '@/lib/articles'
import { mapWpArticles, mapWpCatalog } from './mappers'
import type { WpCatalog, WpArticle } from './types'

/**
 * WordPress GraphQL endpoint. The project's .env currently uses the
 * `WORLDPRESS_API` spelling, so we accept both that and the canonical
 * `WORDPRESS_API` / `NEXT_PUBLIC_WORDPRESS_API` names.
 */
export const wordpressEndpoint =
  process.env.WORDPRESS_API ||
  process.env.WORLDPRESS_API ||
  process.env.NEXT_PUBLIC_WORDPRESS_API ||
  ''

const authToken =
  process.env.WORDPRESS_API_TOKEN ||
  process.env.WPGRAPHQL_AUTH_TOKEN ||
  ''

async function wpQuery<T>(query: string, tags: string[]): Promise<T | null> {
  if (!wordpressEndpoint) return null

  try {
    const response = await fetch(wordpressEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ query }),
      next: { revalidate: 3600, tags },
    })

    if (!response.ok) {
      console.warn(`[wordpress] GraphQL returned HTTP ${response.status}`)
      return null
    }

    const payload = (await response.json()) as {
      data?: T
      errors?: { message: string }[]
    }

    if (payload.errors?.length) {
      console.warn('[wordpress] GraphQL errors:', payload.errors.map((e) => e.message).join('; '))
      return null
    }

    return payload.data ?? null
  } catch (error) {
    console.warn('[wordpress] GraphQL request failed:', error)
    return null
  }
}

/** Fetch and parse the plugin's normalized catalog (providers, plans, locations, FAQs). */
export async function getWpCatalog(): Promise<{
  providers: Provider[]
  states: State[]
  faqs: Faq[]
} | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('wordpress', 'wordpress:catalog')

  const data = await wpQuery<{ cmCatalog?: string }>(
    'query CableMoverCatalog { cmCatalog }',
    ['wordpress', 'wordpress:catalog'],
  )

  if (!data?.cmCatalog) return null

  try {
    const parsed = JSON.parse(data.cmCatalog) as WpCatalog
    if (!parsed.providers?.length && !parsed.states?.length) return null
    return mapWpCatalog(parsed)
  } catch (error) {
    console.warn('[wordpress] Could not parse cmCatalog JSON:', error)
    return null
  }
}

/** Fetch and parse WordPress blog posts into the site's Article shape. */
export async function getWpArticles(): Promise<Article[] | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('wordpress', 'wordpress:articles')

  const data = await wpQuery<{ cmArticles?: string }>(
    'query CableMoverArticles { cmArticles }',
    ['wordpress', 'wordpress:articles'],
  )

  if (!data?.cmArticles) return null

  try {
    const parsed = JSON.parse(data.cmArticles) as WpArticle[]
    if (!Array.isArray(parsed) || parsed.length === 0) return null
    return mapWpArticles(parsed)
  } catch (error) {
    console.warn('[wordpress] Could not parse cmArticles JSON:', error)
    return null
  }
}

/** Catalog with graceful fallback to the local JSON seed during migration. */
export async function getCatalogWithFallback(): Promise<{
  providers: Provider[]
  states: State[]
  faqs: Faq[]
  source: 'wordpress' | 'json'
}> {
  const wp = await getWpCatalog()
  if (wp && wp.providers.length > 0 && wp.states.length > 0) {
    return { ...wp, source: 'wordpress' }
  }

  return {
    providers: getFallbackProviders(),
    states: getFallbackStates(),
    faqs: getFallbackFaqs(),
    source: 'json',
  }
}
