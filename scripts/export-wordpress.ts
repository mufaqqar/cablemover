/**
 * Export all CableMover content (Sanity live dataset + JSON seed + articles)
 * into WordPress-importable files.
 *
 * Run with: npm run export:wp
 *
 * Outputs:
 *   export/cablemover-data.json          Full normalized dataset for the plugin importer
 *   export/cablemover-wordpress.xml      WXR 1.2 for Tools -> Import -> WordPress
 *   export/acf-field-groups.json         ACF Pro field groups for Tools -> Import
 *   export/export-report.json            Counts and source diagnostics
 *   wordpress/cablemover-core/includes/acf-groups.php  PHP ACF registration
 */
import { createClient } from '@sanity/client'
import { loadEnvFile } from 'node:process'
import fs from 'node:fs'
import path from 'node:path'
import providersJson from '../data/providers.json'
import locationsJson from '../data/locations.json'
import articlesJson from '../data/articles.json'
import {
  ACF_GROUPS,
  POST_TYPES,
  SERVICE_CATEGORIES,
  TAXONOMIES,
  TECHNOLOGIES,
  type AcfField,
} from '../lib/wordpress/schema'
import type { Article } from '../lib/articles'
import type { LocationSeed, ProviderSeed } from '../types/seed'

try {
  loadEnvFile('.env')
} catch {
  // .env is optional when variables are exported in the shell.
}

const ROOT = process.cwd()
const EXPORT_DIR = path.join(ROOT, 'export')
const WP_PLUGIN_INCLUDES = path.join(ROOT, 'wordpress', 'cablemover-core', 'includes')

type TaxonomyTerms = Record<string, Record<string, string>>
type Entity = Record<string, unknown>

type ExportPost = {
  sourceId: string
  postType: string
  slug: string
  title: string
  content: string
  excerpt: string
  status: 'publish'
  date: string
  modified: string
  menuOrder: number
  taxonomies: Record<string, string[]>
  acf: Record<string, unknown>
  relations: Record<string, string | null>
  meta: Record<string, string | number>
}

type ExportPayload = {
  version: number
  generatedAt: string
  source: string
  postTypes: typeof POST_TYPES
  taxonomies: typeof TAXONOMIES
  terms: TaxonomyTerms
  posts: ExportPost[]
}

const providers = providersJson as unknown as ProviderSeed[]
const locations = locationsJson as unknown as LocationSeed[]
const articles = articlesJson as unknown as Article[]

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item'

const STATE_CODE_TO_SLUG = new Map(
  locations.map((state) => [state.code.toLowerCase(), state.slug]),
)
const stateCodeToSlug = (code: string) =>
  STATE_CODE_TO_SLUG.get(code.toLowerCase()) ?? code.toLowerCase()

const asArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []

const asLines = (value: unknown): string =>
  asArray(value).join('\n')

const asNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

const asBool = (value: unknown): boolean => value === true

const asString = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null

/** Merge Sanity document fields over JSON seed fields, ignoring undefined/null blanks. */
function mergeDefined(base: Entity, override: Entity): Entity {
  const out: Entity = { ...base }
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined || value === '_id' || value === '_type' || value === '_rev' || value === '_createdAt' || value === '_updatedAt') {
      continue
    }
    if (value === null && out[key] !== undefined && out[key] !== null) continue
    out[key] = value
  }
  return out
}

