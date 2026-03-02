import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import { users } from '@citationkit/db'
import { eq } from 'drizzle-orm'

// SEC-003 FIX: Rate limiting on signup to prevent brute-force registration
// 10 signups per IP per hour (in-memory; upgrade to Redis for multi-instance prod)
const signupRateLimit = new Map<string, number[]>()

function checkSignupRateLimit(ip: string): boolean {
  const now = Date.now()
  const oneHourAgo = now - 60 * 60 * 1000
  const timestamps = signupRateLimit.get(ip) ?? []
  const recent = timestamps.filter((t) => t > oneHourAgo)
  if (recent.length >= 10) return false
  recent.push(now)
  signupRateLimit.set(ip, recent)
  return true
}

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
})

export async function POST(req: Request) {
  // Rate limit by IP
  const forwarded = req.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown'

  if (!checkSignupRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many signup attempts. Please try again later.' },
      { status: 429 }
    )
  }

  try {
    const body = (await req.json()) as unknown
    const parsed = signupSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { email, password, name } = parsed.data

    // Check existing user
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await db.insert(users).values({
      email,
      name: name ?? null,
      passwordHash,
    })

    return NextResponse.json({ success: true }, { status: 201 })
  } catch (err) {
    console.error('Signup error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
