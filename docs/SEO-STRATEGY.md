# CableMover SEO, GEO & AEO Strategy

This document is the operating plan for organic search, Generative Engine
Optimization (GEO), and Answer Engine Optimization (AEO) on CableMover. It maps
the code that now ships in the repo to the intent each page is supposed to win.

- **Site:** CableMover (`https://cablemover.net` by default, overridable with
  `NEXT_PUBLIC_SITE_URL`)
- **Audience:** US households moving, renting, or switching home services
- **Core offer:** compare internet, TV, home phone, and home security by ZIP code
- **Differentiators:** post-promo pricing, fees, contract terms, and local
  availability shown next to the advertised price

---

## 1. Objectives and KPIs

| Goal | Primary KPI | Supporting KPI |
| --- | --- | --- |
| Own "providers by ZIP code" intent | Non-brand organic clicks to `/zip/*` | Impressions for `internet providers <city> <state>` |
| Win category comparisons | Ranking for `compare <service> providers` | CTR on `/internet`, `/tv`, `/home-phone`, `/home-security` |
| Earn AI citations | Mentions in AI answer surfaces (ChatGPT, Perplexity, Google AI Overviews, Copilot) | Referral traffic from `chatgpt.com`, `perplexity.ai`, `gemini.google.com` |
| Build topical authority | Indexed guide count and internal links per cluster | Average position for long-tail questions |

Track monthly in Search Console plus an AI-referral segment in analytics
(referrers: `chatgpt.com`, `chat.openai.com`, `perplexity.ai`, `gemini.google.com`,
`copilot.microsoft.com`, `claude.ai`).

---

## 2. Keyword architecture

Keyword clusters live in `config/keywords.ts`. Each page uses one cluster via
`keywordsFor()` (or the location/provider helpers) so metadata stays focused
instead of repeating one giant list site-wide.

### Page → intent → cluster

| Page | Primary intent | Cluster | Example queries |
| --- | --- | --- | --- |
| `/` | Discover the tool | `home` | internet providers by ZIP code, compare internet providers |
| `/internet` | Compare internet | `internet` | cheapest fiber internet, 5G home internet, no contract internet |
| `/tv` | Compare TV | `tv` | TV providers by ZIP code, cable TV deals near me |
| `/home-phone` | Compare phone | `homePhone` | home phone service by ZIP, VoIP home phone plans |
| `/home-security` | Compare security | `homeSecurity` | home security providers by ZIP, monitoring plans |
| `/providers` | Browse all brands | `providers` | compare all internet providers, provider coverage |
| `/providers/[slug]` | Brand research | `providerKeywords(name)` | `<brand> plans and prices`, `<brand> coverage by ZIP` |
| `/locations` | Navigate coverage | `locations` | internet providers by state and ZIP |
| `/locations/[state]` | State research | `locationKeywords(state)` | internet providers in Texas, best internet in Florida |
| `/zip/[code]` | Local availability | `locationKeywords(city, state)` | internet providers in Austin TX, providers near ZIP 78701 |
| `/blog` | Learn | `blog` | internet pricing explained, moving checklist utilities |
| `/blog/[slug]` | Solve a question | article-derived | why is my internet bill higher than advertised |
| `/about` | Trust | `about` | how CableMover ranks providers, affiliate disclosure |
| `/privacy` | Trust | privacy set | CableMover privacy policy |
| `/search` | Utility | `locations` (noindex) | — |

### Rules

1. **One intent per URL.** The category pages own comparison intent; ZIP pages
   own availability intent; guides own question intent. Do not target
   "providers in <city>" from the home page.
2. **Local modifiers scale.** ZIP and state pages generate long-tail coverage
   from real data. Only pages backed by mapped data are indexable.
3. **Brand pages stay factual.** Provider pages target `<brand> + plans`,
   `+ coverage`, `+ prices`. Avoid unverifiable superlatives in titles.
4. **No keyword stuffing.** Metadata is capped at 14 keywords by
   `keywordsFor(page, limit)`. Body copy leads with the answer, then the detail.

---

## 3. URL and internal linking

```
/                         Home + ZIP entry point
/internet /tv /home-phone /home-security    Category comparison
/providers                Full catalog
/providers/[slug]         Brand profile
/locations                State index
/locations/[state]        State + city/ZIP links
/zip/[code]               ZIP-level availability
/blog                     Guide index
/blog/[slug]              Guide
/about /privacy           Trust pages
```

Internal-link rules (already reflected in components):

- Home → categories, featured providers, plans, guides, ZIP search.
- Category → providers in that category, plans, sibling categories, FAQ, ZIP.
- Provider → plans, coverage, related providers, category links.
- State → providers, top plans, every city + ZIP in that state.
- ZIP → providers covering the state, nearby ZIPs, state page, order checklist.
- Blog → related guides, provider page where relevant, ZIP search CTA.
- Footer repeats category, provider, location, guide, and legal links on every
  page.

