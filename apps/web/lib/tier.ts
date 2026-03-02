import { db } from '@/lib/db'
import { subscriptions } from '@citationkit/db'
import { eq } from 'drizzle-orm'

export type Tier = 'free' | 'indie' | 'pro'

export async function getTier(userId: string): Promise<Tier> {
  const [sub] = await db
    .select({ tier: subscriptions.tier })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1)

  const tier = sub?.tier ?? 'free'

  if (tier === 'indie' || tier === 'pro' || tier === 'free') {
    return tier
  }
  return 'free'
}

export function getPromptLimit(tier: Tier): number {
  switch (tier) {
    case 'free':
      return 2
    case 'indie':
      return 10
    case 'pro':
      return 50
    default:
      return 2
  }
}
