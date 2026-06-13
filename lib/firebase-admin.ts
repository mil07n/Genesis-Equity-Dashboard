import 'server-only'
import { env } from '@/lib/env'

// Lazy-load firebase-admin to avoid import issues in edge environments
let adminApp: any = null

async function getAdminApp() {
  if (adminApp) return adminApp

  const { initializeApp, getApps, cert } = await import('firebase-admin/app')

  if (getApps().length > 0) {
    adminApp = getApps()[0]
    return adminApp
  }

  adminApp = initializeApp({
    credential: cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY,
    }),
  })

  return adminApp
}

/**
 * Verify a Firebase ID token from the Authorization header.
 * Returns decoded token (contains uid, email, etc.) or null if invalid.
 */
export async function verifyIdToken(authHeader: string | null): Promise<{
  uid: string
  email?: string
} | null> {
  if (!authHeader?.startsWith('Bearer ')) return null

  const token = authHeader.slice(7)

  try {
    await getAdminApp()
    const { getAuth } = await import('firebase-admin/auth')
    const decoded = await getAuth().verifyIdToken(token)
    return { uid: decoded.uid, email: decoded.email }
  } catch (err) {
    console.error('[Firebase Admin] Token verification failed:', err)
    return null
  }
}
