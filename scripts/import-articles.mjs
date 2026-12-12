import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { parse } from 'node-html-parser'

const SITE = 'https://cablemover.net'
const OUTPUT = path.resolve('data/articles.json')
const IMAGE_DIR = path.resolve('public/blog/images')

const categoryLabels = {
  accecories: 'Accessories',
  internet: 'Internet',
  tv: 'TV',
  'home-security': 'Home Security',
}

function decodeEntities(value) {
  return parse(value ?? '').textContent.replace(/\s+/g, ' ').trim()
}

function stripHtml(value) {
  return decodeEntities(value)
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 70)
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'CableMover content migration' },
  })
  const text = await response.text()
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${url}`)
  }
  const start = text.indexOf('[')
  if (start === -1) throw new Error(`No JSON payload in response: ${url}`)
  return JSON.parse(text.slice(start))
}

async function downloadImage(url, cache, usedNames) {
  if (cache.has(url)) return cache.get(url)

  let filename = decodeURIComponent(path.basename(new URL(url).pathname))
  filename = filename.replace(/[^\w.-]/g, '-')
  if (!filename) filename = 'image'

  if (usedNames.has(filename)) {
    const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 8)
    filename = `${hash}-${filename}`
  }

  try {
    const response = await fetch(url, {
      headers: { 'user-agent': 'CableMover content migration' },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const buffer = Buffer.from(await response.arrayBuffer())
    await writeFile(path.join(IMAGE_DIR, filename), buffer)
    usedNames.add(filename)
    const localPath = `/blog/images/${filename}`
    cache.set(url, localPath)
    return localPath
  } catch (error) {
    console.warn(`  ! Could not download image ${url}: ${error.message}`)
    return url
  }
}

function rewriteInternalLink(href, articleSlugs) {
  if (!href) return href

  const cleaned = href.trim()
  if (cleaned.startsWith('#')) return cleaned

  try {
    const parsed = new URL(cleaned, SITE)
    if (!/(^|\.)cablemover\.net$/i.test(parsed.hostname)) return cleaned

    const segments = parsed.pathname.split('/').filter(Boolean)
    if (segments[0] === 'category' && segments[1]) {
      const slug = segments[1]
      if (slug === 'internet' || slug === 'tv' || slug === 'home-security' || slug === 'home-phone') {
        return `/${slug}`
      }
    }

    if (segments[0] === 'about-us') return '/about'
    if (segments[0] === 'contact-us') return '/about#contact'

    const slug = segments[0]
    if (slug && articleSlugs.has(slug)) return `/blog/${slug}`
  } catch {
    return cleaned
  }

  return cleaned
}

async function buildArticle(post, categoryMap, articleSlugs, imageCache, usedNames) {
  const originalHtml = post.content?.rendered ?? ''
  const root = parse(originalHtml, { comment: false })

  root.querySelectorAll('script, style, noscript, form, input, button, svg, canvas, iframe, link, meta').forEach((node) => node.remove())

  // The source posts contain KaTeX fragments with duplicated visible text.
  root.querySelectorAll('.katex-html').forEach((node) => node.remove())
  root.querySelectorAll('.katex-mathml, .katex').forEach((node) => {
    node.removeAttribute('class')
    node.removeAttribute('aria-hidden')
  })

  const imageNodes = root.querySelectorAll('img')
  await Promise.all(
    imageNodes.map(async (node) => {
      const src = node.getAttribute('src')
      if (!src) {
        node.remove()
        return
      }
      const absolute = new URL(src, SITE).href
      const localSrc = /cablemover\.net\/wp-content\/uploads\//i.test(absolute)
        ? await downloadImage(absolute, imageCache, usedNames)
        : absolute
      node.setAttribute('src', localSrc)
      node.setAttribute('alt', node.getAttribute('alt') || '')
      node.setAttribute('loading', 'lazy')
      node.setAttribute('decoding', 'async')
    }),
  )

  const linkNodes = root.querySelectorAll('a')
  linkNodes.forEach((node) => {
    const href = node.getAttribute('href')
    if (!href) {
      node.removeAttribute('href')
      return
    }
    const rewritten = rewriteInternalLink(href, articleSlugs)
    node.setAttribute('href', rewritten)
    if (/^https?:\/\//i.test(rewritten) && !/cablemover\.net/i.test(rewritten)) {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  root.querySelectorAll('h1').forEach((node) => {
    const replacement = parse(`<h2>${node.innerHTML}</h2>`)
    node.replaceWith(replacement.querySelector('h2'))
  })

  // Remove presentation attributes and classes, then rebuild heading anchors.
  root.querySelectorAll('*').forEach((node) => {
    for (const attribute of Object.keys(node.attributes)) {
      if (!['href', 'target', 'rel', 'src', 'alt', 'loading', 'decoding', 'colspan', 'rowspan', 'start'].includes(attribute)) {
        node.removeAttribute(attribute)
      }
    }
    if (node.rawTagName === 'img' && !node.getAttribute('src')) node.remove()
  })

  const headings = []
  const usedIds = new Set()
  root.querySelectorAll('h2, h3, h4').forEach((node, index) => {
    const text = node.textContent.replace(/\s+/g, ' ').trim()
    if (!text) {
      node.remove()
      return
    }
    let id = slugify(text) || `section-${index + 1}`
    if (usedIds.has(id)) {
      let suffix = 2
      while (usedIds.has(`${id}-${suffix}`)) suffix += 1
      id = `${id}-${suffix}`
    }
    usedIds.add(id)
    node.setAttribute('id', id)
    headings.push({ id, text, level: Number(node.rawTagName.slice(1)) })
  })

  root.querySelectorAll('p').forEach((node) => {
    if (!node.textContent.trim() && !node.querySelector('img')) node.remove()
  })

  const content = root.innerHTML.trim()
  const text = root.textContent.replace(/\s+/g, ' ').trim()
  const wordCount = text ? text.split(/\s+/).length : 0
  const readingTime = Math.max(1, Math.round(wordCount / 210))

  const category = (post.categories ?? [])
    .map((id) => categoryMap.get(id))
    .filter(Boolean)[0] ?? { name: 'Guides', slug: 'guides' }

  const categories = (post.categories ?? [])
    .map((id) => categoryMap.get(id))
    .filter(Boolean)

  const excerptSource = stripHtml(post.excerpt?.rendered ?? '')
    .replace(/\[…\]|\[&hellip;\]|\[\s*\.\.\.\s*\]/gi, '')
    .trim()

  let excerpt = excerptSource
  if (!excerpt) {
    excerpt = text.slice(0, 220)
  }
  if (excerpt.length > 240) {
    excerpt = `${excerpt.slice(0, 237).replace(/\s+\S*$/, '')}…`
  }

  const featured = post._embedded?.['wp:featuredmedia']?.[0]?.source_url
  const firstImage = originalHtml.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1]
  const imageUrl = featured || firstImage || null
  const image = imageUrl
    ? await downloadImage(new URL(imageUrl, SITE).href, imageCache, usedNames)
    : null

  return {
    id: post.id,
    slug: post.slug,
    title: decodeEntities(post.title?.rendered ?? post.slug),
    excerpt,
    content,
    date: post.date,
    modified: post.modified,
    category: {
      name: categoryLabels[category.slug] ?? category.name,
      slug: category.slug,
    },
    categories: categories.map((item) => ({
      name: categoryLabels[item.slug] ?? item.name,
      slug: item.slug,
    })),
    headings,
    wordCount,
    readingTime,
    image,
    sourceUrl: `${SITE}/${post.slug}/`,
  }
}

async function main() {
  await mkdir(IMAGE_DIR, { recursive: true })

  console.log('Fetching categories and posts…')
  const [categories, posts] = await Promise.all([
    fetchJson(`${SITE}/wp-json/wp/v2/categories?per_page=100`),
    fetchJson(`${SITE}/wp-json/wp/v2/posts?per_page=100&_embed=1&orderby=date&order=desc`),
  ])

  const categoryMap = new Map(
    categories.map((category) => [
      category.id,
      { name: category.name, slug: category.slug },
    ]),
  )
  const articleSlugs = new Set(posts.map((post) => post.slug))
  const imageCache = new Map()
  const usedNames = new Set()

  console.log(`Importing ${posts.length} articles…`)
  const articles = []

  for (const [index, post] of posts.entries()) {
    console.log(`  ${index + 1}/${posts.length} ${post.slug}`)
    const article = await buildArticle(post, categoryMap, articleSlugs, imageCache, usedNames)
    articles.push(article)
  }

  articles.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  await writeFile(OUTPUT, JSON.stringify(articles, null, 2), 'utf8')
  console.log(`\nWrote ${articles.length} articles and ${usedNames.size} images.`)
  console.log(`Output: ${OUTPUT}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
