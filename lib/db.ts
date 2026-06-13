import 'server-only'
import { Pool } from 'pg'
import { env } from '@/lib/env'

// ─── Connection Pool (singleton) ───
let pool: Pool | null = null

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
    })
    pool.on('error', (err) => {
      console.error('[DB] Unexpected pool error:', err)
    })
  }
  return pool
}

// ─── Initialize Schema ───
export async function initSchema(): Promise<void> {
  const db = getPool()
  await db.query(`
    CREATE TABLE IF NOT EXISTS portfolio_entries (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_uid    TEXT NOT NULL,
      ticker      TEXT NOT NULL,
      display_name TEXT NOT NULL DEFAULT '',
      shares      NUMERIC(18, 6) NOT NULL,
      avg_buy_price NUMERIC(18, 2) NOT NULL,
      purchase_date DATE NOT NULL,
      created_at  TIMESTAMPTZ DEFAULT NOW(),
      updated_at  TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_portfolio_user ON portfolio_entries(user_uid);

    CREATE TABLE IF NOT EXISTS watchlist (
      id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_uid TEXT NOT NULL,
      ticker   TEXT NOT NULL,
      added_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_uid, ticker)
    );

    CREATE TABLE IF NOT EXISTS notes (
      id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_uid   TEXT NOT NULL,
      ticker     TEXT,
      content    TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ml_forecasts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_uid TEXT NOT NULL,
      ticker TEXT NOT NULL,
      model_type TEXT NOT NULL,
      forecast_data JSONB NOT NULL,
      signal TEXT,
      confidence NUMERIC(5,4),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS structural_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      ticker TEXT NOT NULL,
      interval TEXT NOT NULL,
      events JSONB NOT NULL,
      computed_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(ticker, interval)
    );
  `)
}

// ─── Portfolio CRUD ───
export const portfolioDb = {
  async getAll(userUid: string) {
    const db = getPool()
    const { rows } = await db.query(
      'SELECT * FROM portfolio_entries WHERE user_uid = $1 ORDER BY created_at DESC',
      [userUid]
    )
    return rows
  },

  async insert(userUid: string, entry: {
    ticker: string
    displayName: string
    shares: number
    avgBuyPrice: number
    purchaseDate: string
  }) {
    const db = getPool()
    const { rows } = await db.query(
      `INSERT INTO portfolio_entries (user_uid, ticker, display_name, shares, avg_buy_price, purchase_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userUid, entry.ticker, entry.displayName, entry.shares, entry.avgBuyPrice, entry.purchaseDate]
    )
    return rows[0]
  },

  async delete(userUid: string, id: string) {
    const db = getPool()
    await db.query('DELETE FROM portfolio_entries WHERE id = $1 AND user_uid = $2', [id, userUid])
  },

  async update(userUid: string, id: string, fields: Partial<{ shares: number; avgBuyPrice: number }>) {
    const db = getPool()
    const sets: string[] = []
    const values: any[] = [id, userUid]
    if (fields.shares !== undefined) { values.push(fields.shares); sets.push(`shares = $${values.length}`) }
    if (fields.avgBuyPrice !== undefined) { values.push(fields.avgBuyPrice); sets.push(`avg_buy_price = $${values.length}`) }
    sets.push('updated_at = NOW()')
    await db.query(
      `UPDATE portfolio_entries SET ${sets.join(', ')} WHERE id = $1 AND user_uid = $2`,
      values
    )
  },
}
