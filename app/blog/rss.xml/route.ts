import { siteConfig } from '@/config/site'
import { articleDate, getArticles } from '@/lib/articles'

const baseUrl = siteConfig.url.replace(/\/$/, '')

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const articles = await getArticles()
  const latest = articles
    .map((article) => articleDate(article.modified))
    .sort((a, b) => b.getTime() - a.getTime())[0]

  const items = articles
    .map((article) => {
      const url = `${baseUrl}/blog/${article.slug}`
      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${articleDate(article.date).toUTCString()}</pubDate>
      <description>${escapeXml(article.excerpt)}</description>
      <category>${escapeXml(article.category.name)}</category>
    </item>`
    })
    .join('\n')

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${siteConfig.name} guides`)}</title>
    <link>${escapeXml(`${baseUrl}/blog`)}</link>
    <description>${escapeXml(
      'Practical guides to internet, TV, home phone, and home security from the CableMover editorial team.',
    )}</description>
    <language>en-US</language>
    <lastBuildDate>${(latest ?? new Date()).toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${baseUrl}/blog/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`

  return new Response(body, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
