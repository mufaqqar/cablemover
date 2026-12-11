import { getProviderBySlug } from '@/lib/data/providers'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  const provider = await getProviderBySlug(slug)

  if (!provider) {
    return Response.json({ error: 'Provider not found' }, { status: 404 })
  }

  return Response.json(provider)
}
