import { defaultSocialImage, socialImages } from '@/lib/seo/meta'
import type { Metadata } from 'next'
import { CategoryPage } from '@/components/category-page'
import { keywordsFor } from '@/config/keywords'

const title = 'Compare internet providers by ZIP code'
const description =
  'Compare fiber, cable, 5G, and satellite internet plans by ZIP code. See speeds, data allowances, equipment fees, contract terms, and the price after the promo.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/internet' },
  keywords: keywordsFor('internet'),
  openGraph: {
    title,
    description,
    url: '/internet',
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

export default function InternetPage() {
  return <CategoryPage category="INTERNET" />
}
