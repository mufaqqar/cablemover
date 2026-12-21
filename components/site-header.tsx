'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react'
import { CloseIcon, MenuIcon } from '@/components/icons'
import { Logo } from '@/components/logo'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { cn } from '@/lib/utilities/cn'

type NavLink = {
  label: string
  href: string
}

type NavItem = NavLink & {
  children?: NavLink[]
}

const guidesSubmenuId = 'guides-submenu'

const navItems: NavItem[] = [
  { label: 'Internet', href: '/internet' },
  { label: 'TV', href: '/tv' },
  { label: 'Home Phone', href: '/home-phone' },
  { label: 'Home Security', href: '/home-security' },
  { label: 'Providers', href: '/providers' },
  {
    label: 'Guides',
    href: '/blog',
    children: [
      { label: 'All guides', href: '/blog' },
      { label: 'Internet speed test', href: '/speed-test' },
      { label: 'Wi-Fi coverage calculator', href: '/wifi-coverage-calculator' },
      { label: 'Data usage calculator', href: '/data-usage-calculator' },
    ],
  },
  { label: 'Locations', href: '/locations' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [guidesOpen, setGuidesOpen] = useState(false)
  const guidesRef = useRef<HTMLDivElement | null>(null)
  const guideToggleRef = useRef<HTMLButtonElement | null>(null)

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  function isItemActive(item: NavItem) {
    return (
      isActive(item.href) ||
      Boolean(item.children?.some((child) => isActive(child.href)))
    )
  }

  useEffect(() => {
    setGuidesOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!guidesOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (guidesRef.current && !guidesRef.current.contains(event.target as Node)) {
        setGuidesOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setGuidesOpen(false)
        guideToggleRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [guidesOpen])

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
            {navItems.map((item) => {
              if (item.children) {
                return (
                  <div
                    key={item.href}
                    ref={guidesRef}
                    className="relative"
                    onBlur={(event) => {
                      if (
                        !event.currentTarget.contains(
                          event.relatedTarget as Node | null,
                        )
                      ) {
                        setGuidesOpen(false)
                      }
                    }}
                  >
                    <div
                      className={cn(
                        'flex items-center rounded-full',
                        isItemActive(item)
                          ? 'bg-white text-ink-950 shadow-sm ring-1 ring-inset ring-ink-200/70'
                          : 'text-ink-600 hover:bg-white/70 hover:text-ink-950',
                      )}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setGuidesOpen(false)}
                        aria-current={isActive(item.href) ? 'page' : undefined}
                        className="rounded-l-full px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        {item.label}
                      </Link>
                      <button
                        ref={guideToggleRef}
                        type="button"
                        onClick={() => setGuidesOpen((value) => !value)}
                        aria-expanded={guidesOpen}
                        aria-controls={guidesSubmenuId}
                        aria-label={
                          guidesOpen
                            ? 'Close Guides submenu'
                            : 'Open Guides submenu'
                        }
                        className="grid place-items-center rounded-r-full px-2 py-2 transition-colors hover:bg-ink-950/5 focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        <ChevronDown
                          className={cn(
                            'size-3.5 transition-transform',
                            guidesOpen && 'rotate-180',
                          )}
                        />
                      </button>
                    </div>

                    {guidesOpen ? (
                      <div
                        id={guidesSubmenuId}
                        aria-label="Guides submenu"
                        className="absolute left-0 top-full z-50 w-60 pt-2"
                      >
                        <div className="rounded-2xl border border-ink-200/70 bg-white p-2 shadow-xl">
                          {item.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={() => {
                                setGuidesOpen(false)
                                setOpen(false)
                              }}
                              aria-current={
                                isActive(child.href) ? 'page' : undefined
                              }
                              className={cn(
                                'block rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                                isActive(child.href)
                                  ? 'bg-sand-100 text-ink-950'
                                  : 'text-ink-700 hover:bg-sand-100 hover:text-ink-950',
                              )}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )
              }

              return (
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
              )
            })}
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
              <div key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => {
                    setOpen(false)
                    setGuidesOpen(false)
                  }}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cn(
                    'rounded-xl px-4 py-3 text-base font-medium transition-colors',
                    isItemActive(item)
                      ? 'bg-white text-ink-950 shadow-sm ring-1 ring-inset ring-ink-200/70'
                      : 'text-ink-700 hover:bg-white/70',
                  )}
                >
                  {item.label}
                </Link>

                {item.children ? (
                  <div className="ml-4 mt-1 grid gap-1 border-l border-ink-200 pl-3">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={() => {
                          setOpen(false)
                          setGuidesOpen(false)
                        }}
                        aria-current={
                          isActive(child.href) ? 'page' : undefined
                        }
                        className={cn(
                          'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          isActive(child.href)
                            ? 'bg-white text-ink-950 shadow-sm ring-1 ring-inset ring-ink-200/70'
                            : 'text-ink-600 hover:bg-white/70 hover:text-ink-950',
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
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
