# Sanity → WordPress Migration Guide

WordPress is now the **content source of truth**; the Next.js app stays as the front end and reads from WPGraphQL.

```
WordPress (ACF Pro + WPGraphQL + WPGraphQL for ACF + CableMover Core plugin)
        └── /graphql  ──>  Next.js (lib/wordpress/client.ts)  ──>  live site
```

The local JSON files in `data/` remain as a safety fallback while you migrate. Once WordPress is populated, every page is served from WordPress.

---

## 1. Export the data (already done in this repo)

```bash
npm run export:wp
```

The script reads the live Sanity dataset (`NEXT_PUBLIC_SANITY_PROJECT_ID` + `SANITY_API_TOKEN`) **and** the JSON seed files, merges them (Sanity edits win), and writes:

| File | Purpose |
| --- | --- |
| `export/cablemover-data.json` | Full normalized dataset (2,745 posts, ACF field keys, taxonomies, relations). **Recommended import path.** |
| `export/cablemover-wordpress.xml` | WXR 1.2 file for WordPress `Tools → Import → WordPress`. |
| `export/acf-field-groups.json` | ACF Pro field groups for `ACF → Tools → Import`. |
| `export/export-report.json` | Counts by post type and data source diagnostics. |
| `wordpress/cablemover-core/includes/acf-groups.php` | Auto-generated PHP ACF field registration used by the plugin. |

Counts in the current export: 48 providers, 102 plans, 51 states, 149 cities, 207 ZIP codes, 2,014 coverage records, 48 affiliate links, 88 price snapshots, 38 articles.

> **Not migrated:** Sanity `adminUser` (credential hashes) and `affiliateClick` (analytics events). Keep them out of WordPress for security.

---

## 2. Install the WordPress plugins

In WP Admin → Plugins → Add New, install and activate:

1. **Advanced Custom Fields PRO** (ACF Pro)
2. **WPGraphQL**
3. **WPGraphQL for ACF** (ACF → WPGraphQL integration)
4. **CableMover Core** (included in this repo at `wordpress/cablemover-core/`)

To install **CableMover Core**, zip the folder and upload it via `Plugins → Add New → Upload Plugin`, or copy `wordpress/cablemover-core/` into `wp-content/plugins/` via SFTP/Hostinger File Manager, then activate it.

The plugin automatically registers **every custom post type, taxonomy, and ACF field group** listed below, so you do not have to click through 10 CPT screens by hand.

---

## 3. What the plugin creates (and how to create them manually if needed)

### Custom Post Types

All CPTs are `show_in_graphql = true`, `show_in_rest = true`, `public = false` (no public WordPress URLs that could conflict with your Next.js routes).

| WordPress CPT | GraphQL type | Source in Sanity |
| --- | --- | --- |
| `cm_provider` | `CmProvider` / `CmProviders` | `provider` |
| `cm_plan` | `CmPlan` / `CmPlans` | `plan` |
| `cm_state` | `CmState` / `CmStates` | `state` |
| `cm_city` | `CmCity` / `CmCities` | `city` |
| `cm_zip` | `CmZip` / `CmZips` | `zipCode` |
| `cm_coverage` | `CmCoverage` / `CmCoverages` | `providerCoverage` |
| `cm_affiliate` | `CmAffiliate` / `CmAffiliates` | `affiliateLink` |
| `cm_faq` | `CmFaq` / `CmFaqs` | `faq` |
| `cm_price_history` | `CmPriceHistory` / `CmPriceHistories` | `priceHistory` |
| `post` (built-in) | `Post` / `Posts` | `data/articles.json` |

To create one manually: `WP Admin → Custom Post Types → Add New` (if using a CPT UI plugin), set **Show in GraphQL = Yes**, **GraphQL Single Name** and **GraphQL Plural Name** to the values above, **Show in REST = Yes**, and **Public = No**. Using the bundled plugin avoids doing this nine times.

### Taxonomies

| Taxonomy | GraphQL names | Attached to | Terms |
| --- | --- | --- | --- |
| `cm_service_category` | `CmServiceCategory` / `CmServiceCategories` | `cm_provider`, `cm_plan`, `cm_affiliate`, `cm_faq` | `internet`, `tv`, `home_phone`, `home_security` |
| `cm_technology` | `CmTechnology` / `CmTechnologies` | `cm_provider`, `cm_plan` | `fiber`, `cable`, `dsl`, `fixed_wireless`, `five_g_home`, `satellite` |
| `category` (built-in) | `Category` / `Categories` | `post` | Article categories |

To create manually: `WP Admin → Taxonomies → Add New`, set **Show in GraphQL = Yes** and assign the post types.

### ACF Pro Custom Fields

The plugin registers 10 field groups (`group_cm_provider`, `group_cm_plan`, `group_cm_state`, `group_cm_city`, `group_cm_zip`, `group_cm_coverage`, `group_cm_affiliate`, `group_cm_faq`, `group_cm_price_history`, `group_cm_article`) located by `post_type == <CPT>`.

Manual alternative: `ACF → Tools → Import` → upload `export/acf-field-groups.json` → **Import Changes**. Every field has a stable **field key** (e.g. `field_cm_plan_promotional_price`, `field_cm_provider_logo_url`, `field_cm_plan_features` repeater) so the import data binds to fields without ambiguity.

Field types used: `Text`, `Textarea` (newline-separated lists), `URL`, `Number`, `True/False`, `Relationship` (returns target post ID, single selection), and `Repeater` (`label` + `value` for plan features).

---

## 4. Import the data into WordPress

### Option A (recommended): CableMover Core Importer

