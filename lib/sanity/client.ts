import { createClient, type SanityClient } from 'next-sanity'
import { apiVersion, dataset, isSanityConfigured, projectId } from './env'

/**
 * The shared read client. When no project id is configured the app falls back
 * to the JSON arrays in /data, so the codebase still runs before a Sanity
 * project has been connected.
 */
export const client: SanityClient | null = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
    })
  : null

/**
 * Write client for scripts and server-side mutations. Requires SANITY_API_TOKEN.
 */
export function getWriteClient(): SanityClient {
  const token = process.env.SANITY_API_TOKEN
  if (!isSanityConfigured || !token) {
    throw new Error(
      'Sanity write access is not configured. Set NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, and SANITY_API_TOKEN.',
    )
  }

  return createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
  })
}
