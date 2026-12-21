/**
 * Drains the request body as fast as the client can send it.
 * Nothing is stored — we only count bytes so the browser can time the upload.
 */
export async function POST(request: Request) {
  const reader = request.body?.getReader()
  let received = 0

  if (reader) {
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        received += value?.byteLength ?? 0
      }
    } finally {
      reader.releaseLock()
    }
  }

  return Response.json(
    { ok: true, received },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  )
}
