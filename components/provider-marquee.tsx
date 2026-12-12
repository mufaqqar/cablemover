import { ProviderMark } from '@/components/provider-mark'
import type { ProviderSummary } from '@/lib/catalog'

export function ProviderMarquee({ providers }: { providers: ProviderSummary[] }) {
  const items = [...providers, ...providers]

  return (
    <div className="marquee-mask overflow-hidden py-2">
      <div className="marquee-track flex w-max animate-marquee items-center gap-3 hover:[animation-play-state:paused]">
        {items.map((provider, index) => (
          <span
            key={`${provider.slug}-${index}`}
            aria-hidden={index >= providers.length ? 'true' : undefined}
            className="inline-flex items-center gap-2.5 rounded-full border border-ink-200/80 bg-white px-3.5 py-2 shadow-sm"
          >
            <ProviderMark name={provider.name} size="sm" className="size-7 rounded-lg" />
            <span className="whitespace-nowrap text-sm font-semibold text-ink-800">
              {provider.name}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
