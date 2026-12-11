import { cacheLife, cacheTag } from 'next/cache'
import { client } from '@/lib/sanity/client'
import { locationsQuery } from '@/lib/sanity/queries'
import type { State } from '@/lib/sanity/types'
import { getFallbackStates } from './fallback'

export async function getStates(): Promise<State[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('location')

  if (!client) return getFallbackStates()

  const states = await client.fetch<State[]>(locationsQuery)
  // Keep the site usable against a project that exists but has not been seeded yet.
  return states.length > 0 ? states : getFallbackStates()
}

export async function getStateBySlug(slug: string): Promise<State | null> {
  'use cache'
  cacheLife('hours')
  cacheTag('location', `state:${slug}`)

  const states = await getStates()
  return states.find((state) => state.slug === slug) ?? null
}
