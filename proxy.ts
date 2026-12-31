import { NextResponse, type NextRequest } from 'next/server'
import providerData from '@/data/providers.json'
import locationData from '@/data/locations.json'

/**
 * Validate provider and ZIP slugs before rendering starts.
 *
 * With Cache Components enabled, `dynamicParams` is unavailable and streaming
 * a `notFound()` from a page can only return a 200 status. Running this check
 * in Proxy lets invalid slugs return a real HTTP 404 while keeping the branded
 * not-found page. Redirects in `next.config.ts` run before Proxy, so legacy
 * provider aliases still redirect normally.
 */
/** Legacy aliases are handled here so they return an exact HTTP 301. */
const providerAliases: Record<string, string> = {
  tmobile: '/providers/t-mobile-home-internet',
  verizon: '/providers/verizon-fios',
}

const providerSlugs = new Set(providerData.map((provider) => provider.slug))
const zipCodes = new Set(
  locationData.flatMap((state) =>
    state.cities.flatMap((city) => city.zips.map((zip) => zip.code)),
  ),
)

export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split('/').filter(Boolean)
  const [section, value, ...rest] = segments

  if (section === 'providers' && rest.length === 0 && value && providerAliases[value]) {
    return NextResponse.redirect(
      new URL(providerAliases[value], request.url),
      301,
    )
  }

  const isValid =
    rest.length === 0 &&
    ((section === 'providers' && providerSlugs.has(value ?? '')) ||
      (section === 'zip' && zipCodes.has(value ?? '')))

  if (isValid) return NextResponse.next()

  return NextResponse.rewrite(new URL('/_not-found', request.url), {
    status: 404,
  })
}

export const config = {
  matcher: ['/providers/:path*', '/zip/:path*'],
}
