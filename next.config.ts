import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

type MigratedArticle = {
  slug: string;
};

/**
 * Slugs that already belong to a page on the new site. The article that used
 * `/home-security/` now lives at `/blog/home-security`, so the root URL must
 * keep serving the home security comparison page.
 */
const reservedRootSlugs = new Set([
  "about",
  "api",
  "data-usage-calculator",
  "blog",
  "favicon.ico",
  "home-phone",
  "home-security",
  "internet",
  "locations",
  "privacy",
  "providers",
  "robots.txt",
  "search",
  "speed-test",
  "sitemap.xml",
  "studio",
  "tv",
  "wifi-coverage-calculator",
  "zip",
]);

function getArticleRedirects() {
  try {
    const file = path.join(process.cwd(), "data", "articles.json");
    const articles = JSON.parse(
      fs.readFileSync(file, "utf8"),
    ) as MigratedArticle[];

    return articles
      .filter(
        (article) =>
          Boolean(article.slug) && !reservedRootSlugs.has(article.slug),
      )
      .map((article) => ({
        source: `/${article.slug}`,
        destination: `/blog/${article.slug}`,
        permanent: true,
      }));
  } catch {
    return [];
  }
}

const wpGraphqlUrl =
  process.env.WORDPRESS_API ||
  process.env.WORLDPRESS_API ||
  process.env.NEXT_PUBLIC_WORDPRESS_API ||
  "";
let wpHostname: string | undefined;
try {
  wpHostname = new URL(wpGraphqlUrl).hostname;
} catch {
  wpHostname = undefined;
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      ...(wpHostname
        ? [{ protocol: "https" as const, hostname: wpHostname }]
        : []),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.cablemover.net' }],
        destination: 'https://cablemover.net/:path*',
        permanent: true,
      },
      ...getArticleRedirects(),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/sitemap.xml',
          destination: '/api/sitemap-index',
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
