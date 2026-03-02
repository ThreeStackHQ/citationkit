import { NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { db } from '@/lib/db'
import { subscriptions } from '@citationkit/db'
import { eq } from 'drizzle-orm'
import type Stripe from 'stripe'

export async function POST(req: Request) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  const stripe = getStripe()
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        const tier = session.metadata?.tier as string | undefined

        if (!userId || !tier) break

        await db
          .insert(subscriptions)
          .values({
            userId,
            tier,
            status: 'active',
            stripeCustomerId: session.customer as string | null,
            stripeSubscriptionId: session.subscription as string | null,
          })
          .onConflictDoUpdate({
            target: subscriptions.userId,
            set: {
              tier,
              status: 'active',
              stripeCustomerId: session.customer as string | null,
              stripeSubscriptionId: session.subscription as string | null,
              updatedAt: new Date(),
            },
          })
        break
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const customerId = sub.customer as string

        const status = event.type === 'customer.subscription.deleted' ? 'canceled' : sub.status
        const currentPeriodEnd = new Date((sub as unknown as { current_period_end: number }).current_period_end * 1000)

        await db
          .update(subscriptions)
          .set({
            status,
            currentPeriodEnd,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeCustomerId, customerId))

        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        await db
          .update(subscriptions)
          .set({ status: 'past_due', updatedAt: new Date() })
          .where(eq(subscriptions.stripeCustomerId, customerId))

        break
      }

      default:
        break
    }
  } catch (err) {
    console.error(`Error processing webhook ${event.type}:`, err)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
