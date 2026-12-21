/**
 * Streams incompressible bytes for the download phase.
 *
 * Bytes are generated in the `pull` callback, so memory stays flat no matter
 * how large the requested payload is. Each chunk is freshly allocated because
 * ReadableStream can pull the next chunk before the previous one is consumed.
 */
const CHUNK_BYTES = 64 * 1024 // crypto.getRandomValues limit per call
const MAX_BYTES = 64 * 1024 * 1024

export async function GET(request: Request) {
  const url = new URL(request.url)
  const requested = Number(url.searchParams.get('bytes'))
  const total = Number.isFinite(requested)
    ? Math.min(MAX_BYTES, Math.max(CHUNK_BYTES, Math.floor(requested)))
    : MAX_BYTES

  let sent = 0

  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (sent >= total) {
        controller.close()
        return
      }

      const size = Math.min(CHUNK_BYTES, total - sent)
      const chunk = new Uint8Array(size)
      crypto.getRandomValues(chunk)
      controller.enqueue(chunk)
      sent += size
    },
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(total),
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Content-Encoding': 'identity',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
