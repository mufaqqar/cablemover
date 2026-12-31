import { absoluteUrl, siteConfig } from '@/config/site'

const brandSuffix = ` | ${siteConfig.name}`

const trailingNoise = /[\s,;:&/|—–-]+$/
const trailingOpenPunctuation = /["'“‘(~[]+$/

/** Default OG/Twitter card used when a page has no dedicated image. */
export const defaultSocialImage = absoluteUrl('/opengraph-image')

export function socialImages(image?: string | null) {
  return [
    {
      url: image ? absoluteUrl(image) : defaultSocialImage,
      alt: `${siteConfig.name} — compare internet, TV, home phone, and home security`,
    },
  ]
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function truncateAtWord(value: string, max: number): string {
  if (value.length <= max) return value

  const slice = value.slice(0, max)
  const lastSpace = slice.lastIndexOf(' ')
  const boundary = lastSpace > 0 ? slice.slice(0, lastSpace) : slice

  return boundary
    .replace(trailingNoise, '')
    .replace(trailingOpenPunctuation, '')
    .trim()
}

/**
 * Builds a complete page title that stays within a safe SERP width.
 *
 * The returned string already includes the brand suffix, so use it with
 * `title: { absolute: seoTitle(...) }` to avoid the root layout template
 * appending the brand a second time. Titles are never cut off with an
 * ellipsis; long titles drop the brand suffix instead.
 */
export function seoTitle(
  title: string,
  {
    max = 65,
    brand = brandSuffix,
  }: { max?: number; brand?: string } = {},
): string {
  const clean = cleanText(title)
  const suffix = clean.toLowerCase().includes(siteConfig.name.toLowerCase())
    ? ''
    : brand

  if (clean.length + suffix.length <= max) {
    return `${clean}${suffix}`
  }

  if (clean.length <= max) return clean

  return truncateAtWord(clean, max)
}

/**
 * Builds a meta/social description that fits the recommended ~160 character
 * range. It prefers a sentence boundary when one is close to the limit, then
 * falls back to a word boundary without leaving a truncated word.
 */
export function seoDescription(description: string, max = 160): string {
  const clean = cleanText(description)

  if (clean.length <= max) return clean

  const slice = clean.slice(0, max)
  const sentenceEnd = Math.max(
    slice.lastIndexOf('. '),
    slice.lastIndexOf('! '),
    slice.lastIndexOf('? '),
  )

  if (sentenceEnd >= Math.floor(max * 0.6)) {
    return clean.slice(0, sentenceEnd + 1)
  }

  return truncateAtWord(clean, max)
}
