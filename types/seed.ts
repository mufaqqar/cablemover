import type { InternetTechnology, Plan, ServiceCategory } from '@/lib/sanity/types'

export type PlanSeed = {
  name: string
  slug: string
  category: ServiceCategory
  description?: string
  downloadSpeedMbps?: number
  uploadSpeedMbps?: number
  technology?: InternetTechnology
  dataCapGb?: number | null
  isUnlimitedData?: boolean
  channelCount?: number
  hasSports?: boolean
  hasLocalChannels?: boolean
  hasPremiumChannels?: boolean
  hasDvr?: boolean
  dvrStorageHours?: number
  simultaneousStreams?: number
  streamingAvailable?: boolean
  hasUnlimitedCalling?: boolean
  hasInternationalCalling?: boolean
  phoneType?: string
  monitoringPrice?: number
  equipmentCost?: number
  installationCost?: number
  hasProfessionalMonitoring?: boolean
  hasSelfMonitoring?: boolean
  hasCameras?: boolean
  hasDoorSensors?: boolean
  hasMotionSensors?: boolean
  hasSmartHomeIntegration?: boolean
  hasMobileApp?: boolean
  contractMonths?: number
  cancellationTerms?: string
  trialPeriodDays?: number
  promotionalPrice?: number | null
  regularPrice?: number | null
  priceAfterPromo?: number | null
  promotionDurationMonths?: number | null
  equipmentFee?: number | null
  equipmentFeeNote?: string
  installationFee?: number | null
  installationFeeNote?: string
  earlyTerminationFee?: number | null
  taxesAndFeesNote?: string
  autopayDiscount?: number | null
  bundleDiscountNote?: string
  newCustomerOnly?: boolean
  contractRequired?: boolean
  availabilityNote?: string
  pricingStatus?: Plan['pricingStatus']
  lastVerifiedAt?: string | null
  sourceUrl?: string
}

export type ProviderSeed = {
  name: string
  slug: string
  description: string
  shortDescription: string
  logoUrl: string | null
  officialWebsite: string
  supportPhone?: string | null
  supportUrl?: string | null
  serviceTypes: string[]
  internetTechnologies: InternetTechnology[]
  categories: ServiceCategory[]
  features: string[]
  pros: string[]
  cons: string[]
  coverageStates: string[]
  plans: PlanSeed[]
}

export type LocationSeed = {
  code: string
  name: string
  slug: string
  cities: Array<{
    name: string
    slug: string
    county?: string
    population?: number
    zips: Array<{ code: string; lat?: number; lon?: number }>
  }>
}
