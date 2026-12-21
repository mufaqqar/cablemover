/**
 * Tiny, uncached endpoint used for idle latency and jitter samples.
 * The response is intentionally small; reading the URL keeps the handler
 * request-time when Cache Components is enabled.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const stamp = url.searchParams.get('t') ?? ''

  return Response.json(
    { ok: true, t: stamp },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  )
}
