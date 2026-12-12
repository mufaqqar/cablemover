import { ArrowRight, Compass, Home, MapPin, Search } from 'lucide-react'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/button'
import { ZipSearchForm } from '@/components/zip-search-form'
import { categoryContent, categoryOrder } from '@/config/site'

export const metadata = {
  title: 'Page not found',
  description:
    'The page you were looking for could not be found. Search by ZIP code or browse providers and locations instead.',
}

const quickLinks = [
  {
    icon: Home,
    title: 'Compare every provider',
    body: 'Browse the full catalog by price, speed, and service.',
    href: '/providers',
  },
  {
    icon: MapPin,
    title: 'Browse by location',
    body: 'Find providers by state, city, or ZIP code.',
    href: '/locations',
  },
  {
    icon: Search,
    title: 'Search the catalog',
    body: 'Look up a provider, city, or service in one place.',
    href: '/search',
  },
]

export default function NotFound() {
  return (
    <section className="relative isolate flex flex-1 items-center overflow-hidden bg-ink-950 py-20 text-white sm:py-28">
      <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
      <div
        className="absolute -left-24 top-10 size-80 animate-blob rounded-full bg-brand-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -right-20 bottom-0 size-80 animate-blob rounded-full bg-accent-400/10 blur-3xl [animation-delay:-6s]"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
              <Compass className="size-4" />
              Error 404
            </p>
            <p className="mt-4 text-7xl font-semibold leading-none tracking-tight text-white/10 sm:text-8xl">
              404
            </p>
            <h1 className="mt-2 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              This page moved, or never{' '}
              <span className="text-gradient">existed.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-ink-300">
              Links get stale and plans change. Start with a ZIP code and we
              will show you what is actually available at your address.
            </p>

            <div className="mt-8 max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur sm:p-5">
              <p className="mb-3 text-sm font-semibold text-white">
                Search by ZIP code, city, or state
              </p>
              <ZipSearchForm variant="panel" />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/" variant="white" size="md">
                Back to home
                <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/providers" variant="dark" size="md">
                Compare providers
              </ButtonLink>
            </div>
          </div>

          <div className="space-y-3">
            {quickLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-brand-400/40 hover:bg-white/[0.07] sm:p-5"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-500/15 text-brand-300">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white">
                      {link.title}
                    </p>
                    <p className="mt-0.5 text-sm leading-6 text-ink-300">
                      {link.body}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-300" />
                </Link>
              )
            })}

            <div className="flex flex-wrap gap-2 pt-2">
              {categoryOrder.map((category) => (
                <Link
                  key={category}
                  href={`/${categoryContent[category].slug}`}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {categoryContent[category].label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
