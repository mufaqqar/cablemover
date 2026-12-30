# CableMover

Compare internet, TV, home phone, and home security providers by location.

The content and persistence layer is **WordPress** (ACF Pro + WPGraphQL + WPGraphQL for ACF + the bundled `CableMover Core` plugin). Next.js is the public front end; WordPress is headless.

See [docs/WORDPRESS-MIGRATION.md](docs/WORDPRESS-MIGRATION.md) for the WordPress setup, CPT/taxonomy/ACF configuration, and go-live checklist.

## Data model

WordPress custom post types (registered by `wordpress/cablemover-core/`) mirror the domain types in `lib/types.ts`:

- `cm_provider`, `cm_plan` (with `planFeature` repeaters)
- `cm_state`, `cm_city`, `cm_zip`
- `cm_coverage`
- `cm_affiliate`, `cm_faq`, `cm_price_history`
- `post` (articles)

The JSON arrays in `data/` are the seed source and the local fallback:

- `data/providers.json` – 15 providers and 53 plans
- `data/locations.json` – states, cities, and ZIP codes

## Environment

Copy `.env.example` to `.env`. The frontend reads WordPress GraphQL:

```bash
WORLDPRESS_API="https://api.cablemover.net/graphql"
WORLDPRESS_ADMIN="https://api.cablemover.net/wp-admin"
WORLDPRESS_USERNAME="your-wp-admin-email"
WORDPRESS_PASSWORD="your-wp-password"
# Optional when /graphql requires auth:
# WORDPRESS_API_TOKEN=""
```

## Getting started

```bash
npm install
npm run dev
```

Open:

- Site: http://localhost:3000
- Providers API: http://localhost:3000/api/providers
- Locations API: http://localhost:3000/api/locations
- Sitemap index: http://localhost:3000/sitemap.xml

When WordPress is unreachable or empty, the app reads from the JSON arrays in `data/` so it still runs locally.

## How data is read

- `lib/wordpress/client.ts` queries the WordPress GraphQL endpoint (`cmCatalog`, `cmArticles`), cached with `use cache` + `cacheLife('hours')` + `cacheTag('wordpress', ...)`.
- `lib/wordpress/schema.ts` is the single source of truth for CPTs, taxonomies, and ACF field keys; `scripts/export-wordpress.ts` generates the export files and PHP ACF registration from it.
- `lib/wordpress/mappers.ts` converts WordPress data into the `Provider`, `State`, `Faq`, and `Article` shapes used by the UI.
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
| `npm run dev` | Start Next.js |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run export:wp` | Export JSON data to `export/` and regenerate ACF PHP |
| `npm run verify:wp` | Verify WordPress GraphQL against local data |
| `npm run locations` | Regenerate `data/locations.json` |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Notes

- Provider logos currently use local paths such as `/logos/xfinity.svg`; the `logoUrl` field also accepts absolute URLs.
- Canonical URLs use `https://cablemover.net` (non-www) in production.
