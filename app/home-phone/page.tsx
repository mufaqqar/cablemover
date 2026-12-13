import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'
import { keywordsFor } from '@/config/keywords'

const title = 'Compare home phone plans & unlimited calling'
const description =
  'Compare unlimited calling, international add-ons, VoIP and landline options, equipment requirements, and bundle discounts for home phone service.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/home-phone' },
  keywords: keywordsFor('homePhone'),
  openGraph: {
    title,
    description,
    url: '/home-phone',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
}

export default function HomePhonePage() {
  return <CategoryPage category="HOME_PHONE" />
}