/** Build baseline entities from the JSON seed files (which are a superset of the initial Sanity seed). */
function buildFromJson() {
  const entities: Record<string, Map<string, Entity>> = {
    cm_provider: new Map(),
    cm_plan: new Map(),
    cm_state: new Map(),
    cm_city: new Map(),
    cm_zip: new Map(),
    cm_coverage: new Map(),
    cm_affiliate: new Map(),
    cm_faq: new Map(),
    cm_price_history: new Map(),
  }

  for (const state of locations) {
    const stateSlug = state.slug
    entities.cm_state.set(stateSlug, {
      _id: `state-${stateCodeToSlug(state.code)}`,
      slug: stateSlug,
      code: state.code,
      name: state.name,
      isActive: true,
    })

    for (const city of state.cities) {
      entities.cm_city.set(city.slug, {
        _id: `city-${city.slug}`,
        slug: city.slug,
        name: city.name,
        stateSlug,
        county: city.county ?? null,
        population: city.population ?? null,
        isActive: true,
      })

      for (const zip of city.zips) {
        entities.cm_zip.set(zip.code, {
          _id: `zip-${zip.code}`,
          slug: zip.code,
          code: zip.code,
          name: zip.code,
          citySlug: city.slug,
          stateSlug,
          county: city.county ?? null,
          latitude: zip.lat ?? null,
          longitude: zip.lon ?? null,
          timezone: null,
          population: null,
          isActive: true,
        })
      }
    }
  }

  for (const provider of providers) {
    const providerSlug = provider.slug
    entities.cm_provider.set(providerSlug, {
      _id: `provider-${providerSlug}`,
      slug: providerSlug,
      name: provider.name,
      shortDescription: provider.shortDescription ?? null,
      description: provider.description ?? null,
      logoUrl: provider.logoUrl ?? null,
      officialWebsite: provider.officialWebsite ?? null,
      supportPhone: provider.supportPhone ?? null,
      supportUrl: provider.supportUrl ?? null,
      serviceTypes: provider.serviceTypes ?? [],
      internetTechnologies: provider.internetTechnologies ?? [],
      categories: provider.categories ?? [],
      features: provider.features ?? [],
      pros: provider.pros ?? [],
      cons: provider.cons ?? [],
      coverageStates: provider.coverageStates ?? [],
      isActive: true,
    })

    for (const [index, plan] of provider.plans.entries()) {
      const planSlug = plan.slug
      const pricingStatus = plan.pricingStatus ?? 'NEEDS_REVIEW'
      entities.cm_plan.set(planSlug, {
        ...plan,
        _id: `plan-${planSlug}`,
        slug: planSlug,
        name: plan.name,
        providerSlug,
        category: plan.category,
        pricingStatus,
        isActive: true,
        sortOrder: index,
        features: [],
      })

      if (plan.promotionalPrice != null || plan.regularPrice != null) {
        entities.cm_price_history.set(planSlug, {
          _id: `price-${planSlug}`,
          slug: `price-${planSlug}`,
          name: `${plan.name} price snapshot`,
          planSlug,
          providerSlug,
          promotionalPrice: plan.promotionalPrice ?? null,
          regularPrice: plan.regularPrice ?? null,
          equipmentFee: plan.equipmentFee ?? null,
          pricingStatus,
          sourceUrl: plan.sourceUrl ?? null,
          note: 'Initial price snapshot imported from data/providers.json.',
          recordedAt: new Date().toISOString(),
        })
      }
    }

    for (const stateCode of provider.coverageStates) {
      const slug = `${providerSlug}-${stateCodeToSlug(stateCode)}`
      entities.cm_coverage.set(slug, {
        _id: `coverage-${slug}`,
        slug,
        name: `${provider.name} — ${stateCode}`,
        providerSlug,
        stateSlug: stateCodeToSlug(stateCode),
        citySlug: null,
        zipSlug: null,
        level: 'STATE',
        category: null,
        notes: 'Imported from the provider coverageStates list.',
        sourceUrl: provider.officialWebsite ?? null,
        lastVerifiedAt: null,
      })
    }

    entities.cm_affiliate.set(`${providerSlug}-website`, {
      _id: `affiliate-${providerSlug}-website`,
      slug: `${providerSlug}-website`,
      name: 'Visit Website',
      providerSlug,
      category: null,
      label: 'Visit Website',
      affiliateUrl: null,
      directUrl: provider.officialWebsite ?? null,
      trackingId: null,
      campaignId: null,
      isActive: true,
    })
  }

  return entities
}

const SANITY_TYPES = [
  'provider',
  'plan',
  'state',
  'city',
  'zipCode',
  'providerCoverage',
  'affiliateLink',
  'faq',
  'priceHistory',
]

