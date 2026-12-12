import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'

export const metadata: Metadata = {
  title: 'Compare home phone plans',
  description:
    'Compare unlimited calling, international add-ons, equipment requirements, and bundle discounts for home phone service.',
  alternates: { canonical: '/home-phone' },
}

export default function HomePhonePage() {
  return <CategoryPage category="HOME_PHONE" />
}
