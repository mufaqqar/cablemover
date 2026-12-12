import { SearchIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utilities/cn'

export function SearchForm({
  defaultValue = '',
  className,
  id = 'site-search',
}: {
  defaultValue?: string
  className?: string
  id?: string
}) {
  return (
    <form
      action="/search"
      role="search"
      className={cn(
        'flex items-center gap-2 rounded-2xl bg-white p-2 shadow-soft ring-1 ring-inset ring-ink-950/10 focus-within:ring-2 focus-within:ring-brand-500',
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">
        Search by ZIP code, city, state, or provider
      </label>
      <SearchIcon className="ml-2 size-5 shrink-0 text-ink-400" />
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="ZIP code, city, state, or provider"
        autoComplete="off"
        className="h-11 min-w-0 flex-1 bg-transparent text-base text-ink-950 outline-none placeholder:text-ink-400"
      />
      <Button type="submit" size="md" className="shrink-0">
        Search
      </Button>
    </form>
  )
}
