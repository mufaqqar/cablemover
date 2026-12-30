import { cacheLife, cacheTag } from 'next/cache'
import type { State } from '@/lib/sanity/types'
import { getCatalogWithFallback } from '@/lib/wordpress/client'

export async function getStates(): Promise<State[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('location', 'wordpress')

  const { states } = await getCatalogWithFallback()
  return states
}

export async function getStateBySlug(slug: string): Promise<State | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('location', `state:${slug}`, 'wordpress')

  const { states } = await getCatalogWithFallback()
  return states.find((state) => state.slug === slug) ?? null
}
