import { cacheLife, cacheTag } from 'next/cache'
import type { Faq } from '@/lib/sanity/types'
import { getCatalogWithFallback } from '@/lib/wordpress/client'

export async function getFaqs(): Promise<Faq[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('faq', 'wordpress')

  const { faqs } = await getCatalogWithFallback()
  return faqs
}
