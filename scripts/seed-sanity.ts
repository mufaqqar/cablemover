import { createClient } from '@sanity/client'
import { loadEnvFile } from 'node:process'
import providersJson from '../data/providers.json'
import locationsJson from '../data/locations.json'
import type { LocationSeed, ProviderSeed } from '../types/seed'

try {
  loadEnvFile('.env')
} catch {
  // .env is optional when the variables are already exported in the shell.
}

type SeedDocument = {
  _id: string
  _type: string
  [key: string]: unknown
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? '2026-03-01'
const token = process.env.SANITY_API_TOKEN

if (!projectId) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID. Add it to .env before seeding.')
  process.exit(1)
}

if (!token) {
  console.error('Missing SANITY_API_TOKEN. Create an Editor token in the Sanity dashboard.')
  process.exit(1)
}

const providers = providersJson as unknown as ProviderSeed[]
const locations = locationsJson as unknown as LocationSeed[]

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
})

const slug = (current: string) => ({ _type: 'slug', current })
const reference = (id: string) => ({ _type: 'reference', _ref: id })
const stateId = (code: string) => `state-${code.toLowerCase()}`

async function commitInBatches(label: string, documents: SeedDocument[]) {
  let done = 0
  for (let index = 0; index < documents.length; index += 50) {
    const batch = documents.slice(index, index + 50)
    const transaction = client.transaction()
    for (const document of batch) {
      transaction.createOrReplace(document)
    }
    await transaction.commit()
    done += batch.length
    console.log(`  ${label}: ${done}/${documents.length}`)
  }
}

function buildLocationDocuments() {
  const states: SeedDocument[] = []
  const cities: SeedDocument[] = []
  const zipCodes: SeedDocument[] = []

  for (const state of locations) {
    states.push({
      _id: stateId(state.code),
      _type: 'state',
      code: state.code,
      name: state.name,
      slug: slug(state.slug),
      isActive: true,
    })

    for (const city of state.cities) {
      const cityId = `city-${city.slug}`
      cities.push({
        _id: cityId,
        _type: 'city',
        name: city.name,
        slug: slug(city.slug),
        state: reference(stateId(state.code)),
        county: city.county ?? null,
        population: city.population ?? null,
        isActive: true,
      })

      for (const zip of city.zips) {
        zipCodes.push({
          _id: `zip-${zip.code}`,
          _type: 'zipCode',
          code: zip.code,
          city: reference(cityId),
          state: reference(stateId(state.code)),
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

  return { states, cities, zipCodes }
}

function buildProviderDocuments() {
  const providersToCreate: SeedDocument[] = []
  const plansToCreate: SeedDocument[] = []
  const coverageToCreate: SeedDocument[] = []
  const affiliateLinksToCreate: SeedDocument[] = []
  const priceHistoryToCreate: SeedDocument[] = []

  for (const provider of providers) {
    const providerId = `provider-${provider.slug}`

    providersToCreate.push({
      _id: providerId,
      _type: 'provider',
      name: provider.name,
      slug: slug(provider.slug),
      description: provider.description,
      shortDescription: provider.shortDescription,
      logoUrl: provider.logoUrl,
      officialWebsite: provider.officialWebsite,
      supportPhone: provider.supportPhone ?? null,
      supportUrl: provider.supportUrl ?? null,
      serviceTypes: provider.serviceTypes,
      internetTechnologies: provider.internetTechnologies,
      categories: provider.categories,
      features: provider.features,
      pros: provider.pros,
      cons: provider.cons,
      isActive: true,
    })

    for (const [index, plan] of provider.plans.entries()) {
      const planId = `plan-${plan.slug}`
      const pricingStatus = plan.pricingStatus ?? 'NEEDS_REVIEW'

      plansToCreate.push({
        ...plan,
        _id: planId,
        _type: 'plan',
        provider: reference(providerId),
        slug: slug(plan.slug),
        pricingStatus,
        isActive: true,
        sortOrder: index,
        features: [],
      })

      if (plan.promotionalPrice != null || plan.regularPrice != null) {
        priceHistoryToCreate.push({
          _id: `price-${plan.slug}`,
          _type: 'priceHistory',
          plan: reference(planId),
          provider: reference(providerId),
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
      coverageToCreate.push({
        _id: `coverage-${provider.slug}-${stateCode.toLowerCase()}`,
        _type: 'providerCoverage',
        provider: reference(providerId),
        state: reference(stateId(stateCode)),
        level: 'STATE',
        category: null,
        notes: 'Imported from the provider coverageStates list.',
        sourceUrl: provider.officialWebsite,
        lastVerifiedAt: null,
      })
    }

    affiliateLinksToCreate.push({
      _id: `affiliate-${provider.slug}-website`,
      _type: 'affiliateLink',
      provider: reference(providerId),
      category: null,
      label: 'Visit Website',
      affiliateUrl: null,
      directUrl: provider.officialWebsite,
      trackingId: null,
      campaignId: null,
      isActive: true,
    })
  }

  return {
    providers: providersToCreate,
    plans: plansToCreate,
    coverage: coverageToCreate,
    affiliateLinks: affiliateLinksToCreate,
    priceHistory: priceHistoryToCreate,
  }
}

function buildAdminDocument(): SeedDocument[] {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL
  const passwordHash = process.env.ADMIN_BOOTSTRAP_PASSWORD_HASH

  if (!email || !passwordHash) return []

  return [
    {
      _id: `admin-${email.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      _type: 'adminUser',
      email,
      name: null,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    },
  ]
}

async function main() {
  console.log(`Seeding Sanity project ${projectId} (dataset: ${dataset})`)

  const { states, cities, zipCodes } = buildLocationDocuments()
  await commitInBatches('states', states)
  await commitInBatches('cities', cities)
  await commitInBatches('zip codes', zipCodes)

  const providerDocuments = buildProviderDocuments()
  await commitInBatches('providers', providerDocuments.providers)
  await commitInBatches('plans', providerDocuments.plans)
  await commitInBatches('provider coverage', providerDocuments.coverage)
  await commitInBatches('affiliate links', providerDocuments.affiliateLinks)
  await commitInBatches('price history', providerDocuments.priceHistory)

  const admins = buildAdminDocument()
  if (admins.length > 0) {
    await commitInBatches('admin users', admins)
  }

  console.log('Seed complete.')
}

main().catch((error: unknown) => {
  console.error('Seed failed:', error)
  process.exit(1)
})
