import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'

export const metadata: Metadata = {
  title: 'Compare internet providers by ZIP',
  description:
    'Compare fiber, cable, 5G, and satellite internet plans by ZIP code. See speeds, data allowances, equipment fees, and the price after the promo.',
  alternates: { canonical: '/internet' },
}

export default function InternetPage() {
  return <CategoryPage category="INTERNET" />
}