Every indexable page has a breadcrumb trail (visible + `BreadcrumbList` JSON-LD).

---

## 4. Metadata standards

Set in each page's `metadata`/`generateMetadata`:

- **Title:** unique, 50–60 characters, primary phrase first.
- **Description:** 140–160 characters, answer-first, no boilerplate.
- **Canonical:** absolute path for every indexable page (root layout no longer
  sets one).
- **Keywords:** page cluster only.
- **Open Graph / Twitter:** per-page for provider, location, ZIP, and article
  pages; site-wide defaults in `app/layout.tsx`.
- **Robots:** `/search` and unmapped `/zip/*` are `noindex, follow`.

`metadataBase` is set from `NEXT_PUBLIC_SITE_URL`, so relative canonical and OG
URLs resolve correctly in production.

---

## 5. Structured data map

All JSON-LD is emitted through `lib/seo/schema.ts` as a single `@graph` per
page, with `@id` cross-references. Rendered by `components/structured-data.tsx`
as a native `<script type="application/ld+json">` with `<` escaped.

| Scope | Types | Source |
| --- | --- | --- |
| Global (layout) | `Organization`, `WebSite` (+ `SearchAction`) | `organizationSchema`, `websiteSchema` |
| Home | `WebPage`, `FAQPage`, `ItemList`, `HowTo` | `app/page.tsx` |
| Category | `CollectionPage`, `BreadcrumbList`, `Service` (+ `AggregateOffer`), `ItemList`, `FAQPage` | `components/category-page.tsx` |
| Provider index | `CollectionPage`, `BreadcrumbList`, `ItemList` | `app/providers/page.tsx` |
| Provider detail | `WebPage`, `BreadcrumbList`, `Organization` (+ `Offer`s), `FAQPage`, `ItemList` | `app/providers/[slug]/page.tsx` |
| Locations index | `CollectionPage`, `BreadcrumbList`, `ItemList` | `app/locations/page.tsx` |
| State | `CollectionPage`, `BreadcrumbList`, `AdministrativeArea`, `ItemList` ×2 | `app/locations/[state]/page.tsx` |
| ZIP | `WebPage`, `BreadcrumbList`, `Place`, `ItemList` | `app/zip/[code]/page.tsx` |
| Guide index | `CollectionPage`, `BreadcrumbList`, `ItemList`, `Blog` | `app/blog/page.tsx` |
| Guide | `WebPage`, `BreadcrumbList`, `BlogPosting` (speakable) | `app/blog/[slug]/page.tsx` |
| About | `AboutPage`, `BreadcrumbList` | `app/about/page.tsx` |
| Privacy | `PrivacyPolicy` | `app/privacy/page.tsx` |

