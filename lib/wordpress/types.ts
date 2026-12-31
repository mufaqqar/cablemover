import type {
  Faq,
  Provider,
  ServiceCategory,
  State,
  InternetTechnology,
} from '@/lib/types'

export type WpPlan = {
  slug?: string | null
  name?: string | null
  category?: ServiceCategory | string | null
  description?: string | null
  downloadSpeedMbps?: number | null
  uploadSpeedMbps?: number | null
  technology?: InternetTechnology | string | null
  dataCapGb?: number | null
  isUnlimitedData?: boolean
  channelCount?: number | null
  hasSports?: boolean
  hasLocalChannels?: boolean
  hasPremiumChannels?: boolean
  hasDvr?: boolean
  dvrStorageHours?: number | null
  simultaneousStreams?: number | null
  streamingAvailable?: boolean
  hasUnlimitedCalling?: boolean
  hasInternationalCalling?: boolean
  phoneType?: string | null
  monitoringPrice?: number | null
  equipmentCost?: number | null
  installationCost?: number | null
  hasProfessionalMonitoring?: boolean
  hasSelfMonitoring?: boolean
  hasCameras?: boolean
  hasDoorSensors?: boolean
  hasMotionSensors?: boolean
  hasSmartHomeIntegration?: boolean
  hasMobileApp?: boolean
  contractMonths?: number | null
  cancellationTerms?: string | null
  trialPeriodDays?: number | null
  promotionalPrice?: number | null
  regularPrice?: number | null
  priceAfterPromo?: number | null
  promotionDurationMonths?: number | null
  equipmentFee?: number | null
  equipmentFeeNote?: string | null
  installationFee?: number | null
  installationFeeNote?: string | null
  earlyTerminationFee?: number | null
  taxesAndFeesNote?: string | null
  autopayDiscount?: number | null
  bundleDiscountNote?: string | null
  newCustomerOnly?: boolean
  contractRequired?: boolean
  availabilityNote?: string | null
  pricingStatus?: string | null
  lastVerifiedAt?: string | null
  sourceUrl?: string | null
  isActive?: boolean
  sortOrder?: number | null
  features?: { label: string; value?: string | null }[]
}

export type WpAffiliateLink = {
  slug?: string | null
  label?: string | null
  category?: string | null
  affiliateUrl?: string | null
  directUrl?: string | null
  trackingId?: string | null
  campaignId?: string | null
  isActive?: boolean
}

export type WpFaq = {
  slug?: string | null
  question?: string | null
  answer?: string | null
  category?: string | null
  scope?: string | null
  scopeRef?: string | null
  sortOrder?: number | null
  isActive?: boolean
  providerSlug?: string | null
}

export type WpProvider = {
  slug: string
  name: string
  description?: string | null
  shortDescription?: string | null
  logoUrl?: string | null
  officialWebsite?: string | null
  supportPhone?: string | null
  supportUrl?: string | null
  serviceTypes?: string[]
  internetTechnologies?: string[]
  categories?: string[]
  features?: string[]
  pros?: string[]
  cons?: string[]
  coverageStates?: string[]
  isActive?: boolean
  plans?: WpPlan[]
  affiliateLinks?: WpAffiliateLink[]
  faqs?: WpFaq[]
}

export type WpZip = {
  slug?: string | null
  code?: string | null
  county?: string | null
  latitude?: number | null
  longitude?: number | null
  timezone?: string | null
  population?: number | null
}

export type WpCity = {
  slug: string
  name: string
  county?: string | null
  population?: number | null
  zipCodes?: WpZip[]
}

export type WpState = {
  slug: string
  code: string
  name: string
  isActive?: boolean
  cities?: WpCity[]
}

export type WpCatalog = {
  providers?: WpProvider[]
  states?: WpState[]
  faqs?: WpFaq[]
}

export type WpYoastSeo = {
  title?: string | null
  metaDesc?: string | null
  ogTitle?: string | null
  ogDescription?: string | null
  canonical?: string | null
}

export type WpArticle = {
  id?: number
  slug: string
  title: string
  excerpt?: string
  content?: string
  date?: string
  modified?: string
  category?: { name: string; slug: string }
  categories?: { name: string; slug: string }[]
  headings?: { id: string; text: string; level: number }[]
  wordCount?: number
  readingTime?: number
  image?: string | null
  sourceUrl?: string
  /** Yoast SEO fields exposed by WPGraphQL (or the cmArticles JSON payload). */
  seo?: WpYoastSeo | null
  seoTitle?: string | null
  seoDescription?: string | null
  yoastTitle?: string | null
  yoastDescription?: string | null
  metaTitle?: string | null
  metaDescription?: string | null
}

export type { Faq, Provider, State }
