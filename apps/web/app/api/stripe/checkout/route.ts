import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getStripe } from '@/lib/stripe'
import { z } from 'zod'

const checkoutSchema = z.object({
  tier: z.enum(['indie', 'pro']),
})

const PRICE_MAP: Record<'indie' | 'pro', string> = {
  indie: process.env.STRIPE_PRICE_INDIE ?? '',
  pro: process.env.STRIPE_PRICE_PRO ?? '',
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await req.json()) as unknown
  const parsed = checkoutSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
  }

  const { tier } = parsed.data
  const priceId = PRICE_MAP[tier]

  if (!priceId) {
    return NextResponse.json({ error: 'Price not configured' }, { status: 500 })
  }

  const stripe = getStripe()
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?upgraded=1`,
    cancel_url: `${appUrl}/billing`,
    metadata: {
      userId: session.user.id,
      tier,
    },
    customer_email: session.user.email ?? undefined,
  })

  return NextResponse.json({ url: checkoutSession.url })
}