Validation: run every page through the
[Schema Markup Validator](https://validator.schema.org/) and Google's
[Rich Results Test](https://search.google.com/test/rich-results). FAQ and
HowTo rich results are limited by Google to authoritative sites, but the markup
still helps AI and other engines.

---

## 6. GEO checklist (Generative Engine Optimization)

Generative engines summarize, quote, and cite. They reward clear, attributable,
structured facts.

- [x] **Answer-first copy.** Home has a "short answer" block (`#quick-answer`);
      categories have `#category-answer`; ZIP pages answer availability before
      detail.
- [x] **Entity clarity.** `Organization`, `WebSite`, `Place`,
      `AdministrativeArea`, provider `Organization`, and `Service` nodes with
      stable `@id`s and `sameAs`.
- [x] **Machine-readable facts.** `ItemList`, `AggregateOffer`, `Offer` prices in
      USD, `areaServed`, and `postalCode`.
- [x] **`llms.txt`.** `/llms.txt` summarizes coverage, data caveats, and key
      URLs for AI crawlers (dynamic counts from live data).
- [x] **AI crawler access.** `app/robots.ts` explicitly allows GPTBot,
      OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended,
      CCBot, Amazonbot, Meta-ExternalAgent, and others while blocking `/api/`,
      `/studio`, and `/search?`.
- [x] **Citable freshness.** Article and provider pages expose
      `dateModified`/last-verified context; guides show `datePublished`,
      `dateModified`, and word count.
- [x] **Attribution.** Author/publisher references resolve to
      `/about#methodology` and `#affiliate-disclosure`.
- [ ] **Ongoing:** publish original data points (price ranges by metro) that
      engines can quote, and keep "last verified" dates within 90 days.

---

## 7. AEO checklist (Answer Engine Optimization)

Answer engines (featured snippets, People Also Ask, voice, AI chat) reward
question-shaped headings and short, direct answers.

- [x] **FAQ blocks** on home, categories, and provider pages, mirrored in
      `FAQPage` JSON-LD.
- [x] **Question headings** ("Which internet providers serve my ZIP code?",
      "How much does home security monitoring cost?") in guide and category copy.
- [x] **40–60 word answers** directly under each question before nuance.
- [x] **Speakable** markup on home (`h1`, `#quick-answer`), category answer,
      provider summary, ZIP checklist, and article prose.
- [x] **HowTo** on the home page for the three-step comparison flow.
- [x] **Definitions and comparisons** (fiber vs. cable, streaming vs. cable,
      promo vs. regular price) written as self-contained passages.
- [ ] **Ongoing:** add a comparison table per category (fiber / cable / 5G /
      satellite) and a "cost by speed tier" table per guide.

---

## 8. Content plan

### Clusters and target pages

1. **Availability** — `/locations/[state]`, `/zip/[code]`.
   Expand mapped ZIP/city coverage first; each new mapped ZIP is a new
   indexable long-tail page.
2. **Category comparison** — the four category pages.
   Add a comparison table, a "how to choose" section, and 3–5 more FAQs each.
3. **Brand research** — `/providers/[slug]`.
   Add plan tables, coverage maps, and "who <brand> is best for" summaries.
4. **Problem guides** — `/blog`.
   Priorities:
   - Why is my internet bill higher than advertised?
   - How to lower your internet bill (scripts + retention tips)
   - Moving checklist: utilities in the right order
   - Fiber vs. cable vs. 5G vs. satellite: which is available where
   - How much internet speed do I need?
   - Home security monitoring: DIY vs. professional cost breakdown
5. **Local guides** — "Best internet in <metro>" for the top 10 metros by
   population in the dataset, linking to their ZIP pages.

### Cadence

- 2 guides per week until the identified question set is covered.
- Refresh provider pricing and "last verified" dates monthly.
- Re-audit titles/descriptions quarterly against Search Console queries.

---

## 9. Technical SEO checklist

- [x] `app/sitemap.ts` — all indexable routes, absolute image URLs, article
      `lastModified`, priorities, change frequency.
- [x] `app/robots.ts` — sitemap pointer, AI crawler policy, disallow `/api/`,
      `/studio`, `/search?`.
- [x] `/blog/rss.xml` — feed autodiscovery in `<head>`.
- [x] `/manifest.webmanifest`, `icon.svg`, `apple-icon`, `opengraph-image`,
      `twitter-image`.
- [x] Canonicals per page; root canonical removed.
- [x] `noindex, follow` on `/search` and unmapped ZIP pages.
- [x] `lang="en"`, skip link, single `<h1>` per page, semantic landmarks
      (`header`, `main`, `nav`, `footer`, `article`, `aside`).
- [x] Image `alt` from article/provider titles; `next/image` sizes set.
- [ ] **Verify in production:** `NEXT_PUBLIC_SITE_URL` set, HTTPS, canonical
      host redirects, 404 returns 404, and no `noindex` leaks onto indexable
      pages.
- [ ] **Search Console / Bing Webmaster:** submit sitemap, set
      `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and
      `NEXT_PUBLIC_BING_SITE_VERIFICATION`.

---

## 10. Responsive QA matrix

The layout targets these widths. Re-run this checklist after UI changes.

| Width | What to check |
| --- | --- |
| 320px | ZIP form button label collapses to "Search"; no horizontal scroll; hero `h1` wraps; cards full-width; breadcrumbs wrap |
| 375px | Same as 320; tap targets ≥ 44px; mobile nav scrolls inside `100dvh` |
| 768px | Two-column card grids; hero side panel stacks below; article TOC hidden (`lg`); tables scroll |
| 1024px | Desktop nav appears; hero becomes two-column; sticky sidebars engage |
| 1440px | Content capped at `max-w-7xl`; no stretched line lengths; images sharp |

Guardrails already in code:

- ZIP search button switches to "Search" under `sm` and the magnifier hides to
  protect the input width (`components/zip-search-form.tsx`).
- Breadcrumbs set `min-w-0` and truncate the current page.
- Decorative blobs sit inside `overflow-hidden` sections.
- Article tables and code blocks scroll horizontally inside `.article-prose`.
- Card grids step `1 → 2 → 3/4` columns and all use `min-w-0` on text wrappers.

---

## 11. Measurement and iteration

1. **Baseline (week 0):** export Search Console queries, impressions, and
   positions; record PageSpeed/Core Web Vitals for `/`, `/internet`, one ZIP,
   one provider, one guide.
2. **Monthly:** compare rank movement by cluster; flag pages with high
   impressions and low CTR for title rewrites; check AI-referral traffic.
3. **Quarterly:** content refresh sprint (pricing dates, new guides, new mapped
   ZIPs), schema validation pass, internal-link audit.
4. **Always:** when provider pricing changes, update the data source rather than
   hard-coding copy, so schema and body stay in sync.

---

## 12. Open items

- Add a comparison table component for category pages (fiber vs. cable vs. 5G
  vs. satellite) and reuse it in guides.
- Add `BreadcrumbList` + `Article` markup to any future editorial types.
- Replace placeholder testimonials with verifiable, permissioned reviews before
  pursuing `Review`/`AggregateRating` markup.
- Generate city-level landing pages only where real provider coverage exists.
- Add `hreflang` only if a non-English edition ships.
