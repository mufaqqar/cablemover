/**
 * Verify that the WordPress GraphQL endpoint has all migrated data.
 *
 * Run with: npm run verify:wp
 */
import { loadEnvFile } from 'node:process'
import fs from 'node:fs'
import path from 'node:path'

try {
  loadEnvFile('.env')
} catch {
  // .env is optional when variables are exported in the shell.
}

const endpoint =
  process.env.WORDPRESS_API ||
  process.env.WORLDPRESS_API ||
  process.env.NEXT_PUBLIC_WORDPRESS_API ||
  ''

if (!endpoint) {
  console.error('No WordPress GraphQL URL configured. Set WORLDPRESS_API or WORLDPRESS_API in .env.')
  process.exit(1)
}

async function query<T>(gql: string): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: gql }),
  })
  const payload = (await response.json()) as { data?: T; errors?: { message: string }[] }
  if (!response.ok || payload.errors?.length) {
    throw new Error(payload.errors?.map((e) => e.message).join('; ') ?? `HTTP ${response.status}`)
  }
  if (!payload.data) throw new Error('Empty GraphQL data')
  return payload.data
}

async function main() {
  console.log(`Checking ${endpoint}`)

  const health = await query<{ cmHealth: string }>('query { cmHealth }')
  console.log('Health:', health.cmHealth)

  const catalog = await query<{ cmCatalog: string }>('query { cmCatalog }')
  if (!catalog.cmCatalog) throw new Error('cmCatalog is empty — run the WordPress import first')
  const data = JSON.parse(catalog.cmCatalog) as {
    providers?: unknown[]
    states?: unknown[]
    faqs?: unknown[]
  }
  const providerCount = data.providers?.length ?? 0
  const planCount = (data.providers ?? []).reduce<number>(
    (total, item) => total + ((item as { plans?: unknown[] }).plans?.length ?? 0),
    0,
  )
  const stateCount = data.states?.length ?? 0
  const cityCount = (data.states ?? []).reduce<number>(
    (total, item) => total + ((item as { cities?: unknown[] }).cities?.length ?? 0),
    0,
  )

  const articles = await query<{ cmArticles: string }>('query { cmArticles }')
  const articleCount = articles.cmArticles ? JSON.parse(articles.cmArticles).length : 0

  const reportPath = path.join(process.cwd(), 'export', 'export-report.json')
  const report = fs.existsSync(reportPath)
    ? (JSON.parse(fs.readFileSync(reportPath, 'utf8')) as { postsByType?: Record<string, number> })
    : null

  const results = {
    providers: [providerCount, report?.postsByType?.cm_provider],
    plans: [planCount, report?.postsByType?.cm_plan],
    states: [stateCount, report?.postsByType?.cm_state],
    cities: [cityCount, report?.postsByType?.cm_city],
    articles: [articleCount, report?.postsByType?.post],
  }

  console.table(
    Object.entries(results).map(([name, [actual, expected]]) => ({
      type: name,
      wordpress: actual,
      export: expected ?? '-',
      status: expected === undefined ? '?' : actual === expected ? 'OK' : 'MISMATCH',
    })),
  )

  const mismatches = Object.entries(results).filter(
    ([, [actual, expected]]) => expected !== undefined && actual !== expected,
  )
  if (mismatches.length > 0) {
    console.error('WordPress counts do not match the export. Re-run the importer.')
    process.exit(1)
  }
  console.log('WordPress GraphQL verification passed.')
}

main().catch((error: unknown) => {
  console.error('Verification failed:', error)
  process.exit(1)
})