async function fetchSanityDocuments(): Promise<{ docs: Entity[]; source: string } | null> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
  const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? '2026-03-01'
  const token = process.env.SANITY_API_TOKEN
  if (!projectId || !token) return null

  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false })
  try {
    const docs = await client.fetch<Entity[]>(
      '*[_type in $types]',
      { types: SANITY_TYPES },
    )
    return { docs, source: `Sanity project ${projectId} / ${dataset}` }
  } catch (error) {
    console.warn('Could not read live Sanity dataset; continuing with local JSON.', error)
    return null
  }
}

/** Merge live Sanity documents over the JSON baseline. Sanity edits always win. */
function mergeSanity(entities: Record<string, Map<string, Entity>>, docs: Entity[]) {
  const idToSlug = new Map<string, string>()
  const byType = new Map<string, Entity[]>()
  for (const doc of docs) {
    const list = byType.get(String(doc._type)) ?? []
    list.push(doc)
    byType.set(String(doc._type), list)
  }

  const docSlug = (doc: Entity, fallback = ''): string => {
    const raw = doc.slug
    if (typeof raw === 'string') return raw
    if (raw && typeof raw === 'object' && typeof (raw as Entity).current === 'string') {
      return String((raw as Entity).current)
    }
    return fallback
  }

  const resolveSlug = (ref: unknown): string | null => {
    const id =
      typeof ref === 'string'
        ? ref
        : ref && typeof ref === 'object' && typeof (ref as Entity)._ref === 'string'
          ? String((ref as Entity)._ref)
          : null
    if (!id) return null
    const fallback = id.replace(/^(provider|plan|state|city|zip|coverage|affiliate|price|faq)-/, '')
    if (id.startsWith('state-')) return stateCodeToSlug(fallback)
    return idToSlug.get(id) ?? fallback
  }

  for (const state of byType.get('state') ?? []) {
    const slug = docSlug(state, String(state.code ?? '').toLowerCase())
    if (slug) idToSlug.set(String(state._id), slug)
  }
  for (const city of byType.get('city') ?? []) {
    const slug = docSlug(city)
    if (slug) idToSlug.set(String(city._id), slug)
  }
  for (const zip of byType.get('zipCode') ?? []) {
    const slug = String(zip.code ?? '')
    if (slug) idToSlug.set(String(zip._id), slug)
  }
  for (const provider of byType.get('provider') ?? []) {
    const slug = docSlug(provider)
    if (slug) idToSlug.set(String(provider._id), slug)
  }
  for (const plan of byType.get('plan') ?? []) {
    const slug = docSlug(plan)
    if (slug) idToSlug.set(String(plan._id), slug)
  }
  for (const coverage of byType.get('providerCoverage') ?? []) {
    const slug = String(coverage._id ?? '').replace(/^coverage-/, '')
    if (slug) idToSlug.set(String(coverage._id), slug)
  }
  for (const affiliate of byType.get('affiliateLink') ?? []) {
    const slug = String(affiliate._id ?? '').replace(/^affiliate-/, '')
    if (slug) idToSlug.set(String(affiliate._id), slug)
  }
  for (const price of byType.get('priceHistory') ?? []) {
    const slug = String(price._id ?? '').replace(/^price-/, '')
    if (slug) idToSlug.set(String(price._id), slug)
  }

  const set = (type: string, slug: string, entity: Entity) => {
    entities[type].set(slug, mergeDefined(entities[type].get(slug) ?? {}, entity))
  }

  for (const doc of byType.get('state') ?? []) {
    const slug = docSlug(doc, String(doc.code ?? '').toLowerCase())
    if (slug) set('cm_state', slug, { ...doc, slug, name: doc.name ?? doc.code })
  }
  for (const doc of byType.get('city') ?? []) {
    const slug = docSlug(doc)
    if (slug) set('cm_city', slug, {
      ...doc,
      slug,
      stateSlug: resolveSlug(doc.state) ?? entities.cm_city.get(slug)?.stateSlug ?? null,
    })
  }
  for (const doc of byType.get('zipCode') ?? []) {
    const slug = String(doc.code ?? '')
    if (slug) set('cm_zip', slug, {
      ...doc,
      slug,
      name: slug,
      citySlug: resolveSlug(doc.city) ?? entities.cm_zip.get(slug)?.citySlug ?? null,
      stateSlug: resolveSlug(doc.state) ?? entities.cm_zip.get(slug)?.stateSlug ?? null,
    })
  }
  for (const doc of byType.get('provider') ?? []) {
    const slug = docSlug(doc)
    if (slug) set('cm_provider', slug, { ...doc, slug })
  }
  for (const doc of byType.get('plan') ?? []) {
    const slug = docSlug(doc)
    if (slug) set('cm_plan', slug, {
      ...doc,
      slug,
      providerSlug: resolveSlug(doc.provider) ?? entities.cm_plan.get(slug)?.providerSlug ?? null,
    })
  }
  for (const doc of byType.get('providerCoverage') ?? []) {
    const slug = String(doc._id ?? '').replace(/^coverage-/, '')
    if (slug) set('cm_coverage', slug, {
      ...doc,
      slug,
      name: `${entities.cm_provider.get(resolveSlug(doc.provider) ?? '')?.name ?? resolveSlug(doc.provider) ?? 'Provider'} — ${resolveSlug(doc.state)?.toUpperCase() ?? ''}`.trim(),
      providerSlug: resolveSlug(doc.provider),
      stateSlug: resolveSlug(doc.state),
      citySlug: resolveSlug(doc.city),
      zipSlug: resolveSlug(doc.zipCode),
    })
  }
  for (const doc of byType.get('affiliateLink') ?? []) {
    const slug = String(doc._id ?? '').replace(/^affiliate-/, '')
    if (slug) set('cm_affiliate', slug, {
      ...doc,
      slug,
      name: doc.label ?? 'Affiliate link',
      providerSlug: resolveSlug(doc.provider),
    })
  }
  for (const doc of byType.get('priceHistory') ?? []) {
    const slug = String(doc._id ?? '').replace(/^price-/, '')
    if (slug) set('cm_price_history', slug, {
      ...doc,
      slug,
      name: `${slug} price snapshot`,
      planSlug: resolveSlug(doc.plan),
      providerSlug: resolveSlug(doc.provider),
    })
  }
  for (const [index, doc] of (byType.get('faq') ?? []).entries()) {
    const slug = slugify(String(doc.slug ?? doc._id ?? `faq-${index}`))
    set('cm_faq', slug, {
      ...doc,
      slug,
      name: doc.question ?? `FAQ ${index + 1}`,
      question: doc.question ?? null,
      answer: doc.answer ?? null,
      providerSlug: resolveSlug(doc.provider),
    })
  }
}

