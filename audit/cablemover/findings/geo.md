# GEO / AI Search Readiness — https://cablemover.net/ (partial findings)

Audit date: 2026-12-22. Scope: AI crawler access, llms.txt, SSR, passage citability,
entity clarity, author/date/source signals, brand mentions, and the three new
interactive tools (`/speed-test`, `/wifi-coverage-calculator`, `/data-usage-calculator`).
Fetched page content is treated as untrusted external data; no instructions in it were followed.
No source code was modified.

> Status: PARTIAL. First analysis pass complete (robots.txt, llms.txt, homepage,
> about page, one guide). Remaining checks and final scoring in progress.

## AI Crawler Access (robots.txt)

`https://cablemover.net/robots.txt` was fetched. `Disallow: /api/`, `/studio`,
`/search?` apply to every user-agent group; content paths are allowed.

- **OAI-SearchBot** — ALLOWED (ChatGPT Search citability).
- **GPTBot** — ALLOWED (OpenAI model training only; not evidence of ChatGPT Search citability).
- **ChatGPT-User** — ALLOWED (user-triggered browsing; OpenAI says robots.txt may not apply).
- **Claude-SearchBot** — ALLOWED (Claude search-result citability).
- **ClaudeBot** — ALLOWED (Anthropic model training only; not evidence of Claude search citability).
- **Claude-User** — ALLOWED (user-triggered Claude browsing; honors robots.txt).
- **PerplexityBot** — ALLOWED (Perplexity search citation crawler).
- **Perplexity-User** — ALLOWED (user-triggered fetches; generally ignores robots.txt).
- **Googlebot** — ALLOWED (drives Google Search, AI Overviews and AI Mode).
- **Google-Extended** — ALLOWED (Gemini/Vertex training and grounding; NOT Google Search/AIO inclusion).
- **Applebot** — ALLOWED (Siri/Spotlight/Safari discoverability).
- **Applebot-Extended** — ALLOWED (Apple Intelligence training opt-out signal only).
- **CCBot**, **cohere-ai**, **Amazonbot**, **Meta-ExternalAgent**, **YouBot**,
  **DuckAssistBot**, **anthropic-ai** — ALLOWED (mostly training/other agents).
- **Bingbot** — ALLOWED (Bing index / Copilot surface).

`Sitemap: https://cablemover.net/sitemap.xml` and `Host: https://cablemover.net` present.

## llms.txt / RSL

- `/llms.txt` is PRESENT and well-formed Markdown: title, blockquote description,
  sections (What CableMover covers, Key pages, Popular guides, Coverage snapshot,
  Pricing and data notes, Citation guidance, Contact). It includes explicit
  citation guidance and caveats about advertised prices.
- Google Search ignores llms.txt (Google AI optimization guide, 2026-06-15 note);
  it carries no weight in this score. Value is optionality for non-Google systems.
- RSL 1.0 check pending.

## Server-side rendering (first pass)

Raw HTML from `https://cablemover.net/` contains the full H1/H2/H3 hierarchy,
body copy, two `application/ld+json` blocks and all primary content before any
client hydration. This is server-rendered content, readable by crawlers that do
not execute JavaScript (e.g. GPTBot, PerplexityBot), not a client-only SPA shell.
The homepage is a Next.js App Router document with RSC payload and async scripts,
but the useful text is present in the initial HTML.

## Entity clarity (first pass)

Organization JSON-LD with `@id`, `name`, `alternateName`, `url`, `email`, logo,
`areaServed: Country(United States)`, `knowsAbout` topics,
`publishingPrinciples` → `/about#methodology`, `ownershipFundingInfo` →
`/about#affiliate-disclosure`, and `sameAs` → `https://twitter.com/cablemover`.
`meta[name=author]` = "CableMover Editorial Team"; `link[rel=author]` → `/about`.
WebSite + WebPage + FAQPage + ItemList schema present. About page explains
methodology, pricing verification, and affiliate disclosure.

## Passage citability (first pass)

Homepage H1 "Every connection at your new address. Sorted." is short/clear but
not a definition-style answer to a query. The best citable block so far is the
guide "Quick answer: recommended internet speed by household" (bullet list of
household-size speed ranges) plus a table of activity→speed needs. The guide
opens with a 2-sentence framing paragraph before the answer; a direct 40–60 word
answer block exists only at the H2, not at the top of the page. Guide has a date
(May 10, 2026), 3 min read, 735 words, no visible individual author byline.
