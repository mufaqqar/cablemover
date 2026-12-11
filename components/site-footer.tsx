import Link from 'next/link'
import { Logo } from '@/components/logo'
import { categoryContent, categoryOrder, siteConfig } from '@/config/site'

const exploreLinks = [
  { label: 'All providers', href: '/providers' },
  { label: 'Browse locations', href: '/locations' },
  { label: 'Search by ZIP', href: '/search' },
  { label: 'About CableMover', href: '/about' },
]

const legalLinks = [
  { label: 'Privacy policy', href: '/privacy' },
  { label: 'Affiliate disclosure', href: '/about#affiliate-disclosure' },
  { label: 'Methodology', href: '/about#methodology' },
]

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-ink-950 text-ink-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/" aria-label="CableMover home" className="inline-flex">
              <Logo variant="dark" />
            </Link>
            <p className="mt-4 text-sm leading-6 text-ink-300">
              Independent comparisons for internet, TV, home phone, and home
              security. We show the details that change your monthly bill, so
              you can choose with confidence.
            </p>
            <p className="mt-4 text-sm text-ink-400">
              Questions?{' '}
              <a
                href={`mailto:${siteConfig.email}`}
                className="font-medium text-brand-300 underline decoration-brand-300/40 underline-offset-4 hover:decoration-brand-300"
              >
                {siteConfig.email}
              </a>
            </p>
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
                    className="text-sm text-ink-200 transition-colors hover:text-white"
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
                    className="text-sm text-ink-200 transition-colors hover:text-white"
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
                    className="text-sm text-ink-200 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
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
