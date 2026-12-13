import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'
import { keywordsFor } from '@/config/keywords'

const title = 'Compare TV providers & cable TV packages by ZIP'
const description =
  'Compare live TV packages, local channels, sports coverage, DVR storage, and streaming features from providers in your area. Check availability by ZIP code.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/tv' },
  keywords: keywordsFor('tv'),
  openGraph: {
    title,
    description,
    url: '/tv',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
}

export default function TvPage() {
  return <CategoryPage category="TV" />
}
