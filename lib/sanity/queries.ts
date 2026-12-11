import { defineQuery } from 'next-sanity'

const planFields = /* groq */ `{
  _id,
  _type,
  name,
  "slug": slug.current,
  "providerSlug": provider->slug.current,
  category,
  description,
  downloadSpeedMbps,
  uploadSpeedMbps,
  technology,
  dataCapGb,
  isUnlimitedData,
  channelCount,
  hasSports,
  hasLocalChannels,
  hasPremiumChannels,
  hasDvr,
  dvrStorageHours,
  simultaneousStreams,
  streamingAvailable,
  hasUnlimitedCalling,
  hasInternationalCalling,
  phoneType,
  monitoringPrice,
  equipmentCost,
  installationCost,
  hasProfessionalMonitoring,
  hasSelfMonitoring,
  hasCameras,
  hasDoorSensors,
  hasMotionSensors,
  hasSmartHomeIntegration,
  hasMobileApp,
  contractMonths,
  cancellationTerms,
  trialPeriodDays,
  promotionalPrice,
  regularPrice,
  priceAfterPromo,
  promotionDurationMonths,
  equipmentFee,
  equipmentFeeNote,
  installationFee,
  installationFeeNote,
  earlyTerminationFee,
  taxesAndFeesNote,
  autopayDiscount,
  bundleDiscountNote,
  newCustomerOnly,
  contractRequired,
  availabilityNote,
  pricingStatus,
  lastVerifiedAt,
  sourceUrl,
  isActive,
  sortOrder,
  "features": coalesce(features, [])[]{ label, value }
}`

export const providerProjection = /* groq */ `{
  _id,
  _type,
  name,
  "slug": slug.current,
  description,
  shortDescription,
  logoUrl,
  officialWebsite,
  supportPhone,
  supportUrl,
  serviceTypes,
  internetTechnologies,
  categories,
  features,
  pros,
  cons,
  "coverageStates": array::unique(
    *[_type == "providerCoverage" && references(^._id) && defined(state->code)].state->code
  ),
  "plans": *[_type == "plan" && references(^._id) && isActive != false] | order(sortOrder asc, name asc) ${planFields},
  "affiliateLinks": *[_type == "affiliateLink" && references(^._id) && isActive != false] | order(label asc) {
    _id,
    _type,
    label,
    category,
    affiliateUrl,
    directUrl,
    trackingId,
    campaignId,
    isActive
  },
  "faqs": *[_type == "faq" && references(^._id) && isActive != false] | order(sortOrder asc) {
    _id,
    _type,
    question,
    answer,
    category,
    scope,
    scopeRef,
    sortOrder,
    isActive
  }
}`

export const providersQuery = defineQuery(
  `*[_type == "provider" && isActive != false] | order(name asc) ${providerProjection}`,
)

export const providerBySlugQuery = defineQuery(
  `*[_type == "provider" && slug.current == $slug && isActive != false][0] ${providerProjection}`,
)

export const providerSlugsQuery = defineQuery(
  `*[_type == "provider" && defined(slug.current) && isActive != false].slug.current`,
)

export const locationsQuery = defineQuery(`*[_type == "state" && isActive != false] | order(name asc) {
  _id,
  _type,
  code,
  name,
  "slug": slug.current,
  "cities": *[_type == "city" && references(^._id) && isActive != false] | order(name asc) {
    _id,
    _type,
    name,
    "slug": slug.current,
    county,
    population,
    "zipCodes": *[_type == "zipCode" && references(^._id) && isActive != false] | order(code asc) {
      _id,
      _type,
      code,
      county,
      latitude,
      longitude,
      timezone,
      population
    }
  }
}`)

export const faqsQuery = defineQuery(`*[_type == "faq" && isActive != false] | order(sortOrder asc) {
  _id,
  _type,
  question,
  answer,
  category,
  scope,
  scopeRef,
  sortOrder,
  isActive
}`)

export const affiliateLinksQuery = defineQuery(
  `*[_type == "affiliateLink" && isActive != false] | order(label asc) {
    _id,
    _type,
    label,
    category,
    affiliateUrl,
    directUrl,
    trackingId,
    campaignId,
    isActive,
    "providerSlug": provider->slug.current
  }`,
)
