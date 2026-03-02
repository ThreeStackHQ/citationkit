import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { scanResults, prompts } from '@citationkit/db'
import { eq, desc, and } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

interface ScanResultRow {
  id: string
  promptId: string
  engine: string
  scannedAt: Date | null
  brandMentioned: boolean
  brandPosition: number | null
  competitorsFound: unknown
  createdAt: Date | null
}

interface PromptRow {
  id: string
  text: string
  label: string | null
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const engine = searchParams.get('engine') // 'chatgpt' | 'perplexity' | null

  // Get user's prompts first
  const userPrompts: PromptRow[] = await db
    .select({ id: prompts.id, text: prompts.text, label: prompts.label })
    .from(prompts)
    .where(eq(prompts.userId, session.user.id))

  if (userPrompts.length === 0) {
    return NextResponse.json({
      results: [],
      prompts: [],
      stats: { visibilityScore: 0, promptsTracked: 0, scansThisWeek: 0, avgPosition: 0 },
      weeklyTrend: [],
    })
  }

  // Fetch results for all user prompts, optionally filtered by engine
  const whereClause = engine
    ? and(eq(prompts.userId, session.user.id), eq(scanResults.engine, engine))
    : eq(prompts.userId, session.user.id)

  const results: ScanResultRow[] = await db
    .select({
      id: scanResults.id,
      promptId: scanResults.promptId,
      engine: scanResults.engine,
      scannedAt: scanResults.scannedAt,
      brandMentioned: scanResults.brandMentioned,
      brandPosition: scanResults.brandPosition,
      competitorsFound: scanResults.competitorsFound,
      createdAt: scanResults.createdAt,
    })
    .from(scanResults)
    .innerJoin(prompts, eq(scanResults.promptId, prompts.id))
    .where(whereClause)
    .orderBy(desc(scanResults.scannedAt))
    .limit(200)

  // Compute weekly count
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const weeklyCount = results.filter(
    (r) => r.scannedAt && new Date(r.scannedAt) > oneWeekAgo
  ).length

  // Visibility score
  const totalScans = results.length
  const brandMentionedCount = results.filter((r) => r.brandMentioned).length
  const visibilityScore =
    totalScans > 0 ? Math.round((brandMentionedCount / totalScans) * 100) : 0

  // Avg position
  const positionResults = results.filter(
    (r) => r.brandPosition !== null && r.brandPosition !== undefined
  )
  const avgPosition =
    positionResults.length > 0
      ? Math.round(
          positionResults.reduce((sum: number, r: ScanResultRow) => sum + (r.brandPosition ?? 0), 0) /
            positionResults.length
        )
      : 0

  // 8-week trend data
  const weeklyTrend: { week: string; score: number }[] = []
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date(Date.now() - (i + 1) * 7 * 24 * 60 * 60 * 1000)
    const weekEnd = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000)
    const weekResults = results.filter((r: ScanResultRow) => {
      const d = r.scannedAt ? new Date(r.scannedAt) : null
      return d && d >= weekStart && d < weekEnd
    })
    const wTotal = weekResults.length
    const wMentioned = weekResults.filter((r: ScanResultRow) => r.brandMentioned).length
    weeklyTrend.push({
      week: `W${8 - i}`,
      score: wTotal > 0 ? Math.round((wMentioned / wTotal) * 100) : 0,
    })
  }

  // Enrich with prompt text
  const promptMap = Object.fromEntries(userPrompts.map((p: PromptRow) => [p.id, p]))
  const enrichedResults = results.map((r: ScanResultRow) => ({
    ...r,
    promptText: promptMap[r.promptId]?.text ?? 'Unknown prompt',
    promptLabel: promptMap[r.promptId]?.label ?? null,
  }))

  return NextResponse.json({
    results: enrichedResults,
    prompts: userPrompts,
    stats: {
      visibilityScore,
      promptsTracked: userPrompts.length,
      scansThisWeek: weeklyCount,
      avgPosition,
    },
    weeklyTrend,
  })
}
