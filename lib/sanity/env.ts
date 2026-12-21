// Sanity project configuration. These values are safe to expose to the browser.
const processEnv = typeof process !== 'undefined' ? (process.env as Record<string, string | undefined>) : {}
const viteEnv = typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined
export const projectId =
  processEnv.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  processEnv.SANITY_STUDIO_PROJECT_ID ||
  processEnv.VITE_SANITY_PROJECT_ID ||
  viteEnv?.VITE_SANITY_PROJECT_ID ||
  viteEnv?.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  ''
export const dataset =
  processEnv.NEXT_PUBLIC_SANITY_DATASET ||
  processEnv.SANITY_STUDIO_DATASET ||
  processEnv.VITE_SANITY_DATASET ||
  viteEnv?.VITE_SANITY_DATASET ||
  viteEnv?.NEXT_PUBLIC_SANITY_DATASET ||
  'production'
export const apiVersion =
  processEnv.NEXT_PUBLIC_SANITY_API_VERSION ||
  processEnv.SANITY_STUDIO_API_VERSION ||
  processEnv.VITE_SANITY_API_VERSION ||
  viteEnv?.VITE_SANITY_API_VERSION ||
  viteEnv?.NEXT_PUBLIC_SANITY_API_VERSION ||
  '2026-03-01'

export const isSanityConfigured = projectId.length > 0 && dataset.length > 0

export const studioBasePath = '/studio'
export const studioTitle = 'CableMover Studio'
