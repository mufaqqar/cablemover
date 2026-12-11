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
  return client.fetch<Provider[]>(providersQuery)
}

export async function getProviderBySlug(slug: string): Promise<Provider | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider', `provider:${slug}`)

  if (!client) {
    return getFallbackProviders().find((provider) => provider.slug === slug) ?? null
  }
  return client.fetch<Provider | null>(providerBySlugQuery, { slug })
}

export async function getProviderSlugs(): Promise<string[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider')

  if (!client) return getFallbackProviders().map((provider) => provider.slug)
  return client.fetch<string[]>(providerSlugsQuery)
}
