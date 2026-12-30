import { cacheLife, cacheTag } from 'next/cache'
import type { Provider } from '@/lib/sanity/types'
import { getCatalogWithFallback } from '@/lib/wordpress/client'

export async function getProviders(): Promise<Provider[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider', 'wordpress')

  const { providers } = await getCatalogWithFallback()
  return providers
}

export async function getProviderBySlug(slug: string): Promise<Provider | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider', `provider:${slug}`, 'wordpress')

  const { providers } = await getCatalogWithFallback()
  return providers.find((provider) => provider.slug === slug) ?? null
}

export async function getProviderSlugs(): Promise<string[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('provider', 'wordpress')

  const { providers } = await getCatalogWithFallback()
  return providers.map((provider) => provider.slug)
}
