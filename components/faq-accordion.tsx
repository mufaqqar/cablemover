import { Plus } from 'lucide-react'
import { cn } from '@/lib/utilities/cn'

export type FaqItem = {
  question: string
  answer: string
}

export function FaqAccordion({
  items,
  className,
}: {
  items: FaqItem[]
  className?: string
}) {
  return (
    <div className={cn('divide-y divide-ink-200/70 overflow-hidden rounded-3xl border border-ink-200/80 bg-white', className)}>
      {items.map((item, index) => (
        <details key={item.question} className="group" open={index === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-sand-50 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span className="text-sm font-semibold text-ink-950 sm:text-base">
              {item.question}
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sand-100 text-ink-600 ring-1 ring-inset ring-ink-200 transition-transform duration-300 group-open:rotate-45 group-open:bg-ink-950 group-open:text-white group-open:ring-ink-950">
              <Plus className="size-4" />
            </span>
          </summary>
          <div className="px-5 pb-5 text-sm leading-6 text-ink-600 sm:px-6">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  )
}
