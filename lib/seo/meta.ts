import { siteConfig } from '@/config/site'

const brandSuffix = ` | ${siteConfig.name}`

const trailingNoise = /[\s,;:&/|–—-]+$/
const trailingOpenPunctuation = /["'“”‘’(\[]+$/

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
 * appending the brand a second time.
 */
export function seoTitle(
  title: string,
  {
    max = 60,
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

  const available = Math.max(12, max - suffix.length - 1)
  return `${truncateAtWord(clean, available)}…${suffix}`
}

/**
 * Builds a meta/social description that fits the recommended ~160 character
 * range. It prefers a sentence boundary when one is close to the limit, then
 * falls back to a word boundary and adds an ellipsis.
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

  return `${truncateAtWord(clean, max - 1)}…`
}
