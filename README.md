# CableMover

Compare internet, TV, home phone, and home security providers by location.

The content and persistence layer is **WordPress** (ACF Pro + WPGraphQL + WPGraphQL for ACF + the bundled `CableMover Core` plugin). Sanity is the legacy export source; Prisma and PostgreSQL have been removed.

See [docs/WORDPRESS-MIGRATION.md](docs/WORDPRESS-MIGRATION.md) for the full migration, CPT/taxonomy/ACF setup, and go-live checklist.

## Data model

Sanity documents live in `sanity/schemas/` and mirror the previous Prisma models:

- `provider`, `plan` (with embedded `planFeature` objects)
- `state`, `city`, `zipCode`
- `providerCoverage`
- `affiliateLink`, `affiliateClick`
- `priceHistory`
- `faq`
- `adminUser`

The JSON arrays in `data/` are the seed source and the local fallback:

- `data/providers.json` – 15 providers and 53 plans
- `data/locations.json` – states, cities, and ZIP codes

## Environment

Copy `.env.example` to `.env`. The frontend reads WordPress GraphQL:

```bash
WORLDPRESS_API="https://your-site.hostingersite.com/graphql"
# Optional when /graphql requires auth:
WORDPRESS_API_TOKEN=""
```

Sanity variables are only used by `npm run export:wp` to merge the legacy dataset:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID="your-project-id"
NEXT_PUBLIC_SANITY_DATASET="production"
NEXT_PUBLIC_SANITY_API_VERSION="2026-03-01"
SANITY_API_TOKEN="editor-write-token"
```

`SANITY_API_TOKEN` is used by the seed script and the server-only read client. It must never be exposed to the browser. This also lets the app read a private dataset.

## Getting started

```bash
npm install
npm run dev
```

Open:

- Site: http://localhost:3000
- Studio: http://localhost:3000/studio
- Providers API: http://localhost:3000/api/providers
- Locations API: http://localhost:3000/api/locations

If `NEXT_PUBLIC_SANITY_PROJECT_ID` is empty, or the configured dataset has not been seeded yet, the app reads from the JSON arrays in `data/` so it still runs before Sanity is connected.

## Seeding Sanity

1. Create a project at https://www.sanity.io/manage or run `npm create sanity@latest` and connect it to this repository.
2. Add `http://localhost:3000` to the project's CORS origins.
3. Create an **Editor** API token and add it as `SANITY_API_TOKEN`.
4. Run:

```bash
npm run seed
```

The seed script is idempotent. It uses deterministic document IDs (for example `provider-xfinity`, `plan-xfinity-connect`, and `zip-77001`) and `createOrReplace`, so running it again updates the same documents instead of creating duplicates.

Optional admin bootstrap: set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD_HASH` (a bcrypt hash, never plaintext) before running the seed. The hash field is hidden in the Studio.

## How data is read

- `lib/wordpress/client.ts` queries the WordPress GraphQL endpoint (`cmCatalog`, `cmArticles`), cached with `use cache` + `cacheLife('hours')` + `cacheTag('wordpress', ...)`.
- `lib/wordpress/schema.ts` is the single source of truth for CPTs, taxonomies, and ACF field keys; `scripts/export-wordpress.ts` generates the export files and PHP ACF registration from it.
- `lib/wordpress/mappers.ts` converts WordPress data into the same `Provider`, `State`, `Faq`, and `Article` shapes the UI already uses.
- `lib/data/providers.ts`, `lib/data/locations.ts`, `lib/data/faqs.ts`, and `lib/articles.ts` expose cached server functions. When WordPress is unreachable or empty, they fall back to the JSON arrays in `data/`.

Use these functions from Server Components, Route Handlers, or other server code:

```ts
import { getProviders, getProviderBySlug } from '@/lib/data'

const providers = await getProviders()
const xfinity = await getProviderBySlug('xfinity')
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js (includes Studio at `/studio`) |
| `npm run build` | Production build |
| `npm run seed` | Import `data/*.json` into Sanity (legacy) |
| `npm run export:wp` | Export Sanity + JSON data to `export/` and regenerate ACF PHP |
| `npm run locations` | Regenerate `data/locations.json` |
| `npm run sanity` | Run the Sanity CLI (`npm run sanity cors add ...`) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Notes

- Sanity Studio is embedded through `next-sanity` at `/studio`.
- `next.config.ts` allows images from `cdn.sanity.io`.
- Provider logos currently use local paths such as `/logos/xfinity.svg`; the `logoUrl` field also accepts absolute URLs.
