import { PrismaClient, ServiceCategory, InternetTechnology, PricingStatus, AvailabilityLevel, AdminRole } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

type LocState = { code: string; name: string; slug: string; cities: { name: string; slug: string; county?: string; population?: number; zips: { code: string; lat?: number; lon?: number }[] }[] }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PlanSeed = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ProviderSeed = any

async function main() {
  const locations: LocState[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/locations.json'), 'utf8'))
  const providers: ProviderSeed[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/providers.json'), 'utf8'))

  console.log('Seeding states/cities/zips...')
  const stateMap = new Map<string, string>()
  for (const s of locations) {
    const st = await prisma.state.upsert({
      where: { code: s.code },
      update: { name: s.name, slug: s.slug },
      create: { code: s.code, name: s.name, slug: s.slug }
    })
    stateMap.set(s.code, st.id)
    for (const c of s.cities) {
      const city = await prisma.city.upsert({
        where: { slug: c.slug },
        update: { name: c.name, stateId: st.id, county: c.county ?? null, population: c.population ?? null },
        create: { name: c.name, slug: c.slug, stateId: st.id, county: c.county ?? null, population: c.population ?? null }
      })
      for (const z of c.zips) {
        await prisma.zipCode.upsert({
          where: { code: z.code },
          update: { stateId: st.id, cityId: city.id, county: c.county ?? null, latitude: z.lat ?? null, longitude: z.lon ?? null, population: c.population ?? null },
          create: { code: z.code, stateId: st.id, cityId: city.id, county: c.county ?? null, latitude: z.lat ?? null, longitude: z.lon ?? null, population: c.population ?? null }
        })
      }
    }
  }
  console.log(`States seeded: ${stateMap.size}`)

  console.log('Seeding providers/plans...')
  for (const p of providers) {
    const provider = await prisma.provider.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name, description: p.description, shortDescription: p.shortDescription,
        logoUrl: p.logoUrl, officialWebsite: p.officialWebsite, supportPhone: p.supportPhone ?? null,
        serviceTypes: p.serviceTypes ?? [], internetTechnologies: (p.internetTechnologies ?? []) as InternetTechnology[],
        features: p.features ?? [], pros: p.pros ?? [], cons: p.cons ?? [], isActive: true,
      },
      create: {
        name: p.name, slug: p.slug, description: p.description, shortDescription: p.shortDescription,
        logoUrl: p.logoUrl, officialWebsite: p.officialWebsite, supportPhone: p.supportPhone ?? null,
        serviceTypes: p.serviceTypes ?? [], internetTechnologies: (p.internetTechnologies ?? []) as InternetTechnology[],
        features: p.features ?? [], pros: p.pros ?? [], cons: p.cons ?? [], isActive: true,
      }
    })

    for (const cat of (p.categories ?? []) as ServiceCategory[]) {
      await prisma.providerCategory.upsert({
        where: { providerId_category: { providerId: provider.id, category: cat } },
        update: {},
        create: { providerId: provider.id, category: cat }
      })
    }

    for (const plan of (p.plans ?? []) as PlanSeed[]) {
      await prisma.plan.upsert({
        where: { slug: plan.slug },
        update: {
          providerId: provider.id, category: plan.category as ServiceCategory, name: plan.name,
          description: plan.description ?? null,
          downloadSpeedMbps: plan.downloadSpeedMbps ?? null, uploadSpeedMbps: plan.uploadSpeedMbps ?? null,
          technology: (plan.technology as InternetTechnology) ?? null,
          dataCapGb: plan.dataCapGb ?? null, isUnlimitedData: !!plan.isUnlimitedData,
          channelCount: plan.channelCount ?? null, hasSports: !!plan.hasSports, hasLocalChannels: !!plan.hasLocalChannels,
          hasPremiumChannels: !!plan.hasPremiumChannels, hasDvr: !!plan.hasDvr, dvrStorageHours: plan.dvrStorageHours ?? null,
          simultaneousStreams: plan.simultaneousStreams ?? null, streamingAvailable: !!plan.streamingAvailable,
          hasUnlimitedCalling: !!plan.hasUnlimitedCalling, hasInternationalCalling: !!plan.hasInternationalCalling, phoneType: plan.phoneType ?? null,
          monitoringPrice: plan.monitoringPrice ?? null, equipmentCost: plan.equipmentCost ?? null, installationCost: plan.installationCost ?? null,
          hasProfessionalMonitoring: !!plan.hasProfessionalMonitoring, hasSelfMonitoring: !!plan.hasSelfMonitoring, hasCameras: !!plan.hasCameras,
          hasDoorSensors: !!plan.hasDoorSensors, hasMotionSensors: !!plan.hasMotionSensors, hasSmartHomeIntegration: !!plan.hasSmartHomeIntegration, hasMobileApp: !!plan.hasMobileApp,
          contractMonths: plan.contractMonths ?? null, cancellationTerms: plan.cancellationTerms ?? null, trialPeriodDays: plan.trialPeriodDays ?? null,
          promotionalPrice: plan.promotionalPrice ?? null, regularPrice: plan.regularPrice ?? null, priceAfterPromo: plan.priceAfterPromo ?? null, promotionDurationMonths: plan.promotionDurationMonths ?? null,
          equipmentFee: plan.equipmentFee ?? null, equipmentFeeNote: plan.equipmentFeeNote ?? null, installationFee: plan.installationFee ?? null, installationFeeNote: plan.installationFeeNote ?? null,
          earlyTerminationFee: plan.earlyTerminationFee ?? null, taxesAndFeesNote: plan.taxesAndFeesNote ?? null, autopayDiscount: plan.autopayDiscount ?? null,
          bundleDiscountNote: plan.bundleDiscountNote ?? null, newCustomerOnly: !!plan.newCustomerOnly, contractRequired: !!plan.contractRequired,
          availabilityNote: plan.availabilityNote ?? null, pricingStatus: (plan.pricingStatus as PricingStatus) ?? 'NEEDS_REVIEW',
          lastVerifiedAt: plan.lastVerifiedAt ? new Date(plan.lastVerifiedAt) : null, sourceUrl: plan.sourceUrl ?? null, isActive: true,
        },
        create: {
          providerId: provider.id, category: plan.category as ServiceCategory, name: plan.name, slug: plan.slug,
          description: plan.description ?? null,
          downloadSpeedMbps: plan.downloadSpeedMbps ?? null, uploadSpeedMbps: plan.uploadSpeedMbps ?? null,
          technology: (plan.technology as InternetTechnology) ?? null,
          dataCapGb: plan.dataCapGb ?? null, isUnlimitedData: !!plan.isUnlimitedData,
          channelCount: plan.channelCount ?? null, hasSports: !!plan.hasSports, hasLocalChannels: !!plan.hasLocalChannels,
          hasPremiumChannels: !!plan.hasPremiumChannels, hasDvr: !!plan.hasDvr, dvrStorageHours: plan.dvrStorageHours ?? null,
          simultaneousStreams: plan.simultaneousStreams ?? null, streamingAvailable: !!plan.streamingAvailable,
          hasUnlimitedCalling: !!plan.hasUnlimitedCalling, hasInternationalCalling: !!plan.hasInternationalCalling, phoneType: plan.phoneType ?? null,
          monitoringPrice: plan.monitoringPrice ?? null, equipmentCost: plan.equipmentCost ?? null, installationCost: plan.installationCost ?? null,
          hasProfessionalMonitoring: !!plan.hasProfessionalMonitoring, hasSelfMonitoring: !!plan.hasSelfMonitoring, hasCameras: !!plan.hasCameras,
          hasDoorSensors: !!plan.hasDoorSensors, hasMotionSensors: !!plan.hasMotionSensors, hasSmartHomeIntegration: !!plan.hasSmartHomeIntegration, hasMobileApp: !!plan.hasMobileApp,
          contractMonths: plan.contractMonths ?? null, cancellationTerms: plan.cancellationTerms ?? null, trialPeriodDays: plan.trialPeriodDays ?? null,
          promotionalPrice: plan.promotionalPrice ?? null, regularPrice: plan.regularPrice ?? null, priceAfterPromo: plan.priceAfterPromo ?? null, promotionDurationMonths: plan.promotionDurationMonths ?? null,
          equipmentFee: plan.equipmentFee ?? null, equipmentFeeNote: plan.equipmentFeeNote ?? null, installationFee: plan.installationFee ?? null, installationFeeNote: plan.installationFeeNote ?? null,
          earlyTerminationFee: plan.earlyTerminationFee ?? null, taxesAndFeesNote: plan.taxesAndFeesNote ?? null, autopayDiscount: plan.autopayDiscount ?? null,
          bundleDiscountNote: plan.bundleDiscountNote ?? null, newCustomerOnly: !!plan.newCustomerOnly, contractRequired: !!plan.contractRequired,
          availabilityNote: plan.availabilityNote ?? null, pricingStatus: (plan.pricingStatus as PricingStatus) ?? 'NEEDS_REVIEW',
          lastVerifiedAt: plan.lastVerifiedAt ? new Date(plan.lastVerifiedAt) : null, sourceUrl: plan.sourceUrl ?? null, isActive: true,
        }
      })
    }

    for (const code of (p.coverageStates ?? [])) {
      const stateId = stateMap.get(code)
      if (!stateId) continue
      const existing = await prisma.providerCoverage.findFirst({ where: { providerId: provider.id, stateId, cityId: null, zipCodeId: null, category: null } })
      if (!existing) {
        await prisma.providerCoverage.create({ data: { providerId: provider.id, stateId, level: AvailabilityLevel.STATE, notes: 'State-level coverage. Address verification required for exact availability.' } })
      }
    }

    const existingLink = await prisma.affiliateLink.findFirst({ where: { providerId: provider.id, category: null } })
    if (!existingLink) {
      await prisma.affiliateLink.create({ data: { providerId: provider.id, label: 'Check Availability', directUrl: p.officialWebsite ?? null, affiliateUrl: null, isActive: true } })
    }
  }

  const faqs = [
    { scope:'global', question:'How do I find providers available at my address?', answer:'Enter your ZIP code on CableMover to see providers that may serve your area. Because availability can vary by street address, always confirm final eligibility and pricing on the provider\'s official website.', sortOrder:1 },
    { scope:'global', question:'Are the prices on CableMover exact?', answer:'Prices shown on CableMover are based on publicly advertised offers and provider source pages when available. Promotions, fees, taxes, and eligibility can change. Always verify the final price with the provider before ordering.', sortOrder:2 },
    { scope:'global', question:'What internet speed do I need?', answer:'For light browsing and email, 25-100 Mbps may be enough. For streaming, video calls, and households with multiple users, 300-500 Mbps is a common sweet spot. For heavy gaming, large downloads, or many connected devices, gigabit service may be worth considering.', sortOrder:3 },
    { scope:'global', question:'What is the difference between fiber, cable, and 5G home internet?', answer:'Fiber typically offers the most consistent speeds and symmetrical uploads. Cable is widely available and fast for downloads but often has slower uploads. 5G home internet is wireless and easy to set up, but speeds can vary based on signal and network conditions.', sortOrder:4 },
    { scope:'global', question:'Does CableMover sell internet or TV service?', answer:'No. CableMover is a comparison platform. We help you research providers and plans, then connect you to the provider to confirm availability and place an order.', sortOrder:5 },
  ]
  for (const f of faqs) {
    const exists = await prisma.faq.findFirst({ where: { scope: f.scope, question: f.question } })
    if (!exists) await prisma.faq.create({ data: { ...f, isActive: true } })
  }

  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL
  const adminPass = process.env.ADMIN_BOOTSTRAP_PASSWORD
  if (adminEmail && adminPass) {
    const hash = await bcrypt.hash(adminPass, 10)
    await prisma.adminUser.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: {},
      create: { email: adminEmail.toLowerCase(), name: 'Administrator', passwordHash: hash, role: AdminRole.ADMIN, isActive: true }
    })
    console.log('Admin user ensured:', adminEmail)
  }

  console.log('Seed complete.')
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(async () => { await prisma.$disconnect() })
