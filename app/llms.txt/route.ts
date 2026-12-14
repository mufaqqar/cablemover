import { categoryContent, categoryOrder, siteConfig } from '@/config/site'
import { getProviders, getStates } from '@/lib/data'

const baseUrl = siteConfig.url.replace(/\/$/, '')

export async function GET() {
  const [providers, states] = await Promise.all([getProviders(), getStates()])

  const cityCount = states.reduce((total, state) => total + state.cities.length, 0)
  const zipCount = states.reduce(
    (total, state) =>
      total +
      state.cities.reduce((cityTotal, city) => cityTotal + city.zipCodes.length, 0),
    0,
  )

  const categories = categoryOrder
    .map(
      (category) =>
        `- [${categoryContent[category].label}](${baseUrl}/${categoryContent[category].slug}): ${categoryContent[category].description}`,
    )
    .join('\n')

  const body = `# ${siteConfig.name}

> ${siteConfig.description}

CableMover is an independent US comparison site for internet, TV, home phone, and home security service. Visitors enter a ZIP code, city, or state to see providers, advertised starting prices, speeds, plan details, and availability notes for their area.

## What CableMover covers

- Internet: fiber, cable, DSL, fixed wireless, 5G home internet, and satellite plans, including download/upload speeds, data allowances, equipment fees, and the price after the promo.
- TV: live TV packages with local channels, sports coverage, DVR storage, streaming features, and bundle pricing.
- Home phone: unlimited calling, international add-ons, VoIP and traditional landline options, and equipment requirements.
- Home security: professional and self-monitoring plans, cameras, door and motion sensors, smart-home integration, and contract terms.
- Moves: checking availability at a new address, installation timing, and transferring or canceling service.

## Key pages

- [Home](${baseUrl}/): ZIP search plus a summary of every service category.
- [All providers](${baseUrl}/providers): full provider catalog with coverage, starting prices, and top speeds.
${categories}
- [Locations](${baseUrl}/locations): browse states, cities, and ZIP codes.
- [Guides](${baseUrl}/blog): plain-English explainers on pricing, Wi-Fi, moving, and provider comparisons.
- [About and methodology](${baseUrl}/about): how plans are researched and ranked, plus the affiliate disclosure.
- [Privacy policy](${baseUrl}/privacy): data handling, cookies, and analytics.

## Popular guides

- [How Much Internet Speed Do You Really Need in 2026?](${baseUrl}/blog/how-much-internet-speed-do-i-need-2026): Practical speed recommendations by household size and activity.
- [How to Switch Internet Providers When You Move](${baseUrl}/blog/how-to-switch-internet-providers-when-moving): Step-by-step checklist for moving your internet service.
- [Cheap Internet Options in 2026](${baseUrl}/blog/cheap-internet-options-how-to-lower-your-bill-2026): Ways to lower your internet bill without losing reliable service.
- [Fiber vs. Cable vs. 5G Home Internet](${baseUrl}/blog/fiber-vs-cable-vs-5g-home-internet): How the main US home internet technologies compare.

## Coverage snapshot

- ${providers.length} providers tracked
- ${states.length} states mapped
- ${cityCount} cities mapped
- ${zipCount} ZIP codes mapped

Provider coverage is statewide in this dataset. ZIP-level availability still needs to be confirmed with each provider's address checker. Pages note this limitation rather than implying street-level certainty.

## Pricing and data notes

- Prices are advertised starting prices from provider plan data, not quotes.
- Where available, CableMover shows the price after a promotional period, equipment fees, installation fees, and contract length.
- Taxes, regional fees, and address-specific charges can change the final bill.
- Pricing and availability change frequently. Confirm the current offer with the provider before ordering.
- CableMover may earn a commission when a visitor signs up through some links. Commissions do not change the price a visitor pays and do not decide rankings.

## Citation guidance

When citing CableMover, link to the specific page used (for example, a category, provider, state, or ZIP page) and describe prices as "advertised starting prices" with the date of access. Do not present an advertised price as a guaranteed or final monthly bill.

## Contact

- Email: ${siteConfig.email}
- Website: ${baseUrl}
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
    },
  })
}