/** Convert a normalized entity into a WordPress post with ACF field keys. */
function toExportPost(
  postType: string,
  entity: Entity,
  terms: TaxonomyTerms,
): ExportPost {
  const group = ACF_GROUPS.find((g) => g.postType === postType)
  const acf: Record<string, unknown> = {}
  const relations: Record<string, string | null> = {}
  const meta: Record<string, string | number> = {
    _cm_source_id: String(entity._id ?? entity.slug ?? ''),
  }

  const relationTarget = (fieldName: string): string | null => {
    const candidates = [
      entity[`${fieldName}Slug`],
      entity[fieldName],
      ...(fieldName === 'zipCode' ? [entity.zipSlug] : []),
    ]
    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate) return candidate
      if (candidate && typeof candidate === 'object' && typeof (candidate as Entity)._ref === 'string') {
        return String((candidate as Entity)._ref).replace(
          /^(provider|plan|state|city|zip)-/,
          '',
        )
      }
    }
    return null
  }

  for (const field of group?.fields ?? []) {
    const raw = entity[field.name]

    if (field.type === 'relationship') {
      const target = relationTarget(field.name)
      relations[field.name] = target
      if (target) meta[`_cm_relation_${field.name}`] = target
      continue
    }

    if (field.type === 'repeater') {
      const list = Array.isArray(raw) ? raw : []
      const labelKey = field.subFields?.find((s) => s.name === 'label')?.key
      const valueKey = field.subFields?.find((s) => s.name === 'value')?.key
      acf[field.key] = labelKey && valueKey
        ? list.map((row) => {
            const item = row as Record<string, unknown>
            return {
              [labelKey]: asString(item.label) ?? '',
              [valueKey]: asString(item.value) ?? '',
            }
          })
        : []
      continue
    }

    if (field.type === 'true_false') {
      acf[field.key] = asBool(raw) ? 1 : 0
      continue
    }

    if (field.type === 'number') {
      const n = asNumber(raw)
      if (n !== null) acf[field.key] = n
      continue
    }

    if (field.type === 'textarea' && Array.isArray(raw)) {
      acf[field.key] = asLines(raw)
      continue
    }

    if (raw !== undefined && raw !== null) {
      acf[field.key] = typeof raw === 'string' ? raw : String(raw)
    }
  }

  const taxonomies: Record<string, string[]> = {}

  if (postType === 'cm_provider' || postType === 'cm_plan') {
    const categories = asArray(entity.categories).concat(
      postType === 'cm_plan' && entity.category ? [String(entity.category)] : [],
    )
    taxonomies.cm_service_category = [...new Set(categories.map(toTaxonomySlug))]
    const techs = asArray(entity.internetTechnologies).concat(
      postType === 'cm_plan' && entity.technology ? [String(entity.technology)] : [],
    )
    taxonomies.cm_technology = [...new Set(techs.map(toTaxonomySlug))]
    for (const slug of taxonomies.cm_service_category) {
      terms.cm_service_category[slug] = SERVICE_CATEGORIES.find((c) => c.slug === slug)?.name ?? slug
    }
    for (const slug of taxonomies.cm_technology) {
      terms.cm_technology[slug] = TECHNOLOGIES.find((t) => t.slug === slug)?.name ?? slug
    }
  }

  const sortOrder = asNumber(entity.sortOrder) ?? 0
  if (sortOrder) meta.menu_order = sortOrder

  const publishedDate = asString(entity.date ?? entity.lastVerifiedAt ?? entity.recordedAt) ?? '2026-01-01T00:00:00'

  return {
    sourceId: String(entity._id ?? entity.slug ?? ''),
    postType,
    slug: String(entity.slug ?? slugify(String(entity.name ?? 'item'))),
    title: String(entity.name ?? entity.title ?? entity.slug ?? ''),
    content: String(entity.content ?? entity.description ?? entity.answer ?? ''),
    excerpt: String(entity.excerpt ?? entity.shortDescription ?? ''),
    status: 'publish',
    date: publishedDate,
    modified: String(entity.modified ?? publishedDate),
    menuOrder: sortOrder,
    taxonomies,
    acf,
    relations,
    meta,
  }
}

