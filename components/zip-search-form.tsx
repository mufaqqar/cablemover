'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, type FormEvent } from 'react'
import { SearchIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utilities/cn'

type ZipSearchFormProps = {
  variant?: 'hero' | 'compact' | 'panel'
  className?: string
  id?: string
  autoFocus?: boolean
  defaultValue?: string
}

export function ZipSearchForm({
  variant = 'hero',
  className,
  id,
  autoFocus,
  defaultValue = '',
}: ZipSearchFormProps) {
  const router = useRouter()
  const generatedId = useId()
  const inputId = id ?? generatedId
  const [value, setValue] = useState(defaultValue)
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = value.trim()

    if (!query) {
      setError('Enter a ZIP code, city, or state to get started.')
      return
    }

    if (/^\d{5}$/.test(query)) {
      router.push(`/zip/${query}`)
      return
    }

    if (/^\d{1,4}$/.test(query)) {
      setError('ZIP codes are 5 digits. Try again or search by city instead.')
      return
    }

    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  if (variant === 'compact') {
    return (
      <form
        role="search"
        onSubmit={handleSubmit}
        className={cn('relative', className)}
      >
        <label htmlFor={inputId} className="sr-only">
          Search by ZIP code
        </label>
        <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-inset ring-ink-200 focus-within:ring-brand-500">
          <input
            id={inputId}
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setError('')
            }}
            inputMode="text"
            autoComplete="postal-code"
            placeholder="ZIP code"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className="h-8 w-24 bg-transparent px-3 text-xs text-ink-950 outline-none placeholder:text-ink-400"
          />
          <Button
            type="submit"
            size="sm"
            className="size-8 shrink-0 px-0"
            aria-label="Search by ZIP code"
          >
            <SearchIcon className="size-4" />
          </Button>
        </div>
        {error ? (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="absolute left-2 top-full mt-1 w-56 rounded-lg bg-ink-950 px-3 py-2 text-xs text-white shadow-lg"
          >
            {error}
          </p>
        ) : null}
      </form>
    )
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn('w-full', variant === 'hero' && 'max-w-xl', className)}
    >
      <label htmlFor={inputId} className="sr-only">
        Search by ZIP code, city, or state
      </label>
      <div
        className={cn(
          'flex items-center gap-2 bg-white p-2 shadow-soft ring-1 ring-inset ring-ink-950/10 focus-within:ring-2 focus-within:ring-brand-500',
          variant === 'hero' ? 'rounded-2xl' : 'rounded-xl',
        )}
      >
        <SearchIcon className="ml-1 hidden size-5 shrink-0 text-ink-400 sm:ml-2 sm:block" />
        <input
          id={inputId}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setError('')
          }}
          inputMode="text"
          autoComplete="postal-code"
          autoFocus={autoFocus}
          placeholder="Enter your ZIP code"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className="h-11 min-w-0 flex-1 bg-transparent pl-2 text-base text-ink-950 outline-none placeholder:text-ink-400 sm:pl-0"
        />
        <Button type="submit" size="md" className="shrink-0 px-4 sm:px-5">
          <span className="sm:hidden">Search</span>
          <span className="hidden sm:inline">Check availability</span>
        </Button>
      </div>
      <div className="mt-2 flex min-h-5 items-start justify-between gap-4">
        {error ? (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-xs font-medium text-rose-500"
          >
            {error}
          </p>
        ) : (
          <p className="text-xs text-ink-400">
            ZIP codes, cities, and states are all searchable.
          </p>
        )}
      </div>
    </form>
  )
}
