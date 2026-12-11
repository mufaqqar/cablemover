import { cacheLife, cacheTag } from 'next/cache'
import { client } from '@/lib/sanity/client'
import { faqsQuery } from '@/lib/sanity/queries'
import type { Faq } from '@/lib/sanity/types'
import { getFallbackFaqs } from './fallback'

export async function getFaqs(): Promise<Faq[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('faq')

  if (!client) return getFallbackFaqs()
  return client.fetch<Faq[]>(faqsQuery)
}
