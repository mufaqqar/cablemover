import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'

export const metadata: Metadata = {
  title: 'Compare TV providers & live TV packages',
  description:
    'Compare live TV packages, local channels, sports coverage, DVR storage, and streaming features from providers in your area.',
  alternates: { canonical: '/tv' },
}

export default function TvPage() {
  return <CategoryPage category="TV" />
}
