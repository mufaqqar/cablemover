import type {
  City,
  InternetTechnology,
  Plan,
  Provider,
  ServiceCategory,
  State,
  ZipCode,
} from '@/lib/sanity/types'
import { formatDataCap, formatSpeed } from '@/lib/utilities/format'

export const categoryOrder: ServiceCategory[] = [
  'INTERNET',
  'TV',
  'HOME_PHONE',
  'HOME_SECURITY',
]

export type ProviderSummary = {
  slug: string
  name: string
  logoUrl: string | null
  shortDescription: string | null
  categories: ServiceCategory[]
  technologies: InternetTechnology[]
  coverageCount: number
  planCount: number
  startingPrice: number | null
  startingPrices: Partial<Record<ServiceCategory, number | null>>
  maxSpeed: number | null
}

export type StateSummary = {
  slug: string
  code: string
  name: string
  cityCount: number
  zipCount: number
  providerCount: number
}

export type PlanWithProvider = {
  plan: Plan
  provider: Provider
}

export type OutboundLink = {
  href: string
  label: string
  rel: string
}

function isNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function planMonthlyPrice(plan: Plan): number | null {
  const value =
    plan.promotionalPrice ??
    plan.regularPrice ??
    plan.priceAfterPromo ??
    plan.monitoringPrice ??
    null

  return isNumber(value) ? value : null
}

export function startingPrice(
  provider: Provider,
  category?: ServiceCategory,
): number | null {
  const scoped = category
    ? provider.plans.filter((plan) => plan.category === category)
    : provider.plans.filter((plan) => plan.category === 'INTERNET')
  const pool = category ? scoped : scoped.length > 0 ? scoped : provider.plans
  const prices = pool.map(planMonthlyPrice).filter(isNumber)

  return prices.length > 0 ? Math.min(...prices) : null
}

export function maxDownloadSpeed(provider: Provider): number | null {
  const speeds = provider.plans
    .map((plan) => plan.downloadSpeedMbps)
    .filter(isNumber)

  return speeds.length > 0 ? Math.max(...speeds) : null
}

export function toProviderSummary(provider: Provider): ProviderSummary {
  const startingPrices = Object.fromEntries(
    categoryOrder.map((category) => [category, startingPrice(provider, category)]),
  ) as Partial<Record<ServiceCategory, number | null>>

  return {
    slug: provider.slug,
    name: provider.name,
    logoUrl: provider.logoUrl ?? null,
    shortDescription: provider.shortDescription ?? provider.description ?? null,
    categories: provider.categories,
    technologies: provider.internetTechnologies,
    coverageCount: provider.coverageStates.length,
    planCount: provider.plans.length,
    startingPrice: startingPrice(provider),
    startingPrices,
    maxSpeed: maxDownloadSpeed(provider),
  }
}

export function toStateSummary(
  state: State,
  providers: Provider[],
): StateSummary {
  return {
    slug: state.slug,
    code: state.code,
    name: state.name,
    cityCount: state.cities.length,
    zipCount: state.cities.reduce(
      (total, city) => total + city.zipCodes.length,
      0,
    ),
    providerCount: providers.filter((provider) =>
      provider.coverageStates.includes(state.code),
    ).length,
  }
}

export function findState(states: State[], slug: string): State | undefined {
  return states.find((state) => state.slug === slug)
}

export function findCity(state: State, slug: string): City | undefined {
  return state.cities.find((city) => city.slug === slug)
}

export function findZip(
  states: State[],
  code: string,
): { state: State; city: City; zip: ZipCode } | undefined {
  for (const state of states) {
    for (const city of state.cities) {
      const zip = city.zipCodes.find((item) => item.code === code)
      if (zip) return { state, city, zip }
    }
  }

  return undefined
}