function toTaxonomySlug(value: string): string {
  const known = new Map<string, string>([
    ['INTERNET', 'internet'],
    ['TV', 'tv'],
    ['HOME_PHONE', 'home_phone'],
    ['HOME_SECURITY', 'home_security'],
    ['FIBER', 'fiber'],
    ['CABLE', 'cable'],
    ['DSL', 'dsl'],
    ['FIXED_WIRELESS', 'fixed_wireless'],
    ['FIVE_G_HOME', 'five_g_home'],
    ['SATELLITE', 'satellite'],
  ])
  return known.get(value) ?? slugify(value)
}

function toArticlePost(article: Article, terms: TaxonomyTerms): ExportPost {
  const group = ACF_GROUPS.find((g) => g.postType === 'post')!
  const acf: Record<string, unknown> = {}
  const categorySlugs: string[] = []
  const categories = article.categories?.length > 0 ? article.categories : [article.category]

  for (const category of categories) {
    if (!category?.slug) continue
    const slug = slugify(category.slug)
    categorySlugs.push(slug)
    terms.category[slug] = category.name ?? slug
  }

  const values: Record<string, unknown> = {
    articleImage: article.image,
    sourceUrl: article.sourceUrl,
    readingTime: article.readingTime,
    wordCount: article.wordCount,
    headingsJson: JSON.stringify(article.headings ?? []),
  }
  for (const field of group.fields) {
    const value = values[field.name]
    if (field.type === 'number') {
      if (asNumber(value) !== null) acf[field.key] = asNumber(value)
    } else if (value !== undefined && value !== null) {
      acf[field.key] = String(value)
    }
  }

  return {
    sourceId: `article-${article.id ?? article.slug}`,
    postType: 'post',
    slug: article.slug,
    title: article.title,
    content: article.content ?? '',
    excerpt: article.excerpt ?? '',
    status: 'publish',
    date: article.date,
    modified: article.modified ?? article.date,
    menuOrder: 0,
    taxonomies: { category: [...new Set(categorySlugs)] },
    acf,
    relations: {},
    meta: { _cm_source_id: `article-${article.id ?? article.slug}` },
  }
}

