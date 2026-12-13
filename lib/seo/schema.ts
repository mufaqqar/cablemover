import { absoluteUrl, categoryLabels, siteConfig } from '@/config/site'
import { planMonthlyPrice } from '@/lib/catalog'
import type { Plan, Provider, ServiceCategory } from '@/lib/sanity/types'

export type JsonLd = Record<string, unknown>

export const siteUrl = siteConfig.url.replace(/\/$/, '')
export const organizationId = `${siteUrl}/#organization`
export const websiteId = `${siteUrl}/#website`

export function pageUrl(path: string): string {
  return absoluteUrl(path)
}

/** Normalizes a possibly-relative asset path into an absolute URL. */
export function assetUrl(value: string): string {
  return /^https?:\/\//i.test(value) ? value : absoluteUrl(value)
}

export function webPageId(path: string): string {
  return `${pageUrl(path)}#webpage`
}

export function breadcrumbId(path: string): string {
  return `${pageUrl(path)}#breadcrumb`
}

export function faqId(path: string): string {
  return `${pageUrl(path)}#faq`
}

/** Wraps JSON-LD nodes in a single `@graph` document so IDs can cross-reference. */
export function schemaGraph(nodes: JsonLd[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  }
}

export type BreadcrumbItem = {
  name: string
  path: string
}

export function organizationSchema(): JsonLd {
  return {
    '@type': 'Organization',
    '@id': organizationId,
    name: siteConfig.name,
    legalName: siteConfig.name,
    alternateName: siteConfig.domain,
    url: `${siteUrl}/`,
    description: siteConfig.description,
    email: siteConfig.email,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/icon.svg'),
      width: 512,
      height: 512,
    },
    image: {
      '@type': 'ImageObject',
      url: absoluteUrl('/opengraph-image'),
      width: 1200,
      height: 630,
    },
    areaServed: {
      '@type': 'Country',
      name: 'United States',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: siteConfig.email,
        areaServed: 'US',
        availableLanguage: ['English'],
      },
    ],
    sameAs: [siteConfig.social.twitter],
    knowsAbout: [
      'Internet service providers',
      'Fiber internet',
      'Cable internet',
      '5G home internet',
      'Satellite internet',
      'TV and streaming packages',
      'Home phone service',
      'Home security systems',
      'Moving and utility setup',
    ],
    publishingPrinciples: absoluteUrl('/about#methodology'),
    ownershipFundingInfo: absoluteUrl('/about#affiliate-disclosure'),
  }
}

export function websiteSchema(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    name: siteConfig.name,
    url: `${siteUrl}/`,
    description: siteConfig.description,
    inLanguage: 'en-US',
    publisher: { '@id': organizationId },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function webPageSchema({
  path,
  name,
  description,
  type = 'WebPage',
  about,
  breadcrumb,
  primaryImage,
  datePublished,
  dateModified,
  keywords,
  speakable,
}: {
  path: string
  name: string
  description?: string
  type?: string
  about?: JsonLd
  breadcrumb?: BreadcrumbItem[]
  primaryImage?: string
  datePublished?: string
  dateModified?: string
  keywords?: string[]
  speakable?: string[]
}): JsonLd {
  return {
    '@type': type,
    '@id': webPageId(path),
    url: pageUrl(path),
    name,
    description,
    inLanguage: 'en-US',
    isPartOf: { '@id': websiteId },
    about: about ?? { '@id': organizationId },
    publisher: { '@id': organizationId },
    primaryImageOfPage: primaryImage
      ? {
          '@type': 'ImageObject',
          url: primaryImage,
          width: 1200,
          height: 630,
        }
      : undefined,
    breadcrumb: breadcrumb ? { '@id': breadcrumbId(path) } : undefined,
    datePublished,
    dateModified,
    keywords: keywords?.length ? keywords.join(', ') : undefined,
    speakable: speakable?.length
      ? {
          '@type': 'SpeakableSpecification',
          cssSelector: speakable,
        }
      : undefined,
  }
}

export function breadcrumbSchema(path: string, items: BreadcrumbItem[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId(path),
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: pageUrl(item.path),
    })),
  }
}

export function faqSchema(
  path: string,
  faqs: { question: string; answer: string }[],
): JsonLd {
  return {
    '@type': 'FAQPage',
    '@id': faqId(path),
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export type ItemListEntry = {
  name: string
  path: string
  image?: string | null
  description?: string | null
}

export function itemListSchema({
  path,
  name,
  description,
  items,
  id,
}: {
  path: string
  name: string
  description?: string
  items: ItemListEntry[]
  id?: string
}): JsonLd {
  return {
    '@type': 'ItemList',
    '@id': `${pageUrl(path)}#${id ?? 'itemlist'}`,
    name,
    description,
    numberOfItems: items.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: pageUrl(item.path),
      image: item.image ? assetUrl(item.image) : undefined,
      description: item.description ?? undefined,
    })),
  }
}

