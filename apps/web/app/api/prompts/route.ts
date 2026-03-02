import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { prompts } from '@citationkit/db'
import { eq, desc } from 'drizzle-orm'
import { z } from 'zod'
import { getTier, getPromptLimit } from '@/lib/tier'

const createSchema = z.object({
  text: z.string().min(1).max(200),
  label: z.string().optional(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userPrompts = await db
    .select()
    .from(prompts)
    .where(eq(prompts.userId, session.user.id))
    .orderBy(desc(prompts.createdAt))

  return NextResponse.json({ prompts: userPrompts })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await req.json()) as unknown
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Tier limit check
  const tier = await getTier(session.user.id)
  const limit = getPromptLimit(tier)

  const existing = await db
    .select({ id: prompts.id })
    .from(prompts)
    .where(eq(prompts.userId, session.user.id))

  if (existing.length >= limit) {
    return NextResponse.json(
      { error: `Prompt limit reached for ${tier} tier (${limit} prompts max)` },
      { status: 403 }
    )
  }

  const [prompt] = await db
    .insert(prompts)
    .values({
      userId: session.user.id,
      text: parsed.data.text,
      label: parsed.data.label ?? null,
    })
    .returning()

  return NextResponse.json({ prompt }, { status: 201 })
}
