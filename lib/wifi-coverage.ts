export const WIFI_COVERAGE = {
  minSqFt: 300,
  maxSqFt: 10000,
  defaultSqFt: 2000,
  baseCoverageSqFt: 1800,
  maxShownNodes: 6,
} as const

export type FloorCount = 1 | 2 | 3

export type PlacementId = 'central' | 'side' | 'closet' | 'lower'

type PlacementOption = {
  id: PlacementId
  label: string
  shortLabel: string
  hint: string
  factor: number
}

export const PLACEMENT_OPTIONS: readonly PlacementOption[] = [
  {
    id: 'central',
    label: 'Central & open',
    shortLabel: 'Central',
    hint: 'Near the middle of the home, away from walls',
    factor: 1,
  },
  {
    id: 'side',
    label: 'One side of home',
    shortLabel: 'One side',
    hint: 'Close to an exterior wall or one end of the house',
    factor: 0.78,
  },
  {
    id: 'closet',
    label: 'Closet or behind walls',
    shortLabel: 'In a closet',
    hint: 'Tucked inside a cabinet, closet or utility space',
    factor: 0.66,
  },
  {
    id: 'lower',
    label: 'Basement or garage',
    shortLabel: 'Lower level',
    hint: 'Below or outside the main living area',
    factor: 0.56,
  },
]

const FLOOR_FACTORS: Record<FloorCount, number> = {
  1: 1,
  2: 0.82,
  3: 0.68,
}

export type CoverageInput = {
  homeSize: number
  floors: FloorCount
  placement: PlacementId
}

export type CoverageResult = {
  perUnitSqFt: number
  recommendedNodes: number
  shownNodes: number
  setupLabel: string
  summary: string
  headroom: number
  backhaul: string
  weakZones: string[]
  tips: string[]
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function clampHomeSize(value: number) {
  if (!Number.isFinite(value)) return WIFI_COVERAGE.defaultSqFt
  return clamp(
    Math.round(value),
    WIFI_COVERAGE.minSqFt,
    WIFI_COVERAGE.maxSqFt,
  )
}

function nodeLabel(count: number) {
  if (count > WIFI_COVERAGE.maxShownNodes) return '6+ node mesh'
  if (count === 1) return 'Single router'
  return `${count}-unit mesh`
}

export function calculateCoverage(input: CoverageInput): CoverageResult {
  const placement =
    PLACEMENT_OPTIONS.find((option) => option.id === input.placement) ??
    PLACEMENT_OPTIONS[0]

  const perUnitSqFt =
    Math.round(
      (WIFI_COVERAGE.baseCoverageSqFt *
        FLOOR_FACTORS[input.floors] *
        placement.factor) /
        50,
    ) * 50

  const nodesByArea = Math.ceil(input.homeSize / perUnitSqFt)
  const nodesByFloors = input.floors === 1 ? 1 : input.floors
  const recommendedNodes = Math.max(nodesByArea, nodesByFloors)
  const shownNodes = Math.min(recommendedNodes, WIFI_COVERAGE.maxShownNodes)
  const headroom = Math.round(
    ((recommendedNodes * perUnitSqFt - input.homeSize) / input.homeSize) * 100,
  )

  const weakZones: string[] = []
  if (placement.id === 'side') {
    weakZones.push('Rooms on the opposite side of the home')
  } else if (placement.id === 'closet') {
    weakZones.push('Rooms outside the closet or cabinet walls')
  } else if (placement.id === 'lower') {
    weakZones.push('Upstairs rooms and the far side of the main floor')
  }
  if (input.floors > 1) {
    weakZones.push('The floor farthest from the main router')
  }
  if (input.homeSize > perUnitSqFt * 2) {
    weakZones.push('Far corners and large rooms at the edges of the home')
  }
  if (!weakZones.length) {
    weakZones.push('No obvious weak zone from these inputs alone')
  }

  const tips: string[] = []
  if (placement.id === 'central') {
    tips.push('Keep the main router elevated and a few feet clear of thick walls.')
  } else if (placement.id === 'side') {
    tips.push('Move the main router toward the center if you can. If not, put the first node across the home.')
  } else if (placement.id === 'closet') {
    tips.push('At minimum, open the closet door. A shelf or wall mount will give you a noticeably stronger signal.')
  } else {
    tips.push('Treat the lower level as the network closet, not the Wi-Fi heart. Put nodes where people actually use devices.')
  }
  if (input.floors > 1) {
    tips.push('Plan one node per occupied floor instead of stacking several nodes on a single floor.')
  }
  if (recommendedNodes >= 4) {
    tips.push('Use Ethernet or MoCA backhaul for 4+ nodes so the extra hops do not cost you throughput.')
  }
  if (recommendedNodes === 1) {
    tips.push('Test from the farthest room before buying anything else.')
  }

  let summary: string
  if (recommendedNodes === 1) {
    summary =
      'Your space is within a single router’s realistic reach from this spot. Validate it with a walk-around Wi-Fi test before you add hardware.'
  } else if (recommendedNodes <= 3) {
    summary =
      'A small mesh system is the sweet spot. Put the extra node between the router and the weakest room, not in that room itself.'
  } else if (recommendedNodes <= WIFI_COVERAGE.maxShownNodes) {
    summary =
      'A larger mesh system will spread the signal more evenly. Space nodes through the home and keep at least one on every occupied floor.'
  } else {
    summary =
      'This is a large or heavily obstructed home. Go beyond a basic wireless mesh: plan wired access points or get a site survey.'
  }

  return {
    perUnitSqFt,
    recommendedNodes,
    shownNodes,
    setupLabel: nodeLabel(recommendedNodes),
    summary,
    headroom,
    backhaul:
      recommendedNodes >= 4 || placement.id === 'lower'
        ? 'Wired backhaul preferred'
        : 'Wireless backhaul is fine',
    weakZones,
    tips,
  }
}
