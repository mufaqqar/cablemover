import { getStates } from '@/lib/data/locations'

export async function GET() {
  const states = await getStates()
  return Response.json({ count: states.length, states })
}
