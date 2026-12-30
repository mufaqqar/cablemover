import type {
  AffiliateLink,
  Faq,
  InternetTechnology,
  Plan,
  PricingStatus,
  Provider,
  ServiceCategory,
  State,
} from '@/lib/sanity/types'
import type { Article } from '@/lib/articles'
import type { WpAffiliateLink, WpArticle, WpCatalog, WpFaq, WpPlan, WpProvider, WpState } from './types'

const str = (value: unknown): string | null =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : null

const num = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value)
    ? value
    : typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))
      ? Number(value)
      : null

const bool = (value: unknown): boolean =>
  value === true || value === 1 || value === '1'

const list = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
  }
  if (typeof value === 'string') {
    return value
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

const pricingStatus = (value: unknown): PricingStatus => {
  const valid: PricingStatus[] = ['VERIFIED', 'NEEDS_REVIEW', 'EXPIRED', 'UNAVAILABLE']
  return valid.includes(value as PricingStatus) ? (value as PricingStatus) : 'NEEDS_REVIEW'
}

function toPlan(plan: WpPlan, providerSlug: string, index: number): Plan {
  const slug = str(plan.slug) ?? `plan-${providerSlug}-${index}`
  return {
    _id: `plan-${slug}`,
    _type: 'plan',
    name: str(plan.name) ?? slug,
    slug,
    providerSlug,
    category: (str(plan.category) ?? 'INTERNET') as ServiceCategory,
    description: str(plan.description),
    downloadSpeedMbps: num(plan.downloadSpeedMbps),
    uploadSpeedMbps: num(plan.uploadSpeedMbps),
    technology: (str(plan.technology) as InternetTechnology | null) ?? null,
    dataCapGb: num(plan.dataCapGb),
    isUnlimitedData: bool(plan.isUnlimitedData),
    channelCount: num(plan.channelCount),
    hasSports: bool(plan.hasSports),
    hasLocalChannels: bool(plan.hasLocalChannels),
    hasPremiumChannels: bool(plan.hasPremiumChannels),
    hasDvr: bool(plan.hasDvr),
    dvrStorageHours: num(plan.dvrStorageHours),
    simultaneousStreams: num(plan.simultaneousStreams),
    streamingAvailable: bool(plan.streamingAvailable),
    hasUnlimitedCalling: bool(plan.hasUnlimitedCalling),
    hasInternationalCalling: bool(plan.hasInternationalCalling),
    phoneType: str(plan.phoneType),
    monitoringPrice: num(plan.monitoringPrice),
    equipmentCost: num(plan.equipmentCost),
    installationCost: num(plan.installationCost),
    hasProfessionalMonitoring: bool(plan.hasProfessionalMonitoring),
    hasSelfMonitoring: bool(plan.hasSelfMonitoring),
    hasCameras: bool(plan.hasCameras),
    hasDoorSensors: bool(plan.hasDoorSensors),
    hasMotionSensors: bool(plan.hasMotionSensors),
    hasSmartHomeIntegration: bool(plan.hasSmartHomeIntegration),
    hasMobileApp: bool(plan.hasMobileApp),
    contractMonths: num(plan.contractMonths),
    cancellationTerms: str(plan.cancellationTerms),
    trialPeriodDays: num(plan.trialPeriodDays),
    promotionalPrice: num(plan.promotionalPrice),
    regularPrice: num(plan.regularPrice),
    priceAfterPromo: num(plan.priceAfterPromo),
    promotionDurationMonths: num(plan.promotionDurationMonths),
    equipmentFee: num(plan.equipmentFee),
    equipmentFeeNote: str(plan.equipmentFeeNote),
    installationFee: num(plan.installationFee),
    installationFeeNote: str(plan.installationFeeNote),
    earlyTerminationFee: num(plan.earlyTerminationFee),
    taxesAndFeesNote: str(plan.taxesAndFeesNote),
    autopayDiscount: num(plan.autopayDiscount),
    bundleDiscountNote: str(plan.bundleDiscountNote),
    newCustomerOnly: bool(plan.newCustomerOnly),
    contractRequired: bool(plan.contractRequired),
    availabilityNote: str(plan.availabilityNote),
    pricingStatus: pricingStatus(plan.pricingStatus),
    lastVerifiedAt: str(plan.lastVerifiedAt),
    sourceUrl: str(plan.sourceUrl),
    isActive: plan.isActive === undefined ? true : bool(plan.isActive),
    sortOrder: num(plan.sortOrder) ?? index,
    features: Array.isArray(plan.features)
      ? plan.features
          .map((feature) => ({
            label: str(feature?.label) ?? '',
            value: str(feature?.value),
          }))
          .filter((feature) => feature.label.length > 0)
      : [],
  }
}

function toAffiliateLink(
  link: WpAffiliateLink,
  providerSlug: string,
  index: number,
): AffiliateLink {
  const slug = str(link.slug) ?? `affiliate-${providerSlug}-${index}`
  return {
    _id: `affiliate-${slug}`,
    _type: 'affiliateLink',
    label: str(link.label) ?? 'Visit Website',
    category: (str(link.category) as ServiceCategory | null) ?? null,
    affiliateUrl: str(link.affiliateUrl),
    directUrl: str(link.directUrl),
    trackingId: str(link.trackingId),
    campaignId: str(link.campaignId),
    isActive: link.isActive === undefined ? true : bool(link.isActive),
  }
}

function toFaq(faq: WpFaq, index: number, providerSlug?: string | null): Faq {
  const slug = str(faq.slug) ?? `faq-${index}`
  return {
    _id: `faq-${slug}`,
    _type: 'faq',
    question: str(faq.question) ?? '',
    answer: str(faq.answer) ?? '',
    category: (str(faq.category) as ServiceCategory | null) ?? null,
    scope: str(faq.scope) ?? (providerSlug ? 'PROVIDER' : 'GLOBAL'),
    scopeRef: str(faq.scopeRef) ?? str(providerSlug),
    sortOrder: num(faq.sortOrder) ?? index,
    isActive: faq.isActive === undefined ? true : bool(faq.isActive),
  }
}

function toProvider(provider: WpProvider): Provider {
  const slug = provider.slug
  return {
    _id: `provider-${slug}`,
    _type: 'provider',
    name: provider.name,
    slug,
    description: str(provider.description),
    shortDescription: str(provider.shortDescription),
    logoUrl: str(provider.logoUrl),
    officialWebsite: str(provider.officialWebsite),
    supportPhone: str(provider.supportPhone),
    supportUrl: str(provider.supportUrl),
    serviceTypes: list(provider.serviceTypes),
    internetTechnologies: list(provider.internetTechnologies) as InternetTechnology[],
    categories: list(provider.categories) as ServiceCategory[],
    features: list(provider.features),
    pros: list(provider.pros),
    cons: list(provider.cons),
    coverageStates: list(provider.coverageStates),
    isActive: provider.isActive === undefined ? true : bool(provider.isActive),
    plans: (provider.plans ?? [])
      .map((plan, index) => toPlan(plan, slug, index))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    affiliateLinks: (provider.affiliateLinks ?? []).map((link, index) =>
      toAffiliateLink(link, slug, index),
    ),
    faqs: (provider.faqs ?? []).map((faq, index) => toFaq(faq, index, slug)),
  }
}

function toState(state: WpState): State {
  const code = str(state.code) ?? state.slug.toUpperCase()
  const slug = state.slug
  return {
    _id: `state-${code.toLowerCase()}`,
    _type: 'state',
    code,
    name: state.name,
    slug,
    cities: (state.cities ?? [])
      .map((city) => ({
        _id: `city-${city.slug}`,
        _type: 'city' as const,
        name: city.name,
        slug: city.slug,
        county: str(city.county),
        population: num(city.population),
        zipCodes: (city.zipCodes ?? [])
          .map((zip) => ({
            _id: `zip-${str(zip.code) ?? zip.slug ?? ''}`,
            _type: 'zipCode' as const,
            code: str(zip.code) ?? str(zip.slug) ?? '',
            county: str(zip.county),
            latitude: num(zip.latitude),
            longitude: num(zip.longitude),
            timezone: str(zip.timezone),
            population: num(zip.population),
          }))
          .sort((a, b) => a.code.localeCompare(b.code)),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  }
}

export function mapWpCatalog(catalog: WpCatalog): {
  providers: Provider[]
  states: State[]
  faqs: Faq[]
} {
  const providers = (catalog.providers ?? [])
    .filter((provider) => Boolean(provider?.slug) && bool(provider.isActive !== false))
    .map(toProvider)
    .sort((a, b) => a.name.localeCompare(b.name))

  const states = (catalog.states ?? [])
    .filter((state) => Boolean(state?.slug) && bool(state.isActive !== false))
    .map(toState)
    .sort((a, b) => a.name.localeCompare(b.name))

  const faqs = (catalog.faqs ?? [])
    .map((faq, index) => toFaq(faq, index, faq.providerSlug))
    .sort((a, b) => a.sortOrder - b.sortOrder)

  return { providers, states, faqs }
}

export function mapWpArticles(articles: WpArticle[]): Article[] {
  return articles
    .filter((article) => Boolean(article?.slug) && Boolean(article?.title))
    .map((article, index) => {
      const primary = article.category ?? {
        name: 'General',
        slug: 'general',
      }
      const categories =
        article.categories && article.categories.length > 0
          ? article.categories
          : [primary]

      return {
        id: typeof article.id === 'number' ? article.id : index + 1,
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt ?? '',
        content: article.content ?? '',
        date: article.date ?? new Date().toISOString(),
        modified: article.modified ?? article.date ?? new Date().toISOString(),
        category: primary,
        categories,
        headings: Array.isArray(article.headings) ? article.headings : [],
        wordCount: num(article.wordCount) ?? 0,
        readingTime: num(article.readingTime) ?? 1,
        image: str(article.image),
        sourceUrl: str(article.sourceUrl) ?? '',
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}
