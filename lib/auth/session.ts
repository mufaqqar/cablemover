import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const COOKIE = 'cm_admin_session'
const secret = new TextEncoder().encode(process.env.ADMIN_JWT_SECRET || 'dev-secret-change-me-please-32-chars')

export type AdminSession = { sub: string; email: string; role: 'ADMIN' | 'EDITOR'; name?: string }

export async function createSession(payload: AdminSession) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
  const jar = await cookies()
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export async function getSession(): Promise<AdminSession | null> {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as AdminSession
  } catch {
    return null
  }
}

export async function clearSession() {
  const jar = await cookies()
  jar.delete(COOKIE)
}

export function isAdmin(session: AdminSession | null): session is AdminSession {
  return !!session && (session.role === 'ADMIN' || session.role === 'EDITOR')
}
