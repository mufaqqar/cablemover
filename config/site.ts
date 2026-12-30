import type { ServiceCategory } from '@/lib/sanity/types'

export { categoryOrder } from '@/lib/catalog'

// Always use the non-www canonical domain for metadataBase, canonicals,
// sitemap, robots.txt, OG URLs, and JSON-LD — even if an env var has www
// or still points at localhost in a production deployment.
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cablemover.net'
const canonicalSiteUrl =
  process.env.NODE_ENV === 'production'
    ? 'https://cablemover.net'
    : rawSiteUrl.replace(
        /^https?:\/\/www\.cablemover\.net\/?$/i,
        'https://cablemover.net',
      )

export const siteConfig = {
  name: 'CableMover',
  domain: 'cablemover.net',
  url: canonicalSiteUrl,
  tagline: 'Find the Best Internet, TV, Phone & Home Security Deals in Your Area.',
  description:
    'CableMover helps US households compare internet, TV, home phone, and home security providers by ZIP code. Explore plans, pricing, and availability in your area.',
  phone: '',
  email: 'support@cablemover.net',
  address: 'United States',
  social: {
    twitter: 'https://twitter.com/cablemover',
  },
}

export const categoryLabels: Record<string, string> = {
  INTERNET: 'Internet',
  TV: 'TV',
  HOME_PHONE: 'Home Phone',
  HOME_SECURITY: 'Home Security',
}

export const categorySlugs: Record<string, string> = {
  INTERNET: 'internet',
  TV: 'tv',
  HOME_PHONE: 'home-phone',
  HOME_SECURITY: 'home-security',
}

export const slugToCategory: Record<string, ServiceCategory> = {
  internet: 'INTERNET',
  tv: 'TV',
  'home-phone': 'HOME_PHONE',
  'home-security': 'HOME_SECURITY',
}

export const categoryContent: Record<
  ServiceCategory,
  {
    slug: string
    label: string
    eyebrow: string
    title: string
    description: string
    intro: string
    highlights: string[]
    compareTips: { title: string; body: string }[]
  }
> = {
  INTERNET: {
    slug: 'internet',
    label: 'Internet',
    eyebrow: 'Fiber, cable, 5G & satellite',
    title: 'Internet that keeps up with your household.',
    description:
      'Compare download speeds, upload speeds, data allowances, equipment fees and contract terms from providers available in your area.',
    intro:
      'The right internet plan depends on how many people are online, what you do online, and which technologies reach your address. Start with availability, then compare the details that show up on your bill.',
    highlights: ['Fiber and cable options', '5G and fixed wireless', 'Satellite for rural areas'],
    compareTips: [
      {
        title: 'Look beyond download speed',
        body: 'Upload speed matters for video calls, cloud backups and gaming. Fiber plans usually offer the strongest upload performance.',
      },
      {
        title: 'Check the data allowance',
        body: 'Some plans have a monthly data cap. Unlimited plans may still have network management rules in the fine print.',
      },
      {
        title: 'Add up the monthly extras',
        body: 'Equipment rental, taxes, and installation can change the real monthly cost. Compare the total, not just the advertised price.',
      },
    ],
  },
  TV: {
    slug: 'tv',
    label: 'TV',
    eyebrow: 'Live TV, sports & streaming',
    title: 'Build a TV lineup around what you actually watch.',
    description:
      'Compare channel counts, local channels, sports coverage, DVR storage and streaming features across TV providers.',
    intro:
      'A big channel count is not automatically a better TV package. Look for the channels you watch, the sports you follow, and whether you need DVR storage or streaming access.',
    highlights: ['Local and sports channels', 'DVR and on-demand', 'Streaming included'],
    compareTips: [
      {
        title: 'Check your must-have channels',
        body: 'Regional sports networks and premium channels vary by package and market. Confirm the lineup for your address before signing up.',
      },
      {
        title: 'DVR storage adds up',
        body: 'Cloud DVR limits and storage hours differ. If you record a lot of sports or series, compare the included hours and upgrade costs.',
      },
      {
        title: 'Bundle only when it saves',
        body: 'TV and internet bundles can lower the total, but promotional pricing often expires. Compare the price after the promo period too.',
      },
    ],
  },
  HOME_PHONE: {
    slug: 'home-phone',
    label: 'Home Phone',
    eyebrow: 'Unlimited calling & international',
    title: 'A home phone plan with no surprise long-distance bill.',
    description:
      'Compare unlimited calling, international calling and equipment requirements for home phone service.',
    intro:
      'Home phone service is often bundled with internet. Compare the calling features you need and check whether the plan requires a provider-supplied gateway.',
    highlights: ['Unlimited local calling', 'International add-ons', 'Bundle-friendly'],
    compareTips: [
      {
        title: 'Confirm international rates',
        body: 'Unlimited domestic calling does not always include international destinations. Check per-minute rates or add-on packages.',
      },
      {
        title: 'Check equipment requirements',
        body: 'Some providers require their own modem or phone gateway. That equipment may carry a monthly fee.',
      },
      {
        title: 'Compare bundle value',
        body: 'Phone service is frequently discounted when bundled with internet. Compare the bundle total against buying the services separately.',
      },
    ],
  },
  HOME_SECURITY: {
    slug: 'home-security',
    label: 'Home Security',
    eyebrow: 'Monitoring, cameras & smart home',
    title: 'Protect your home without overpaying for extras.',
    description:
      'Compare professional monitoring, self-monitoring, cameras, sensors and smart-home integration from home security providers.',
    intro:
      'Home security pricing combines equipment and monitoring. Decide whether you want professional monitoring, self-monitoring, or a mix of both before comparing monthly costs.',
    highlights: ['Professional monitoring', 'Cameras and sensors', 'Smart-home integration'],
    compareTips: [
      {
        title: 'Equipment vs. monitoring',
        body: 'A low monthly price may require paying for equipment upfront. Compare the first-year total, not only the monitoring rate.',
      },
      {
        title: 'Know the contract terms',
        body: 'Some security plans require a multi-year agreement. Check the cancellation policy and early termination fees before you commit.',
      },
      {
        title: 'Match sensors to your home',
        body: 'Door sensors, motion sensors and cameras solve different problems. Choose a package that fits your layout and routine.',
      },
    ],
  },
}

export function absoluteUrl(path: string): string {
  const base = siteConfig.url.replace(/\/$/, '')
  const p = path.startsWith('/') ? path : `/${path}`
  return `${base}${p}`
}
