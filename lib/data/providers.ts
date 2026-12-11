import { cacheLife, cacheTag } from 'next/cache'
import { client } from '@/lib/sanity/client'
import {
  providerBySlugQuery,
  providerSlugsQuery,
  providersQuery,
} from '@/lib/sanity/queries'
import type { Provider } from '@/lib/sanity/types'
import { getFallbackProviders } from './fallback'

export async function getProviders(): Promise<Provider[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider')

  if (!client) return getFallbackProviders()

  const providers = await client.fetch<Provider[]>(providersQuery)
  // Keep the site usable against a project that exists but has not been seeded yet.
  return providers.length > 0 ? providers : getFallbackProviders()
}

export async function getProviderBySlug(slug: string): Promise<Provider | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider', `provider:${slug}`)

  if (!client) {
    return getFallbackProviders().find((provider) => provider.slug === slug) ?? null
  }

  const provider = await client.fetch<Provider | null>(providerBySlugQuery, { slug })
  if (provider) return provider

  // An empty dataset means the project is not seeded yet, so reuse the fallback
  // list. If the dataset has content, a missing slug is a genuine 404.
  const providers = await getProviders()
  return providers.find((item) => item.slug === slug) ?? null
}

export async function getProviderSlugs(): Promise<string[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider')

  if (!client) return getFallbackProviders().map((provider) => provider.slug)

  const slugs = await client.fetch<string[]>(providerSlugsQuery)
  if (slugs.length > 0) return slugs

  return getFallbackProviders().map((provider) => provider.slug)
}
