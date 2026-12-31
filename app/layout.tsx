import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Suspense } from 'react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { StructuredData } from '@/components/structured-data'
import { rootKeywords } from '@/config/keywords'
import { siteConfig } from '@/config/site'
import { defaultSocialImage } from '@/lib/seo/meta'
import { organizationSchema, schemaGraph, websiteSchema } from '@/lib/seo/schema'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Compare Internet, TV & Home Services by ZIP Code`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: rootKeywords,
  authors: [
    {
      name: `${siteConfig.name} Editorial Team`,
      url: `${siteConfig.url.replace(/\/$/, '')}/about`,
    },
  ],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  alternates: {
    types: {
      'application/rss+xml': [
        { url: '/blog/rss.xml', title: `${siteConfig.name} guides` },
      ],
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Every connection at your new address, sorted`,
    description: siteConfig.description,
    images: [{ url: defaultSocialImage, alt: siteConfig.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} — Compare internet, TV & home services`,
    description: siteConfig.description,
    images: [defaultSocialImage],
    site: '@cablemover',
  },
  category: 'technology',
  // Do not set a global robots directive: Next.js injects `noindex` for
  // notFound()/404 responses, and a root `index, follow` tag would conflict
  // with it on 404 pages.
  manifest: '/manifest.webmanifest',
  verification:
    googleVerification || bingVerification
      ? {
          google: googleVerification,
          other: bingVerification
            ? { 'msvalidate.01': [bingVerification] }
            : undefined,
        }
      : undefined,
  formatDetection: {
    telephone: false,
  },
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: 'default',
  },
}

export const viewport: Viewport = {
  themeColor: '#08101d',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
}

function SiteHeaderFallback() {
  return (
    <div aria-hidden="true">
      <div className="hidden h-9 bg-ink-950 sm:block" />
      <div className="border-b border-ink-200/70 bg-sand-50/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="h-7 w-36 animate-pulse rounded-full bg-ink-200/60" />
        </div>
      </div>
    </div>
  )
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-sand-50 text-ink-950">
        <noscript>
          <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        <StructuredData
          data={schemaGraph([organizationSchema(), websiteSchema()])}
        />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Suspense fallback={<SiteHeaderFallback />}>
          <SiteHeader />
        </Suspense>
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