export function providersForState(
  providers: Provider[],
  stateCode: string,
): Provider[] {
  return providers
    .filter((provider) => provider.coverageStates.includes(stateCode))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function providersInCategory(
  providers: Provider[],
  category: ServiceCategory,
): Provider[] {
  return providers
    .filter((provider) => provider.categories.includes(category))
    .sort((a, b) => {
      const priceA = startingPrice(a, category)
      const priceB = startingPrice(b, category)
      if (priceA === null && priceB === null) return a.name.localeCompare(b.name)
      if (priceA === null) return 1
      if (priceB === null) return -1
      return priceA - priceB
    })
}

export function plansInCategory(
  providers: Provider[],
  category: ServiceCategory,
): PlanWithProvider[] {
  return providers
    .flatMap((provider) =>
      provider.plans
        .filter((plan) => plan.category === category)
        .map((plan) => ({ plan, provider })),
    )
    .sort((a, b) => {
      const priceA = planMonthlyPrice(a.plan)
      const priceB = planMonthlyPrice(b.plan)
      if (priceA === null && priceB === null) {
        return a.plan.name.localeCompare(b.plan.name)
      }
      if (priceA === null) return 1
      if (priceB === null) return -1
      return priceA - priceB
    })
}

export function featuredProviders(
  providers: Provider[],
  limit = 6,
): Provider[] {
  return [...providers]
    .sort((a, b) => {
      if (b.categories.length !== a.categories.length) {
        return b.categories.length - a.categories.length
      }
      if (b.coverageStates.length !== a.coverageStates.length) {
        return b.coverageStates.length - a.coverageStates.length
      }
      return b.plans.length - a.plans.length || a.name.localeCompare(b.name)
    })
    .slice(0, limit)
}

export function groupPlansByCategory(plans: Plan[]): Map<ServiceCategory, Plan[]> {
  const grouped = new Map<ServiceCategory, Plan[]>()

  for (const category of categoryOrder) {
    const items = plans
      .filter((plan) => plan.category === category)
      .sort((a, b) => a.sortOrder - b.sortOrder)
    if (items.length > 0) grouped.set(category, items)
  }

  return grouped
}

export function providerOutboundLink(provider: Provider): OutboundLink | null {
  const links = provider.affiliateLinks.filter((link) => link.isActive !== false)
  const affiliate = links.find((link) => Boolean(link.affiliateUrl))
  if (affiliate?.affiliateUrl) {
    return {
      href: affiliate.affiliateUrl,
      label: affiliate.label || 'See provider deals',
      rel: 'sponsored nofollow noopener noreferrer',
    }
  }

  const direct = links.find((link) => Boolean(link.directUrl))
  if (direct?.directUrl) {
    return {
      href: direct.directUrl,
      label: direct.label || 'Visit provider website',
      rel: 'nofollow noopener noreferrer',
    }
  }

  if (provider.officialWebsite) {
    return {
      href: provider.officialWebsite,
      label: 'Visit provider website',
      rel: 'noopener noreferrer',
    }
  }

  return null
}

export function planSpecs(plan: Plan): { label: string; value: string }[] {
  const specs: { label: string; value: string }[] = []

  if (plan.category === 'INTERNET') {
    if (plan.downloadSpeedMbps) {
      specs.push({ label: 'Download', value: formatSpeed(plan.downloadSpeedMbps) })
    }
    if (plan.uploadSpeedMbps) {
      specs.push({ label: 'Upload', value: formatSpeed(plan.uploadSpeedMbps) })
    }
    specs.push({
      label: 'Data',
      value: formatDataCap(plan.dataCapGb, plan.isUnlimitedData),
    })
    if (plan.technology) {
      specs.push({ label: 'Network', value: formatTechnology(plan.technology) })
    }
  }

  if (plan.category === 'TV') {
    if (plan.channelCount) {
      specs.push({ label: 'Channels', value: `${plan.channelCount}+` })
    }
    if (plan.hasLocalChannels) specs.push({ label: 'Locals', value: 'Included' })
    if (plan.hasSports) specs.push({ label: 'Sports', value: 'Included' })
    if (plan.hasDvr) {
      specs.push({
        label: 'DVR',
        value: plan.dvrStorageHours
          ? `${plan.dvrStorageHours} hours`
          : 'Included',
      })
    }
    if (plan.streamingAvailable) {
      specs.push({ label: 'Streaming', value: 'Available' })
    }
  }

  if (plan.category === 'HOME_PHONE') {
    specs.push({
      label: 'Calling',
      value: plan.hasUnlimitedCalling ? 'Unlimited US' : 'Metered',
    })
    if (plan.hasInternationalCalling) {
      specs.push({ label: 'International', value: 'Available' })
    }
    specs.push({ label: 'Type', value: formatPhoneType(plan.phoneType) })
  }

  if (plan.category === 'HOME_SECURITY') {
    if (plan.hasProfessionalMonitoring) {
      specs.push({ label: 'Monitoring', value: 'Professional' })
    } else if (plan.hasSelfMonitoring) {
      specs.push({ label: 'Monitoring', value: 'Self-monitored' })
    }
    if (plan.hasCameras) specs.push({ label: 'Cameras', value: 'Available' })
    if (plan.hasDoorSensors) specs.push({ label: 'Door sensors', value: 'Included' })
    if (plan.hasMotionSensors) {
      specs.push({ label: 'Motion sensors', value: 'Included' })
    }
    specs.push({
      label: 'Contract',
      value: plan.contractRequired
        ? plan.contractMonths
          ? `${plan.contractMonths} months`
          : 'Required'
        : 'No contract',
    })
  }

  return specs
}

export function formatTechnology(technology: InternetTechnology): string {
  const labels: Record<InternetTechnology, string> = {
    FIBER: 'Fiber',
    CABLE: 'Cable',
    DSL: 'DSL',
    FIXED_WIRELESS: 'Fixed wireless',
    FIVE_G_HOME: '5G home',
    SATELLITE: 'Satellite',
  }

  return labels[technology] ?? technology
}

export function formatPhoneType(phoneType: string | null | undefined): string {
  if (!phoneType) return 'Home phone'
  const normalized = phoneType.toLowerCase()
  if (normalized === 'voip') return 'VoIP'
  if (normalized === 'pots') return 'Traditional landline'
  return phoneType
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${formatCount(count)} ${count === 1 ? singular : plural}`
}
