import type {
  AffiliateLink,
  Faq,
  InternetTechnology,
  Plan,
  PricingStatus,
  Provider,
  ServiceCategory,
  State,
} from '@/lib/types'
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

const serviceCategories = new Set<ServiceCategory>([
  'INTERNET',
  'TV',
  'HOME_PHONE',
  'HOME_SECURITY',
])

const categoryAliases: Record<string, ServiceCategory> = {
  PHONE: 'HOME_PHONE',
  HOME_PHONE: 'HOME_PHONE',
  SECURITY: 'HOME_SECURITY',
  HOME_SECURITY: 'HOME_SECURITY',
  CABLE_TV: 'TV',
  SATELLITE_TV: 'TV',
  STREAMING_TV: 'TV',
}

/** WordPress stores lowercase categories; the app expects uppercase enum values. */
function normalizeCategory(
  value: unknown,
  fallback: ServiceCategory | null = null,
): ServiceCategory | null {
  const raw = str(value)
  if (!raw) return fallback
  const key = raw.toUpperCase().replace(/[\s-]+/g, '_')
  if (serviceCategories.has(key as ServiceCategory)) return key as ServiceCategory
  return categoryAliases[key] ?? fallback
}

function normalizeCategories(values: string[]): ServiceCategory[] {
  return [...new Set(values.map((value) => normalizeCategory(value)).filter(
    (value): value is ServiceCategory => value !== null,
  ))]
}

/** Registrable domain (e.g. verizon.com) for comparing outbound links. */
function registrableDomain(value: string | null): string | null {
  if (!value) return null
  try {
    const host = new URL(value).hostname.toLowerCase().replace(/^www\./, '')
    const parts = host.split('.')
    return parts.length >= 2 ? parts.slice(-2).join('.') : host || null
  } catch {
    return null
  }
}

/** Ignore misattached outbound links pointing at an unrelated domain. */
function matchesProviderHost(url: string | null, officialWebsite: string | null): boolean {
  const candidate = registrableDomain(url)
  const expected = registrableDomain(officialWebsite)
  return !candidate || !expected || candidate === expected
}

function toPlan(plan: WpPlan, providerSlug: string, index: number): Plan {
  const slug = str(plan.slug) ?? `plan-${providerSlug}-${index}`
  return {
    _id: `plan-${slug}`,
    _type: 'plan',
    name: str(plan.name) ?? slug,
    slug,
    providerSlug,
    category: normalizeCategory(plan.category, 'INTERNET') ?? 'INTERNET',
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
  officialWebsite: string | null,
): AffiliateLink {
  const slug = str(link.slug) ?? `affiliate-${providerSlug}-${index}`
  const affiliateUrl = str(link.affiliateUrl)
  const directUrl = str(link.directUrl)
  return {
    _id: `affiliate-${slug}`,
    _type: 'affiliateLink',
    label: str(link.label) ?? 'Visit Website',
    category: normalizeCategory(link.category),
    affiliateUrl: matchesProviderHost(affiliateUrl, officialWebsite) ? affiliateUrl : null,
    directUrl: matchesProviderHost(directUrl, officialWebsite) ? directUrl : null,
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
    category: normalizeCategory(faq.category),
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
    categories: normalizeCategories(list(provider.categories)),
    features: list(provider.features),
    pros: list(provider.pros),
    cons: list(provider.cons),
    coverageStates: list(provider.coverageStates),
    isActive: provider.isActive === undefined ? true : bool(provider.isActive),
    plans: (provider.plans ?? [])
      .map((plan, index) => toPlan(plan, slug, index))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    affiliateLinks: (provider.affiliateLinks ?? []).map((link, index) =>
      toAffiliateLink(link, slug, index, str(provider.officialWebsite)),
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

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function countWords(html: string): number {
  const text = stripHtml(html)
  return text ? text.split(' ').length : 0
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

      const content = article.content ?? ''
      const wordCount =
        num(article.wordCount) && (article.wordCount ?? 0) > 0
          ? Number(article.wordCount)
          : countWords(content)
      const readingTime =
        num(article.readingTime) && (article.readingTime ?? 0) > 0
          ? Number(article.readingTime)
          : Math.max(1, Math.round(wordCount / 220))

      const yoastTitle =
        str(article.seo?.title) ??
        str(article.seoTitle) ??
        str(article.yoastTitle) ??
        str(article.metaTitle)
      const yoastDescription =
        str(article.seo?.metaDesc) ??
        str(article.seoDescription) ??
        str(article.yoastDescription) ??
        str(article.metaDescription)

      return {
        id: typeof article.id === 'number' ? article.id : index + 1,
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt ?? '',
        content,
        date: article.date ?? new Date().toISOString(),
        modified: article.modified ?? article.date ?? new Date().toISOString(),
        category: primary,
        categories,
        headings: Array.isArray(article.headings) ? article.headings : [],
        wordCount,
        readingTime,
        image: str(article.image),
        sourceUrl: str(article.sourceUrl) ?? '',
        seoTitle: yoastTitle,
        seoDescription: yoastDescription,
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}
