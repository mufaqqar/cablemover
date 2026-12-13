/**
 * Keyword clusters for CableMover.
 *
 * The clusters are intentionally small and specific. Each page should target a
 * single primary intent plus a handful of supporting phrases instead of
 * repeating the same broad keyword everywhere. The long-tail lists double as
 * AEO/GEO prompts: they mirror the questions people type into search engines
 * and AI assistants.
 */

export type KeywordCluster = {
  primary: string[]
  secondary: string[]
  longTail: string[]
}

const home: KeywordCluster = {
  primary: [
    'internet providers by ZIP code',
    'compare internet providers',
    'cable and internet deals by address',
  ],
  secondary: [
    'internet TV phone and home security comparison',
    'moving internet setup',
    'home services by ZIP',
    'cheapest internet plans',
  ],
  longTail: [
    'how do I find internet providers at my new address',
    'compare internet TV and home security for a move',
    'which internet providers serve my ZIP code',
    'cheapest internet plan for a family of four',
    'how much does internet cost per month in the US',
    'what is the difference between fiber cable and 5G home internet',
  ],
}

const internet: KeywordCluster = {
  primary: [
    'internet providers by ZIP code',
    'compare internet plans',
    'fiber and cable internet deals',
  ],
  secondary: [
    'internet plans near me',
    'cheapest internet service',
    'unlimited data internet plans',
    'no contract internet',
    '5G home internet',
    'satellite internet for rural areas',
  ],
  longTail: [
    'which internet providers are available in my area',
    'how much internet speed do I need for streaming and gaming',
    'cheapest fiber internet plans near me',
    'is 5G home internet good for working from home',
    'how to compare internet prices after the promo ends',
    'best internet plan for a household of four',
  ],
}

const tv: KeywordCluster = {
  primary: [
    'TV providers by ZIP code',
    'compare TV packages',
    'cable TV deals near me',
  ],
  secondary: [
    'live TV streaming packages',
    'TV and internet bundles',
    'local channels included',
    'sports channels TV package',
    'DVR TV plans',
  ],
  longTail: [
    'which TV providers serve my address',
    'how much does cable TV cost per month',
    'TV packages with local sports channels',
    'is streaming cheaper than cable TV',
    'how many channels do I need in a TV package',
    'compare TV and internet bundle prices',
  ],
}

const homePhone: KeywordCluster = {
  primary: [
    'home phone service by ZIP code',
    'compare home phone plans',
    'unlimited calling home phone',
  ],
  secondary: [
    'VoIP home phone plans',
    'home phone and internet bundle',
    'international calling plans',
    'landline service near me',
  ],
  longTail: [
    'how much does home phone service cost per month',
    'can I keep my phone number when I move',
    'is VoIP cheaper than a traditional landline',
    'home phone plans with unlimited international calling',
    'do I need internet for home phone service',
  ],
}

const homeSecurity: KeywordCluster = {
  primary: [
    'home security providers by ZIP code',
    'compare home security systems',
    'home security monitoring plans',
  ],
  secondary: [
    'professional home monitoring',
    'self monitored security system',
    'security cameras and sensors',
    'smart home security integration',
    'no contract home security',
  ],
  longTail: [
    'how much does home security monitoring cost per month',
    'is professional monitoring worth it',
    'home security system with no contract',
    'compare DIY and professional home security',
    'what equipment do I need for a home security system',
    'home security plans with cameras and door sensors',
  ],
}

const providers: KeywordCluster = {
  primary: [
    'internet and TV provider comparison',
    'compare all internet providers',
    'provider coverage and pricing',
  ],
  secondary: [
    'internet provider reviews and plans',
    'provider coverage by state',
    'compare provider starting prices',
  ],
  longTail: [
    'which internet providers cover the most states',
    'compare internet providers by price and speed',
    'internet providers with no data cap',
    'how to choose between fiber cable and satellite providers',
  ],
}

const locations: KeywordCluster = {
  primary: [
    'internet providers by state and ZIP code',
    'local internet and TV providers',
    'home services by location',
  ],
  secondary: [
    'internet providers in my city',
    'providers by state',
    'ZIP code internet availability',
  ],
  longTail: [
    'which internet providers are available in my city',
    'compare internet providers by ZIP code',
    'best internet providers in my state',
    'how to check internet availability at a new address',
  ],
}

const blog: KeywordCluster = {
  primary: [
    'internet and moving guides',
    'how to compare home services',
    'internet pricing explained',
  ],
  secondary: [
    'Wi-Fi troubleshooting guides',
    'moving checklist for utilities',
    'internet bill explained',
    'provider comparison guides',
  ],
  longTail: [
    'why is my internet bill higher than advertised',
    'how to fix slow Wi-Fi in an apartment',
    'what to do before you move internet service',
    'how to read an internet provider promo price',
    'how to lower your internet bill',
  ],
}

const about: KeywordCluster = {
  primary: ['about CableMover', 'independent internet comparison site'],
  secondary: ['how CableMover makes money', 'comparison methodology', 'editorial policy'],
  longTail: [
    'is CableMover free to use',
    'how does CableMover rank internet providers',
    'does CableMover earn commissions from providers',
  ],
}

export const keywordClusters = {
  home,
  internet,
  tv,
  homePhone,
  homeSecurity,
  providers,
  locations,
  blog,
  about,
} as const

export type KeywordPage = keyof typeof keywordClusters

/**
 * Returns a deduplicated keyword list for a page. `limit` keeps metadata lean —
 * search engines ignore long lists, but answer engines still read them.
 */
export function keywordsFor(page: KeywordPage, limit = 14): string[] {
  const cluster = keywordClusters[page]
  const all = [...cluster.primary, ...cluster.secondary, ...cluster.longTail]
  return [...new Set(all)].slice(0, limit)
}

export function categoryKeywords(slug: string): string[] {
  switch (slug) {
    case 'internet':
      return keywordsFor('internet')
    case 'tv':
      return keywordsFor('tv')
    case 'home-phone':
      return keywordsFor('homePhone')
    case 'home-security':
      return keywordsFor('homeSecurity')
    default:
      return keywordsFor('providers')
  }
}

/** Keyword clusters for a state or ZIP page, built from the location name. */
export function locationKeywords(place: string, extra: string[] = []): string[] {
  return [
    `internet providers in ${place}`,
    `compare internet in ${place}`,
    `TV and internet providers in ${place}`,
    `home services in ${place}`,
    `cheapest internet in ${place}`,
    `internet availability in ${place}`,
    ...extra,
  ].slice(0, 14)
}

export function providerKeywords(name: string, extra: string[] = []): string[] {
  return [
    `${name} plans and prices`,
    `${name} internet plans`,
    `${name} coverage by ZIP code`,
    `${name} TV and bundle deals`,
    `${name} availability near me`,
    `${name} reviews and pricing`,
    ...extra,
  ].slice(0, 14)
}

/** Site-wide keyword set used by the root layout metadata. */
export const rootKeywords = [
  ...new Set(
    Object.values(keywordClusters).flatMap((cluster) => [
      ...cluster.primary,
      ...cluster.secondary,
    ]),
  ),
].slice(0, 30)