1. In WP Admin, open **CableMover → Import Data**.
2. Upload `export/cablemover-data.json` and click **Start Import**.
3. The importer runs in AJAX batches of 25 posts:
   - **Phase 1 (`posts`)** creates/updates every post by `(post_type, slug)`, assigns taxonomy terms, and writes every ACF field by field key.
   - **Phase 2 (`relations`)** resolves relationship fields (provider → plan, state → city → ZIP, etc.) to real WordPress post IDs.
4. It is **idempotent**: running it again updates existing posts instead of creating duplicates.
5. Check **CableMover → Status** for counts per post type and plugin health.

CLI alternative (if WP-CLI is available on Hostinger):

```bash
wp cm import wp-content/uploads/cablemover-data.json
```

### Option B: WXR XML import

1. Make sure **CableMover Core is active first** so the CPTs and taxonomies exist.
2. `WP Admin → Tools → Import → WordPress` → install/activate the WordPress Importer when prompted → choose `export/cablemover-wordpress.xml`.
3. Map the author to your admin user and run the import.
4. Relationship fields are stored as `_cm_relation_<field>` meta containing the target **slug**; the plugin's GraphQL resolver understands both ACF relationship IDs and these slug fallbacks, so the WXR path also produces working relations.

> With 2,745 posts, Option A is faster and more reliable on shared hosting than the WXR importer.

---

## 5. Verify WPGraphQL

Open `https://prosperous-lightpink-peafowl-98.hostingersite.com/graphql` and run:

```graphql
query Health {
  cmHealth
}
```

Then verify the two fields the Next.js frontend reads:

```graphql
query Catalog {
  cmCatalog
}
```

```graphql
query Articles {
  cmArticles
}
```

`cmCatalog` returns a JSON string with `{ "providers": [...], "states": [...], "faqs": [...] }`; `cmArticles` returns the JSON array of articles. Returning JSON avoids any dependency on ACF GraphQL field-name casing while still exposing all standard WPGraphQL + WPGraphQL for ACF fields.

Standard WPGraphQL queries also work for editors and other consumers, e.g.:

```graphql
query StandardProviders {
  cmProviders(first: 5) {
    nodes {
      id
      slug
      title
      acfFields {
        fieldCmProviderShortDescription
        fieldCmProviderOfficialWebsite
      }
    }
  }
}
```

> **Introspection disabled** in WPGraphQL settings is normal and does not affect these queries. If you want to explore the schema in GraphiQL, enable *Enable GraphQL Introspection* under `WPGraphQL → Settings`.

If `WPGraphQL for ACF` is active but `acfFields` does not appear yet, go to `WPGraphQL → Settings` → clear the GraphQL cache, or re-save an ACF field group so the schema regenerates.

---

## 6. Point the Next.js app live at WordPress

Your `.env` already contains:

```bash
WORLDPRESS_API="https://prosperous-lightpink-peafowl-98.hostingersite.com/graphql"
```

The app accepts both `WORLDPRESS_API` (your current spelling) and the canonical `WORDPRESS_API` / `NEXT_PUBLIC_WORDPRESS_API`. Optional extras:

```bash
# Only needed if the GraphQL endpoint requires authentication (JWT / Application Password)
WORDPRESS_API_TOKEN=""

# Your production site URL for metadata, sitemap, and RSS
NEXT_PUBLIC_SITE_URL="https://cablemover.net"
```

Then deploy/rebuild:

```bash
npm run build
npm run start
```

The frontend now calls `cmCatalog` and `cmArticles` on every build and caches results for 1 hour (`cacheLife('hours')` + `cacheTag('wordpress', ...)`). If WordPress is unreachable or empty, the app falls back to `data/*.json` so the site never goes blank during migration.

### Keep WordPress edits fresh on the frontend

The plugin clears its own 6-hour transients whenever a CPT or article is saved. To refresh the Next.js cache after publishing in WordPress, call `revalidateTag('wordpress')` from a webhook (or add a small WP `save_post` hook that POSTs to a Next.js revalidation route with a secret).

---

## 7. Post-migration checklist

- [ ] All 10 ACF field groups visible in `ACF → Field Groups`
- [ ] All 9 CPTs + 2 taxonomies visible in WP Admin and WPGraphQL
- [ ] `cmHealth` shows 48 `cm_provider`, 102 `cm_plan`, 51 `cm_state`, 38 `post`
- [ ] `/api/providers` on the Next.js site returns 48 providers from WordPress
- [ ] Spot-check `/providers/xfinity`, `/locations/alabama`, `/zip/35203`, `/blog`
- [ ] Images under `public/blog/images/` and `public/logos/` remain deployed with Next.js (media paths are relative URLs)
- [ ] WP permalinks / front-end are not intended to serve the site — WordPress is headless; keep the Next.js deployment as the public site
- [ ] Once verified, remove or disable the Sanity Studio route and revoke `SANITY_API_TOKEN`

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Cannot query field "cmCatalog"` | CableMover Core plugin is not active, or its `graphql_register_types` hook did not run. Re-activate the plugin and clear the WPGraphQL cache. |
| GraphQL returns `null` / frontend shows old data | Rebuild the Next.js app or invalidate `revalidateTag('wordpress')`. Check `CableMover → Status` for post counts. |
| WXR import shows "Invalid post type" | Register CPTs (activate CableMover Core) **before** running the WordPress Importer. |
| Import times out on Hostinger | Use Option A (AJAX batches of 25); do not use the single-request WXR importer for 2,745 posts. |
| `acfFields` missing from WPGraphQL | Activate WPGraphQL for ACF, ensure ACF field groups are active, and clear WPGraphQL cache. |
| `401` from `/graphql` | Set `WORDPRESS_API_TOKEN` (JWT) or allow public read for published CPTs. |
