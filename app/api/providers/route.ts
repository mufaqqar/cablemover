import { getProviders } from '@/lib/data/providers'

export async function GET() {
  const providers = await getProviders()
  return Response.json({ count: providers.length, providers })
}
