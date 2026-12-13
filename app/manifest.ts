import type { MetadataRoute } from 'next'
import { siteConfig } from '@/config/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} — Compare internet, TV & home services`,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#f8f7f3',
    theme_color: '#08101d',
    lang: 'en-US',
    dir: 'ltr',
    categories: ['utilities', 'shopping', 'productivity'],
    icons: [
      {
        src: '/icon.svg',
        type: 'image/svg+xml',
        sizes: 'any',
        purpose: 'any',
      },
      {
        src: '/favicon.ico',
        type: 'image/x-icon',
        sizes: 'any',
      },
    ],
  }
}
