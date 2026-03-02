import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { scanResults, prompts } from '@citationkit/db'
import { eq, desc } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

interface CompetitorEntry {
  name: string
  totalMentions: number
  thisWeekMentions: number
  lastWeekMentions: number
}

interface ScanResultRow {
  competitorsFound: unknown
  scannedAt: Date | null
  brandMentioned: boolean
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const results: ScanResultRow[] = await db
    .select({
      competitorsFound: scanResults.competitorsFound,
      scannedAt: scanResults.scannedAt,
      brandMentioned: scanResults.brandMentioned,
    })
    .from(scanResults)
    .innerJoin(prompts, eq(scanResults.promptId, prompts.id))
    .where(eq(prompts.userId, session.user.id))
    .orderBy(desc(scanResults.scannedAt))
    .limit(500)

  const now = Date.now()
  const oneWeekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
  const twoWeeksAgo = new Date(now - 14 * 24 * 60 * 60 * 1000)

  const competitorMap = new Map<string, CompetitorEntry>()

  for (const result of results) {
    const scannedAt = result.scannedAt ? new Date(result.scannedAt) : null
    const isThisWeek = scannedAt ? scannedAt > oneWeekAgo : false
    const isLastWeek = scannedAt ? scannedAt > twoWeeksAgo && scannedAt <= oneWeekAgo : false

    const competitors = result.competitorsFound
    if (!competitors || !Array.isArray(competitors)) continue

    for (const competitor of competitors as unknown[]) {
      const name = String(competitor).trim()
      if (!name) continue

      const existing = competitorMap.get(name) ?? {
        name,
        totalMentions: 0,
        thisWeekMentions: 0,
        lastWeekMentions: 0,
      }

      existing.totalMentions++
      if (isThisWeek) existing.thisWeekMentions++
      if (isLastWeek) existing.lastWeekMentions++

      competitorMap.set(name, existing)
    }
  }

  const competitors = Array.from(competitorMap.values())
    .sort((a, b) => b.totalMentions - a.totalMentions)
    .slice(0, 20)
    .map((c) => ({
      ...c,
      trend:
        c.thisWeekMentions > c.lastWeekMentions
          ? 'up'
          : c.thisWeekMentions < c.lastWeekMentions
            ? 'down'
            : 'flat',
    }))

  const totalScans = results.length
  const brandMentioned = results.filter((r: ScanResultRow) => r.brandMentioned).length
  const brandThisWeek = results.filter((r: ScanResultRow) => {
    const d = r.scannedAt ? new Date(r.scannedAt) : null
    return d && d > oneWeekAgo && r.brandMentioned
  }).length
  const brandLastWeek = results.filter((r: ScanResultRow) => {
    const d = r.scannedAt ? new Date(r.scannedAt) : null
    return d && d > twoWeeksAgo && d <= oneWeekAgo && r.brandMentioned
  }).length

  return NextResponse.json({
    competitors,
    brandStats: {
      totalMentions: brandMentioned,
      thisWeekMentions: brandThisWeek,
      lastWeekMentions: brandLastWeek,
      totalScans,
    },
  })
}
