import type { ReactNode } from 'react'
import { InfoIcon } from '@/components/icons'
import { cn } from '@/lib/utilities/cn'

export function Disclaimer({
  children,
  className,
}: {
  children?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl bg-sand-100 p-4 text-xs leading-5 text-ink-600 ring-1 ring-inset ring-ink-200/70',
        className,
      )}
    >
      <InfoIcon className="mt-0.5 size-4 shrink-0 text-ink-400" />
      <p>
        {children ??
          'Pricing, speeds, and availability are provided for comparison and may change. Confirm the final offer, equipment fees, and contract terms with the provider before signing up.'}
      </p>
    </div>
  )
}
