import type { NextRequest } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { env } from '@/lib/env'

export const dynamic = 'force-dynamic'

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { newsItems, portfolio } = body as {
      newsItems?: Array<{ title: string; description: string; source: string; pubDate: string }>
      portfolio?: Array<{ ticker: string; shares: number; avgBuyPrice: number; currentPrice?: number }>
    }

    if (!newsItems?.length) {
      return Response.json({ error: 'No news items provided' }, { status: 400 })
    }

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: 'application/json' }
    })

    const newsText = newsItems
      .slice(0, 10)
      .map((n, i) => `${i + 1}. [${n.source}] ${n.title} — ${n.description}`)
      .join('\n')

    const portfolioText = portfolio?.length
      ? `\nActive portfolio holdings: ${portfolio.map((p) => `${p.ticker} (${p.shares} shares @ ₹${p.avgBuyPrice}`).join(', ')}`
      : ''

    const prompt = `You are an institutional equity analyst for Indian markets. Analyze the following live market news and generate a structured intelligence brief.

NEWS FEED:
${newsText}
${portfolioText}

Generate a JSON response with this exact structure:
{
  "headline": "One-line market summary (max 15 words)",
  "sentiment": "bullish" | "bearish" | "neutral",
  "sentimentScore": number between -1 and 1,
  "keyThemes": ["theme1", "theme2", "theme3"],
  "marketOutlook": "2-3 sentences on overall market direction",
  "sectorMoves": [
    { "sector": "sector name", "direction": "up|down|neutral", "reason": "brief reason" }
  ],
  "riskFactors": ["risk1", "risk2"],
  "actionableInsight": "One concrete, specific insight for a trader (max 25 words)"
}

Respond with ONLY the JSON object, no markdown, no explanation.`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()

    // Strip markdown code fences if present
    const clean = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim()
    const parsed = JSON.parse(clean)

    return Response.json({ brief: parsed, generatedAt: new Date().toISOString() })
  } catch (err: any) {
    console.error('[/api/gemini] Error:', err)
    
    let errorMessage = 'AI brief generation failed'
    let status = 500
    
    // Check for quota/rate limit errors
    if (err.message && (err.message.includes('429') || err.message.toLowerCase().includes('quota'))) {
      errorMessage = 'Daily AI quota exceeded. Please wait a bit or try again tomorrow.'
      status = 429
      // Omit raw detail so frontend doesn't render it
      return Response.json({ error: errorMessage }, { status })
    }
    
    return Response.json({ error: errorMessage, detail: err.message }, { status })
  }
}
