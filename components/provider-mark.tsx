import { cn } from '@/lib/utilities/cn'

const palettes = [
  'from-brand-500 to-brand-800',
  'from-slate-600 to-ink-950',
  'from-sky-500 to-indigo-700',
  'from-amber-400 to-orange-600',
  'from-rose-500 to-rose-800',
  'from-cyan-500 to-teal-800',
  'from-violet-500 to-purple-800',
  'from-emerald-500 to-emerald-800',
]

const sizes = {
  sm: 'size-9 rounded-xl text-[11px]',
  md: 'size-12 rounded-2xl text-sm',
  lg: 'size-16 rounded-2xl text-lg',
  xl: 'size-20 rounded-3xl text-2xl',
} as const

function hash(value: string): number {
  let total = 0
  for (let index = 0; index < value.length; index += 1) {
    total = (total * 31 + value.charCodeAt(index)) % 100000
  }
  return total
}

function providerInitials(name: string): string {
  const cleaned = name
    .replace(/\(.*?\)/g, ' ')
    .replace(/\b(5g|home|internet|fiber|tv|mobile|wireless)\b/gi, ' ')
    .trim()
  const words = cleaned.split(/[\s-]+/).filter(Boolean)

  if (words.length >= 2) {
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase()
  }

  return (cleaned.replace(/[^a-z0-9]/gi, '') || name)
    .slice(0, 2)
    .toUpperCase()
}

export function ProviderMark({
  name,
  size = 'md',
  className,
}: {
  name: string
  size?: keyof typeof sizes
  className?: string
}) {
  const palette = palettes[hash(name) % palettes.length]

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center bg-gradient-to-br font-semibold tracking-tight text-white shadow-sm ring-1 ring-inset ring-white/20',
        palette,
        sizes[size],
        className,
      )}
    >
      {providerInitials(name)}
    </span>
  )
}
