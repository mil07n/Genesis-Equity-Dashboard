import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

interface NewsItem {
  title: string
  link: string
  pubDate: string
  description: string
  source: string
}

const RSS_FEEDS = [
  { url: 'https://www.moneycontrol.com/rss/latestnews.xml', source: 'Moneycontrol' },
  { url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms', source: 'Economic Times' },
]

/**
 * Robustly extracts text from an XML tag, handling:
 * - <![CDATA[ ... ]]> with optional surrounding whitespace/newlines
 * - Plain text content
 * - Nested tags (strips them)
 */
function extractTag(xml: string, tag: string): string {
  // Match CDATA variant (with optional whitespace around CDATA markers)
  const cdataRe = new RegExp(
    `<${tag}[^>]*>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*<\\/${tag}>`,
    'i'
  )
  const cdataMatch = xml.match(cdataRe)
  if (cdataMatch?.[1]) return cdataMatch[1].trim()

  // Match plain text variant
  const plainRe = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const plainMatch = xml.match(plainRe)
  if (plainMatch?.[1]) {
    return plainMatch[1]
      .replace(/<!\[CDATA\[/g, '')   // strip any stray CDATA markers
      .replace(/\]\]>/g, '')
      .replace(/<[^>]+>/g, '')        // strip any inner HTML tags
      .trim()
  }

  return ''
}

/** Extract <link> which is often self-closing or CDATA-free */
function extractLink(itemXml: string): string {
  // Try standard <link>URL</link>
  const m = itemXml.match(/<link>([^<]+)<\/link>/i)
  if (m?.[1]) return m[1].trim()
  // Try <link href="..." /> (Atom style)
  const attr = itemXml.match(/<link[^>]+href=["']([^"']+)["']/i)
  if (attr?.[1]) return attr[1].trim()
  // Fallback: guid
  return extractTag(itemXml, 'guid')
}

export async function GET(_request: NextRequest) {
  const allNews: NewsItem[] = []

  for (const feed of RSS_FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GenesisAnalytics/1.0)' },
        next: { revalidate: 300 },
      })
      if (!res.ok) continue

      const xml = await res.text()

      // Extract <item> blocks
      const itemBlocks = xml.match(/<item[\s\S]*?<\/item>/gi) || []

      for (const block of itemBlocks.slice(0, 8)) {
        const title = extractTag(block, 'title')
        if (!title) continue

        allNews.push({
          title,
          link: extractLink(block),
          pubDate: extractTag(block, 'pubDate'),
          description: extractTag(block, 'description')
            .replace(/<[^>]+>/g, '')
            .trim()
            .slice(0, 220),
          source: feed.source,
        })
      }
    } catch {
      continue
    }
  }

  const sorted = allNews
    .filter((n) => n.title && !n.title.includes('<![CDATA'))
    .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())
    .slice(0, 16)

  return Response.json({ items: sorted, fetchedAt: new Date().toISOString() })
}
