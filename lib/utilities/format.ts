export function formatPrice(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return 'Contact for pricing'
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (Number.isNaN(num)) return 'Contact for pricing'
  return `$${num.toFixed(num % 1 === 0 ? 0 : 2)}`
}

export function formatPricePerMonth(value: number | string | null | undefined): string {
  const p = formatPrice(value)
  if (p === 'Contact for pricing') return p
  return `${p}/mo`
}

export function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '0'
  return new Intl.NumberFormat('en-US').format(value)
}

export function formatSpeed(mbps: number | null | undefined): string {
  if (mbps === null || mbps === undefined) return 'N/A'
  if (mbps >= 1000) {
    const g = mbps / 1000
    return `${g % 1 === 0 ? g.toFixed(0) : g.toFixed(1)} Gbps`
  }
  return `${mbps} Mbps`
}

export function formatDataCap(gb: number | null | undefined, unlimited?: boolean): string {
  if (unlimited) return 'Unlimited'
  if (gb === null || gb === undefined) return 'Not specified'
  if (gb >= 1000) return `${(gb / 1000).toFixed(1)} TB`
  return `${gb} GB`
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return 'Not verified'
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return 'Not verified'
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
}

export function usStateName(code: string): string {
  return STATE_NAMES[code.toUpperCase()] ?? code.toUpperCase()
}

export const STATE_NAMES: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia',
  FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana',
  ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada',
  NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
  PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota',
  TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}