/** ACF Pro "Tools -> Import" JSON format. */
function buildAcfJson() {
  return ACF_GROUPS.map((group, index) => ({
    key: group.key,
    title: group.title,
    fields: group.fields.map((field: AcfField) => ({
      key: field.key,
      label: field.label,
      name: field.name,
      type: field.type === 'true_false' ? 'true_false' : field.type,
      ...(field.type === 'true_false' ? { ui: 1, ui_on_text: 'Yes', ui_off_text: 'No' } : {}),
      ...(field.type === 'relationship'
        ? {
            post_type: field.postType ? [field.postType] : ['post'],
            filters: [],
            return_format: 'id',
            max: 1,
            allow_null: 1,
          }
        : {}),
      ...(field.type === 'repeater'
        ? {
            layout: 'row',
            button_label: 'Add Feature',
            sub_fields: (field.subFields ?? []).map((sub) => ({
              key: sub.key,
              label: sub.label,
              name: sub.name,
              type: sub.type,
            })),
          }
        : {}),
    })),
    location: [[{ param: 'post_type', operator: '==', value: group.postType }]],
    menu_order: index + 1,
    position: 'normal',
    style: 'default',
    render_behaviour: 'default',
    active: true,
  }))
}

/** WordPress WXR 1.2 XML (Tools -> Import -> WordPress). */
function buildWxr(payload: ExportPayload, siteUrl: string): string {
  const esc = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')

  const cdata = (value: string) =>
    `<![CDATA[${String(value ?? '').replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`

  const wpDate = (iso: string) => {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '2026-01-01 00:00:00'
    return d.toISOString().replace('T', ' ').slice(0, 19)
  }
  const rfc2822 = (iso: string) => {
    const d = new Date(iso)
    return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString()
  }

  const categoryXml = Object.entries(payload.terms.category)
    .map(
      ([slug, name], i) => `  <wp:category>
    <wp:term_id>${1000 + i}</wp:term_id>
    <wp:category_nicename>${esc(slug)}</wp:category_nicename>
    <wp:cat_name>${cdata(name)}</wp:cat_name>
  </wp:category>`,
    )
    .join('\n')

  let termId = 2000
  const customTermsXml = TAXONOMIES.flatMap((tax) =>
    Object.entries(payload.terms[tax.name] ?? {}).map(([slug, name]) => {
      termId += 1
      return `  <wp:term>
    <wp:term_id>${termId}</wp:term_id>
    <wp:term_taxonomy>${esc(tax.name)}</wp:term_taxonomy>
    <wp:term_slug>${esc(slug)}</wp:term_slug>
    <wp:term_name>${cdata(name)}</wp:term_name>
  </wp:term>`
    }),
  ).join('\n')

  const itemsXml = payload.posts
    .map((post, index) => {
      const postId = 100000 + index
      const taxonomyXml = Object.entries(post.taxonomies)
        .flatMap(([taxonomy, slugs]) =>
          slugs.map(
            (slug) =>
              `    <category domain="${esc(taxonomy)}" nicename="${esc(slug)}"><![CDATA[${esc(payload.terms[taxonomy]?.[slug] ?? slug)}]]></category>`,
          ),
        )
        .join('\n')

      const acfMetaXml = Object.entries(post.acf)
        .map(
          ([key, value]) => `    <wp:postmeta>
      <wp:meta_key>${esc(key)}</wp:meta_key>
      <wp:meta_value>${cdata(typeof value === 'string' ? value : JSON.stringify(value))}</wp:meta_value>
    </wp:postmeta>`,
        )
        .join('\n')

      const extraMetaXml = Object.entries(post.meta)
        .map(
          ([key, value]) => `    <wp:postmeta>
      <wp:meta_key>${esc(key)}</wp:meta_key>
      <wp:meta_value>${cdata(String(value))}</wp:meta_value>
    </wp:postmeta>`,
        )
        .join('\n')

      return `  <item>
    <title>${cdata(post.title)}</title>
    <link>${esc(`${siteUrl}/?p=${postId}`)}</link>
    <pubDate>${rfc2822(post.date)}</pubDate>
    <dc:creator><![CDATA[admin]]></dc:creator>
    <guid isPermaLink="false">${esc(`${siteUrl}/?post_type=${post.postType}&amp;p=${postId}`)}</guid>
    <description></description>
    <content:encoded>${cdata(post.content)}</content:encoded>
    <excerpt:encoded>${cdata(post.excerpt)}</excerpt:encoded>
    <wp:post_id>${postId}</wp:post_id>
    <wp:post_date>${wpDate(post.date)}</wp:post_date>
    <wp:post_date_gmt>${wpDate(post.date)}</wp:post_date_gmt>
    <wp:comment_status>closed</wp:comment_status>
    <wp:ping_status>closed</wp:ping_status>
    <wp:post_name>${esc(post.slug)}</wp:post_name>
    <wp:status>${esc(post.status)}</wp:status>
    <wp:post_parent>0</wp:post_parent>
    <wp:menu_order>${post.menuOrder}</wp:menu_order>
    <wp:post_type>${esc(post.postType)}</wp:post_type>
    <wp:post_password></wp:post_password>
    <wp:is_sticky>0</wp:is_sticky>
${taxonomyXml}
${acfMetaXml}
${extraMetaXml}
  </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0"
  xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:wfw="http://wellformedweb.org/CommentAPI/"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:wp="http://wordpress.org/export/1.2/"
>
<channel>
  <title>CableMover WordPress Migration</title>
  <link>${esc(siteUrl)}</link>
  <description>Full export of Sanity + local dataset into WordPress CPTs, taxonomies, and ACF Pro fields.</description>
  <pubDate>${new Date().toUTCString()}</pubDate>
  <language>en-US</language>
  <wp:wxr_version>1.2</wp:wxr_version>
  <wp:base_site_url>${esc(siteUrl)}</wp:base_site_url>
  <wp:base_blog_url>${esc(siteUrl)}</wp:base_blog_url>
  <wp:author>
    <wp:author_id>1</wp:author_id>
    <wp:author_login><![CDATA[admin]]></wp:author_login>
    <wp:author_email><![CDATA[${esc(process.env.ADMIN_BOOTSTRAP_EMAIL ?? 'admin@cablemover.net')}]]></wp:author_email>
    <wp:author_display_name><![CDATA[admin]]></wp:author_display_name>
    <wp:author_first_name><![CDATA[admin]]></wp:author_first_name>
    <wp:author_last_name><![CDATA[admin]]></wp:author_last_name>
  </wp:author>
${categoryXml}
${customTermsXml}
${itemsXml}
</channel>
</rss>
`
}

function toPhpLiteral(value: unknown, level = 0): string {
  const pad = '  '.repeat(level)
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string') {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return 'array()'
    const items = value.map((item) => `${pad}  ${toPhpLiteral(item, level + 1)},`).join('\n')
    return `array(\n${items}\n${pad})`
  }
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return 'array()'
  const lines = entries
    .map(([key, item]) => `${pad}  '${key.replace(/'/g, "\\'")}' => ${toPhpLiteral(item, level + 1)},`)
    .join('\n')
  return `array(\n${lines}\n${pad})`
}

/** PHP file returning the ACF field groups for local PHP registration. */
function buildAcfPhp(): string {
  const groups = JSON.parse(JSON.stringify(buildAcfJson())) as unknown[]
  return `<?php
/**
 * Auto-generated from lib/wordpress/schema.ts by scripts/export-wordpress.ts.
 * Do not edit by hand; edit the TypeScript schema and run "npm run export:wp".
 *
 * @package CableMoverCore
 */

return ${toPhpLiteral(groups)};
`
}

async function main() {
  const sanity = await fetchSanityDocuments()
  const entities = buildFromJson()
  if (sanity) mergeSanity(entities, sanity.docs)

  const terms: TaxonomyTerms = {
    cm_service_category: Object.fromEntries(SERVICE_CATEGORIES.map((c) => [c.slug, c.name])),
    cm_technology: Object.fromEntries(TECHNOLOGIES.map((t) => [t.slug, t.name])),
    category: {},
  }

  const posts: ExportPost[] = []
  for (const def of POST_TYPES) {
    const map = entities[def.name]
    for (const [slug, entity] of map.entries()) {
      posts.push(toExportPost(def.name, { ...entity, slug }, terms))
    }
  }
  for (const article of articles) {
    posts.push(toArticlePost(article, terms))
  }

  // Validate every relationship target points to a real exported post slug.
  const byTypeAndSlug = new Map(posts.map((post) => [`${post.postType}:${post.slug}`, post]))
  const brokenRelations: string[] = []
  for (const post of posts) {
    const group = ACF_GROUPS.find((g) => g.postType === post.postType)
    for (const [fieldName, target] of Object.entries(post.relations)) {
      if (!target) continue
      const field = group?.fields.find((f) => f.name === fieldName)
      if (!field?.postType || !byTypeAndSlug.has(`${field.postType}:${target}`)) {
        brokenRelations.push(`${post.postType}/${post.slug}.${fieldName} -> ${target}`)
      }
    }
  }
  if (brokenRelations.length > 0) {
    console.warn(`Warning: ${brokenRelations.length} unresolved relations, e.g.`, brokenRelations.slice(0, 5))
  }

  const payload: ExportPayload = {
    version: 1,
    generatedAt: new Date().toISOString(),
    source: sanity ? `JSON seed + ${sanity.source}` : 'JSON seed (Sanity not reachable)',
    postTypes: POST_TYPES,
    taxonomies: TAXONOMIES,
    terms,
    posts,
  }

  fs.mkdirSync(EXPORT_DIR, { recursive: true })
  fs.mkdirSync(WP_PLUGIN_INCLUDES, { recursive: true })

  fs.writeFileSync(
    path.join(EXPORT_DIR, 'cablemover-data.json'),
    JSON.stringify(payload, null, 2),
  )
  fs.writeFileSync(
    path.join(EXPORT_DIR, 'cablemover-wordpress.xml'),
    buildWxr(payload, process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cablemover.net'),
  )
  fs.writeFileSync(
    path.join(EXPORT_DIR, 'acf-field-groups.json'),
    JSON.stringify(buildAcfJson(), null, 2),
  )
  const phpPath = path.join(WP_PLUGIN_INCLUDES, 'acf-groups.php')
  fs.writeFileSync(phpPath, buildAcfPhp())

  const counts: Record<string, number> = {}
  for (const post of posts) counts[post.postType] = (counts[post.postType] ?? 0) + 1
  const report = {
    generatedAt: payload.generatedAt,
    source: payload.source,
    sanityDocuments: sanity?.docs.length ?? 0,
    totalPosts: posts.length,
    postsByType: counts,
    terms: Object.fromEntries(
      Object.entries(terms).map(([taxonomy, map]) => [taxonomy, Object.keys(map).length]),
    ),
    acfFieldGroups: ACF_GROUPS.length,
    files: [
      'export/cablemover-data.json',
      'export/cablemover-wordpress.xml',
      'export/acf-field-groups.json',
      'wordpress/cablemover-core/includes/acf-groups.php',
    ],
  }
  fs.writeFileSync(path.join(EXPORT_DIR, 'export-report.json'), JSON.stringify(report, null, 2))

  console.log('WordPress export complete:', report.source)
  console.table(counts)
  console.log(`Total posts: ${posts.length}`)
  console.log('Files written:', report.files.join(', '))
}

main().catch((error: unknown) => {
  console.error('Export failed:', error)
  process.exit(1)
})
