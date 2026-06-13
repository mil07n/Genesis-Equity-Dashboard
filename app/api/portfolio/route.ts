import type { NextRequest } from 'next/server'
import { verifyIdToken } from '@/lib/firebase-admin'
import { portfolioDb, initSchema } from '@/lib/db'

export const dynamic = 'force-dynamic'

let schemaInitialized = false

async function ensureSchema() {
  if (!schemaInitialized) {
    await initSchema()
    schemaInitialized = true
  }
}

// GET /api/portfolio — list all entries for authenticated user
export async function GET(request: NextRequest) {
  try {
    await ensureSchema()
    const user = await verifyIdToken(request.headers.get('Authorization'))
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const entries = await portfolioDb.getAll(user.uid)
    return Response.json({ entries })
  } catch (err: any) {
    console.error('[/api/portfolio GET]', err)
    return Response.json({ error: 'Failed to fetch portfolio' }, { status: 500 })
  }
}

// POST /api/portfolio — add new entry
export async function POST(request: NextRequest) {
  try {
    await ensureSchema()
    const user = await verifyIdToken(request.headers.get('Authorization'))
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { ticker, displayName, shares, avgBuyPrice, purchaseDate } = body

    if (!ticker || !shares || !avgBuyPrice || !purchaseDate) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const entry = await portfolioDb.insert(user.uid, {
      ticker: ticker.trim().toUpperCase(),
      displayName: displayName || ticker.trim().toUpperCase(),
      shares: Number(shares),
      avgBuyPrice: Number(avgBuyPrice),
      purchaseDate,
    })

    return Response.json({ entry }, { status: 201 })
  } catch (err: any) {
    console.error('[/api/portfolio POST]', err)
    return Response.json({ error: 'Failed to add entry' }, { status: 500 })
  }
}

// DELETE /api/portfolio?id=xxx — delete entry
export async function DELETE(request: NextRequest) {
  try {
    const user = await verifyIdToken(request.headers.get('Authorization'))
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return Response.json({ error: 'Missing id' }, { status: 400 })

    await portfolioDb.delete(user.uid, id)
    return Response.json({ success: true })
  } catch (err: any) {
    console.error('[/api/portfolio DELETE]', err)
    return Response.json({ error: 'Failed to delete entry' }, { status: 500 })
  }
}
