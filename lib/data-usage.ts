export const DATA_USAGE = {
  daysPerMonth: 30,
  capGb: 1000,
  gamingGbPerHour: 0.15,
  videoCallGbPerHour: 1.5,
  streamingRatesGbPerHour: {
    sd: 0.7,
    hd: 3,
    uhd: 7,
  },
  limits: {
    hours: { min: 0, max: 12 },
    downloadsGb: { min: 0, max: 5000 },
    users: { min: 1, max: 20 },
  },
} as const

export type StreamingQuality = keyof typeof DATA_USAGE.streamingRatesGbPerHour

export const STREAMING_QUALITIES: readonly {
  id: StreamingQuality
  label: string
  rate: number
}[] = [
  { id: 'sd', label: 'SD (about 0.7 GB/hr)', rate: DATA_USAGE.streamingRatesGbPerHour.sd },
  { id: 'hd', label: 'HD (about 3 GB/hr)', rate: DATA_USAGE.streamingRatesGbPerHour.hd },
  { id: 'uhd', label: '4K (about 7 GB/hr)', rate: DATA_USAGE.streamingRatesGbPerHour.uhd },
]

export type UsageInput = {
  streamingHours: number
  streamingQuality: StreamingQuality
  gamingHours: number
  videoCallHours: number
  downloadsGb: number
  users: number
}

export type UsageCategory = {
  id: 'streaming' | 'gaming' | 'calls' | 'downloads'
  label: string
  gb: number
  share: number
  detail: string
}

export type UsageResult = {
  monthlyGb: number
  dailyGb: number
  capPercent: number
  capLabel: string
  planFit: string
  advice: string
  breakdown: UsageCategory[]
}

export function clampNumber(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, Math.round(value)))
}

export function calculateUsage(input: UsageInput): UsageResult {
  const streamingRate =
    DATA_USAGE.streamingRatesGbPerHour[input.streamingQuality]

  const streamingGb =
    input.streamingHours * streamingRate * input.users * DATA_USAGE.daysPerMonth
  const gamingGb =
    input.gamingHours *
    DATA_USAGE.gamingGbPerHour *
    input.users *
    DATA_USAGE.daysPerMonth
  const callsGb =
    input.videoCallHours *
    DATA_USAGE.videoCallGbPerHour *
    input.users *
    DATA_USAGE.daysPerMonth
  const downloadsGb = input.downloadsGb

  const monthlyGb = streamingGb + gamingGb + callsGb + downloadsGb
  const dailyGb = monthlyGb / DATA_USAGE.daysPerMonth
  const capPercent = Math.round((monthlyGb / DATA_USAGE.capGb) * 100)

  const categories = [
    {
      id: 'streaming' as const,
      label: 'Streaming',
      gb: streamingGb,
      detail: `${input.streamingHours} hr/day × ${input.users} ${input.users === 1 ? 'user' : 'users'}`,
    },
    {
      id: 'gaming' as const,
      label: 'Gaming',
      gb: gamingGb,
      detail: `${input.gamingHours} hr/day × ${input.users} ${input.users === 1 ? 'user' : 'users'}`,
    },
    {
      id: 'calls' as const,
      label: 'Video calls',
      gb: callsGb,
      detail: `${input.videoCallHours} hr/day × ${input.users} ${input.users === 1 ? 'user' : 'users'}`,
    },
    {
      id: 'downloads' as const,
      label: 'Downloads',
      gb: downloadsGb,
      detail: 'Household total per month',
    },
  ]
    .map((category): UsageCategory => ({
      ...category,
      gb: Math.round(category.gb),
      share:
        monthlyGb > 0 ? Math.round((category.gb / monthlyGb) * 100) : 0,
    }))
    .sort((a, b) => b.gb - a.gb)

  const biggest = categories[0]

  let planFit: string
  let advice: string
  if (monthlyGb > DATA_USAGE.capGb) {
    planFit = 'Very heavy use'
    advice = `You are over a 1 TB monthly cap. An unlimited plan is the safest fit, especially with ${biggest.label.toLowerCase()} making up the largest share.`
  } else if (monthlyGb >= 600) {
    planFit = 'Heavy use'
    advice = `This is a heavy month. Look for unlimited or high-cap plans, and check whether ${biggest.label.toLowerCase()} is driving most of the traffic.`
  } else if (monthlyGb >= 200) {
    planFit = 'Typical household'
    advice = 'Most modern plans will absorb this comfortably. Prioritize speed, reliability and price rather than the size of the data allowance.'
  } else {
    planFit = 'Light use'
    advice = 'A smaller capped plan may be enough. Just confirm the cap in writing, because fees and throttling rules vary by provider.'
  }

  return {
    monthlyGb: Math.round(monthlyGb),
    dailyGb: Math.round(dailyGb),
    capPercent,
    capLabel:
      monthlyGb > DATA_USAGE.capGb ? 'Over a 1 TB cap' : 'Within a 1 TB cap',
    planFit,
    advice,
    breakdown: categories,
  }
}
