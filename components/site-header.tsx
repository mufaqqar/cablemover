'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { CloseIcon, MenuIcon } from '@/components/icons'
import { Logo } from '@/components/logo'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { cn } from '@/lib/utilities/cn'

const navItems = [
  { label: 'Internet', href: '/internet' },
  { label: 'TV', href: '/tv' },
  { label: 'Home Phone', href: '/home-phone' },
  { label: 'Home Security', href: '/home-security' },
  { label: 'Providers', href: '/providers' },
  { label: 'Guides', href: '/blog' },
  { label: 'Locations', href: '/locations' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-ink-950 text-white sm:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 text-[11px] font-medium sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-ink-300">
            <Sparkles className="size-3.5 text-accent-300" />
            Moving soon?{" "}
            <span className="text-white">Get connected before you arrive.</span>
          </p>
          <Link
            href="/search"
            className="group inline-flex items-center gap-1.5 font-semibold text-brand-300 transition-colors hover:text-brand-200"
          >
            Start with your ZIP
            <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <div className="border-b border-ink-200/70 bg-sand-50/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="CableMover home"
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'rounded-full px-3 py-2 text-sm font-medium transition-colors',
                  isActive(item.href)
                    ? 'bg-white text-ink-950 shadow-sm ring-1 ring-inset ring-ink-200/70'
                    : 'text-ink-600 hover:bg-white/70 hover:text-ink-950',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex xl:gap-3">
            <div className="hidden xl:block">
              <ZipSearchForm variant="compact" />
            </div>
            <ButtonLink href="/providers" variant="dark" size="sm">
              Compare providers
            </ButtonLink>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 place-items-center rounded-full bg-white text-ink-900 ring-1 ring-inset ring-ink-200 transition-colors hover:bg-sand-100 lg:hidden"
          >
            {open ? (
              <CloseIcon className="size-5" />
            ) : (
              <MenuIcon className="size-5" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink-200/70 bg-sand-50 px-4 pb-6 pt-4 shadow-xl lg:hidden"
        >
          <nav aria-label="Mobile" className="grid gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'rounded-xl px-4 py-3 text-base font-medium transition-colors',
                  isActive(item.href)
                    ? 'bg-white text-ink-950 shadow-sm ring-1 ring-inset ring-ink-200/70'
                    : 'text-ink-700 hover:bg-white/70',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div
            className="mt-4 rounded-2xl bg-ink-950 p-4"
            onSubmitCapture={() => setOpen(false)}
          >
            <p className="mb-3 text-sm font-semibold text-white">
              Check providers for your ZIP
            </p>
            <ZipSearchForm variant="panel" />
          </div>
          <ButtonLink
            href="/providers"
            variant="secondary"
            size="md"
            className="mt-4 w-full"
            onClick={() => setOpen(false)}
          >
            Compare all providers
          </ButtonLink>
        </div>
      ) : null}
    </header>
  )
}
