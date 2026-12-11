import 'server-only'

import { createClient, type SanityClient } from 'next-sanity'
import { apiVersion, dataset, isSanityConfigured, projectId } from './env'

const readToken = process.env.SANITY_API_TOKEN

/**
 * The shared read client. When no project id is configured the app falls back
 * to the JSON arrays in /data, so the codebase still runs before a Sanity
 * project has been connected.
 *
 * The read token keeps private datasets working on the server. Every consumer
 * of this module is server-only, so the token is never shipped to the browser.
 */
export const client: SanityClient | null = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      ...(readToken ? { token: readToken } : {}),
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
