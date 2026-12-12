import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'

export const metadata: Metadata = {
  title: 'Compare home security providers',
  description:
    'Compare professional monitoring, self-monitoring, cameras, sensors, and smart-home integration from home security providers.',
  alternates: { canonical: '/home-security' },
}

export default function HomeSecurityPage() {
  return <CategoryPage category="HOME_SECURITY" />
}
