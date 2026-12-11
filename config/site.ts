export const siteConfig = {
  name: 'CableMover',
  domain: 'cablemover.net',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://cablemover.net',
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

export const slugToCategory: Record<string, 'INTERNET' | 'TV' | 'HOME_PHONE' | 'HOME_SECURITY'> = {
  internet: 'INTERNET',
  tv: 'TV',
  'home-phone': 'HOME_PHONE',
  'home-security': 'HOME_SECURITY',
}

export function absoluteUrl(path: string): string {
  const base = siteConfig.url.replace(/\/$/, '')
  const p = path.startsWith('/') ? path : `/${path}`
  return `${base}${p}`
}
