import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { prompts, scanResults } from '@citationkit/db'
import { eq, and } from 'drizzle-orm'
import { scan } from '@citationkit/scanner'
import { z } from 'zod'

// In-memory rate limit: 10 scans per user per day
const scanRateLimit = new Map<string, number[]>()

function checkRateLimit(userId: string): boolean {
  const now = Date.now()
  const oneDayAgo = now - 24 * 60 * 60 * 1000
  const timestamps = scanRateLimit.get(userId) ?? []
  const recent = timestamps.filter((t) => t > oneDayAgo)
  scanRateLimit.set(userId, recent)
  if (recent.length >= 10) return false
  recent.push(now)
  scanRateLimit.set(userId, recent)
  return true
}

const scanSchema = z.object({
  engine: z.enum(['chatgpt', 'perplexity']),
  brandName: z.string().min(1),
  knownCompetitors: z.array(z.string()).optional(),
})

type Params = { params: Promise<{ id: string }> }

export async function POST(req: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const { id } = await params

  if (!checkRateLimit(userId)) {
    return NextResponse.json({ error: 'Rate limit exceeded: 10 scans per day' }, { status: 429 })
  }

  // Verify ownership
  const [prompt] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.id, id), eq(prompts.userId, userId)))
    .limit(1)

  if (!prompt) {
    return NextResponse.json({ error: 'Prompt not found' }, { status: 404 })
  }

  const body = (await req.json()) as unknown
  const parsed = scanSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { engine, brandName, knownCompetitors } = parsed.data

  const apiKey =
    engine === 'chatgpt'
      ? (process.env.OPENAI_API_KEY ?? '')
      : (process.env.PERPLEXITY_API_KEY ?? '')

  try {
    const result = await scan({
      prompt: prompt.text,
      engine,
      brandName,
      apiKey,
      knownCompetitors,
    })

    // Store result
    const [stored] = await db
      .insert(scanResults)
      .values({
        promptId: prompt.id,
        engine: result.engine,
        responseText: result.responseText,
        brandMentioned: result.brandMentioned,
        brandPosition: result.brandPosition,
        competitorsFound: result.competitorsFound,
      })
      .returning()

    // Update prompt.last_scanned_at
    await db
      .update(prompts)
      .set({ lastScannedAt: new Date() })
      .where(eq(prompts.id, prompt.id))

    return NextResponse.json({ result: stored })
  } catch (err) {
    console.error('Scan error:', err)
    return NextResponse.json({ error: 'Scan failed' }, { status: 500 })
  }
}
