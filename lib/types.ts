export type ServiceCategory = 'INTERNET' | 'TV' | 'HOME_PHONE' | 'HOME_SECURITY'

export type InternetTechnology =
  | 'FIBER'
  | 'CABLE'
  | 'DSL'
  | 'FIXED_WIRELESS'
  | 'FIVE_G_HOME'
  | 'SATELLITE'

export type PricingStatus = 'VERIFIED' | 'NEEDS_REVIEW' | 'EXPIRED' | 'UNAVAILABLE'

export type AvailabilityLevel = 'ZIP' | 'CITY' | 'STATE' | 'ADDRESS_REQUIRED'

export type AdminRole = 'ADMIN' | 'EDITOR'

export interface PlanFeature {
  label: string
  value?: string | null
}

export interface Plan {
  _id: string
  _type: 'plan'
  name: string
  slug: string
  providerSlug?: string | null
  category: ServiceCategory
  description?: string | null

  downloadSpeedMbps?: number | null
  uploadSpeedMbps?: number | null
  technology?: InternetTechnology | null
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
  pricingStatus: PricingStatus
  lastVerifiedAt?: string | null
  sourceUrl?: string | null
  isActive: boolean
  sortOrder: number
  features: PlanFeature[]
}

export interface AffiliateLink {
  _id: string
  _type: 'affiliateLink'
  label: string
  category?: ServiceCategory | null
  affiliateUrl?: string | null
  directUrl?: string | null
  trackingId?: string | null
  campaignId?: string | null
  isActive: boolean
}

export interface Faq {
  _id: string
  _type: 'faq'
  question: string
  answer: string
  category?: ServiceCategory | null
  scope: string
  scopeRef?: string | null
  sortOrder: number
  isActive: boolean
}

export interface Provider {
  _id: string
  _type: 'provider'
  name: string
  slug: string
  description?: string | null
  shortDescription?: string | null
  logoUrl?: string | null
  officialWebsite?: string | null
  supportPhone?: string | null
  supportUrl?: string | null
  serviceTypes: string[]
  internetTechnologies: InternetTechnology[]
  categories: ServiceCategory[]
  features: string[]
  pros: string[]
  cons: string[]
  coverageStates: string[]
  isActive: boolean
  plans: Plan[]
  affiliateLinks: AffiliateLink[]
  faqs: Faq[]
}

export interface ZipCode {
  _id: string
  _type: 'zipCode'
  code: string
  county?: string | null
  latitude?: number | null
  longitude?: number | null
  timezone?: string | null
  population?: number | null
}

export interface City {
  _id: string
  _type: 'city'
  name: string
  slug: string
  county?: string | null
  population?: number | null
  zipCodes: ZipCode[]
}

export interface State {
  _id: string
  _type: 'state'
  code: string
  name: string
  slug: string
  cities: City[]
}

export interface AdminUser {
  _id: string
  _type: 'adminUser'
  email: string
  name?: string | null
  role: AdminRole
  isActive: boolean
}
