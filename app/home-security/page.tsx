import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'
import { keywordsFor } from '@/config/keywords'

const title = 'Compare home security systems & monitoring plans'
const description =
  'Compare professional and self-monitoring home security plans, cameras, door and motion sensors, smart-home integration, and contract terms.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/home-security' },
  keywords: keywordsFor('homeSecurity'),
  openGraph: {
    title,
    description,
    url: '/home-security',
    type: 'website',
  
      images: socialImages(),
    },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  
      images: [defaultSocialImage],
    },
}

export default function HomeSecurityPage() {
  return <CategoryPage category="HOME_SECURITY" />
}
