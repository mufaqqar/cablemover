import Link from 'next/link'
import { cacheLife } from 'next/cache'
import { ArrowRight, Mail, MapPin } from 'lucide-react'
import { Logo } from '@/components/logo'
import { ZipSearchForm } from '@/components/zip-search-form'
import { categoryContent, categoryOrder, siteConfig } from '@/config/site'

async function getCopyrightYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

const exploreLinks = [
  { label: 'All providers', href: '/providers' },
  { label: 'Blog & guides', href: '/blog' },
  { label: 'Browse locations', href: '/locations' },
  { label: 'Search by ZIP', href: '/search' },
  { label: 'Internet speed test', href: '/speed-test' },
  { label: 'Wi-Fi coverage calculator', href: '/wifi-coverage-calculator' },
  { label: 'Data usage calculator', href: '/data-usage-calculator' },
  { label: 'About CableMover', href: '/about' },
]

const legalLinks = [
  { label: 'Privacy policy', href: '/privacy' },
  { label: 'Affiliate disclosure', href: '/about#affiliate-disclosure' },
  { label: 'Methodology', href: '/about#methodology' },
]

export async function SiteFooter() {
  const year = await getCopyrightYear()

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-ink-200">
      <div className="absolute inset-0 bg-grid opacity-40" aria-hidden="true" />
      <div
        className="absolute -right-24 -top-24 size-72 rounded-full bg-brand-500/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
              Ready when you are
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              See every option at your new address.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-ink-300">
              One ZIP code is all it takes to compare providers, prices, and
              move-in availability.
            </p>
          </div>
          <div>
            <ZipSearchForm variant="panel" />
            <p className="mt-2 text-[11px] text-ink-400">
              No account needed. We only use your location to show local plans.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/" aria-label="CableMover home" className="inline-flex">
              <Logo variant="dark" />
            </Link>
            <p className="mt-4 text-sm leading-6 text-ink-300">
              Independent comparisons for internet, TV, home phone, and home
              security. We show the details that change your monthly bill, so
              you can choose with confidence.
            </p>
            <div className="mt-5 space-y-2 text-sm text-ink-300">
              <p className="inline-flex items-center gap-2">
                <Mail className="size-4 text-brand-300" />
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="font-medium text-brand-300 underline decoration-brand-300/40 underline-offset-4 hover:decoration-brand-300"
                >
                  {siteConfig.email}
                </a>
              </p>
              <p className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-brand-300" />
                {siteConfig.address}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
              Compare
            </h2>
            <ul className="mt-4 space-y-2.5">
              {categoryOrder.map((category) => (
                <li key={category}>
                  <Link
                    href={`/${categoryContent[category].slug}`}
                    className="inline-flex items-center gap-1.5 text-sm text-ink-200 transition-colors hover:text-white"
                  >
                    {categoryContent[category].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 text-sm text-ink-200 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
              Legal
            </h2>
            <ul className="mt-4 space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 text-sm text-ink-200 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/providers"
              className="group mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300 hover:text-brand-200"
            >
              Compare all providers
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="text-xs leading-5 text-ink-400">
            CableMover is an independent comparison service. We may earn a
            commission when you sign up through links on this site, at no extra
            cost to you. Pricing, speeds, and availability are provided for
            comparison and can change without notice. Always confirm the final
            offer with the provider before signing up.
          </p>
          <div className="mt-4 flex flex-col gap-2 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {siteConfig.name}. All rights reserved.
            </p>
            <p>Made for US households comparing their options.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
