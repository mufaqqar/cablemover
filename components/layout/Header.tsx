'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, Phone, MapPin } from 'lucide-react'

const nav = [
  { href: '/internet', label: 'Internet' },
  { href: '/tv', label: 'TV' },
  { href: '/home-phone', label: 'Home Phone' },
  { href: '/home-security', label: 'Home Security' },
  { href: '/providers', label: 'Providers' },
  { href: '/compare', label: 'Compare Deals' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/95 backdrop-blur">
      <div className="bg-navy text-white">
        <div className="container-page flex h-10 items-center justify-between text-xs sm:text-sm">
          <p className="flex items-center gap-2 text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-amber-300" />
            Compare providers across the United States
          </p>
          <a href="tel:+18885551234" className="hidden items-center gap-2 font-medium text-white hover:text-amber-200 sm:flex">
            <Phone className="h-3.5 w-3.5" />
            Talk to an expert: (888) 555-1234
          </a>
        </div>
      </div>
      <div className="container-page flex h-18 items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-2" aria-label="CableMover home">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" /><path d="M12 5v14" /><circle cx="12" cy="12" r="8" opacity=".35" /><path d="M7 7l10 10" opacity=".6" />
            </svg>
          </div>
          <div className="leading-none">
            <div className="text-xl font-extrabold tracking-tight text-navy">Cable<span className="text-brand">Mover</span></div>
            <div className="mt-0.5 text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">Compare & Connect</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-medium text-slate-700 transition hover:text-brand">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/#zip-search" className="btn-primary !py-2.5 !text-sm">Find Providers</Link>
        </div>

        <button className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-slate-700 lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-white lg:hidden">
          <nav className="container-page flex flex-col py-3" aria-label="Mobile">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-lg px-2 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand" onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
            <Link href="/#zip-search" className="btn-primary mt-2 !w-full" onClick={() => setOpen(false)}>Find Providers</Link>
          </nav>
        </div>
      )}
    </header>
  )
}
