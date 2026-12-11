import locationsSeed from '@/data/locations.json'
import providersSeed from '@/data/providers.json'
import type { Provider, Plan, AffiliateLink, Faq, State } from '@/lib/sanity/types'
import type { LocationSeed, PlanSeed, ProviderSeed } from '@/types/seed'

function toPlan(providerSlug: string, plan: PlanSeed, index: number): Plan {
  return {
    ...plan,
    _id: `plan-${plan.slug}`,
    _type: 'plan',
    providerSlug,
    pricingStatus: plan.pricingStatus ?? 'NEEDS_REVIEW',
    isActive: true,
    sortOrder: index,
    features: [],
  }
}

function toAffiliateLink(provider: ProviderSeed): AffiliateLink {
  return {
    _id: `affiliate-${provider.slug}-website`,
    _type: 'affiliateLink',
    label: 'Visit Website',
    category: null,
    affiliateUrl: null,
    directUrl: provider.officialWebsite,
    trackingId: null,
    campaignId: null,
    isActive: true,
  }
}

export function getFallbackProviders(): Provider[] {
  return (providersSeed as unknown as ProviderSeed[]).map((provider) => ({
    _id: `provider-${provider.slug}`,
    _type: 'provider',
    name: provider.name,
    slug: provider.slug,
    description: provider.description,
    shortDescription: provider.shortDescription,
    logoUrl: provider.logoUrl,
    officialWebsite: provider.officialWebsite,
    supportPhone: provider.supportPhone ?? null,
    supportUrl: provider.supportUrl ?? null,
    serviceTypes: provider.serviceTypes,
    internetTechnologies: provider.internetTechnologies,
    categories: provider.categories,
    features: provider.features,
    pros: provider.pros,
    cons: provider.cons,
    coverageStates: provider.coverageStates,
    isActive: true,
    plans: provider.plans.map((plan, index) => toPlan(provider.slug, plan, index)),
    affiliateLinks: [toAffiliateLink(provider)],
    faqs: [],
  }))
}

export function getFallbackStates(): State[] {
  return (locationsSeed as unknown as LocationSeed[]).map((state) => ({
    _id: `state-${state.code.toLowerCase()}`,
    _type: 'state',
    code: state.code,
    name: state.name,
    slug: state.slug,
    cities: state.cities.map((city) => ({
      _id: `city-${city.slug}`,
      _type: 'city',
      name: city.name,
      slug: city.slug,
      county: city.county ?? null,
      population: city.population ?? null,
      zipCodes: city.zips.map((zip) => ({
        _id: `zip-${zip.code}`,
        _type: 'zipCode',
        code: zip.code,
        county: city.county ?? null,
        latitude: zip.lat ?? null,
        longitude: zip.lon ?? null,
        timezone: null,
        population: null,
      })),
    })),
  }))
}

export function getFallbackFaqs(): Faq[] {
  return []
}
