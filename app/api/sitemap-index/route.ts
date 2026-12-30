import { siteConfig } from '@/config/site'

const baseUrl = siteConfig.url.replace(/\/$/, '')

const sitemapIds = ['pages', 'blog', 'providers', 'zipcodes'] as const

export function GET() {
  const entries = sitemapIds
    .map((id) => `  <sitemap><loc>${baseUrl}/sitemap/${id}.xml</loc></sitemap>`)
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  })
}