export function serviceSchema({
  path,
  category,
  name,
  description,
  areaServed = 'United States',
  lowPrice,
  offerCount,
}: {
  path: string
  category: ServiceCategory
  name: string
  description: string
  areaServed?: string
  lowPrice?: number | null
  offerCount?: number
}): JsonLd {
  return {
    '@type': 'Service',
    '@id': `${pageUrl(path)}#service`,
    name,
    serviceType: categoryLabels[category] ?? category,
    description,
    areaServed: {
      '@type': 'Country',
      name: areaServed,
    },
    provider: { '@id': organizationId },
    offers:
      typeof lowPrice === 'number'
        ? {
            '@type': 'AggregateOffer',
            priceCurrency: 'USD',
            lowPrice: lowPrice.toFixed(2),
            offerCount: offerCount ?? 1,
            availability: 'https://schema.org/InStock',
            url: pageUrl(path),
          }
        : undefined,
  }
}

export function howToSchema({
  path,
  name,
  description,
  steps,
}: {
  path: string
  name: string
  description: string
  steps: { name: string; text: string }[]
}): JsonLd {
  return {
    '@type': 'HowTo',
    '@id': `${pageUrl(path)}#howto`,
    name,
    description,
    totalTime: 'PT10M',
    step: steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
      url: `${pageUrl(path)}#step-${index + 1}`,
    })),
  }
}

export function placeSchema({
  path,
  name,
  type = 'Place',
  postalCode,
  locality,
  region,
  county,
  population,
}: {
  path: string
  name: string
  type?: 'Place' | 'AdministrativeArea' | 'City'
  postalCode?: string
  locality?: string
  region?: string
  county?: string
  population?: number | null
}): JsonLd {
  return {
    '@type': type,
    '@id': `${pageUrl(path)}#place`,
    name,
    address: {
      '@type': 'PostalAddress',
      postalCode,
      addressLocality: locality,
      addressRegion: region,
      addressCountry: 'US',
    },
    containedInPlace: county
      ? {
          '@type': 'AdministrativeArea',
          name: `${county} County`,
        }
      : undefined,
    population: population ?? undefined,
  }
}

export function providerSchema(provider: Provider): JsonLd {
  const path = `/providers/${provider.slug}`
  const plans = provider.plans
    .map((plan) => ({ plan, price: planMonthlyPrice(plan) }))
    .filter((entry): entry is { plan: Plan; price: number } =>
      typeof entry.price === 'number',
    )
    .slice(0, 12)

  return {
    '@type': 'Organization',
    '@id': `${pageUrl(path)}#organization`,
    name: provider.name,
    url: provider.officialWebsite ?? pageUrl(path),
    mainEntityOfPage: { '@id': webPageId(path) },
    description: provider.description ?? provider.shortDescription ?? undefined,
    telephone: provider.supportPhone ?? undefined,
    sameAs: provider.officialWebsite ? [provider.officialWebsite] : undefined,
    areaServed: provider.coverageStates.map((code) => ({
      '@type': 'AdministrativeArea',
      name: code,
    })),
    makesOffer: plans.map(({ plan, price }) => ({
      '@type': 'Offer',
      name: plan.name,
      price: price.toFixed(2),
      priceCurrency: 'USD',
      availability: plan.isActive
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: pageUrl(path),
      category: categoryLabels[plan.category] ?? plan.category,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: {
          '@type': 'QuantitativeValue',
          value: 1,
          unitCode: 'MON',
        },
      },
    })),
  }
}

export function articleSchema({
  path,
  headline,
  description,
  image,
  datePublished,
  dateModified,
  wordCount,
  section,
  authorName = `${siteConfig.name} Editorial Team`,
  speakable = ['.article-prose h2', '.article-prose h3', '.article-prose p'],
}: {
  path: string
  headline: string
  description: string
  image?: string | null
  datePublished: string
  dateModified: string
  wordCount?: number
  section?: string
  authorName?: string
  speakable?: string[]
}): JsonLd {
  return {
    '@type': 'BlogPosting',
    '@id': `${pageUrl(path)}#article`,
    headline,
    description,
    image: image ? [image] : undefined,
    datePublished,
    dateModified,
    wordCount,
    inLanguage: 'en-US',
    articleSection: section,
    isAccessibleForFree: true,
    author: {
      '@type': 'Organization',
      name: authorName,
      url: absoluteUrl('/about'),
    },
    publisher: { '@id': organizationId },
    mainEntityOfPage: { '@id': webPageId(path) },
    isPartOf: {
      '@type': 'Blog',
      name: `${siteConfig.name} Guides`,
      url: absoluteUrl('/blog'),
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: speakable,
    },
  }
}
