import cron from 'node-cron'
import { db, prompts, subscriptions, users, eq } from '@citationkit/db'
import { scanQueue, emailQueue } from './queue'
import { sendWeeklyDigest } from './email-digest'

/**
 * Sunday midnight: scan all active prompts per engine per tier
 */
function scheduleSundayScan() {
  cron.schedule('0 0 * * 0', async () => {
    console.log('[cron] Sunday midnight scan started')

    try {
      const activePrompts = await db
        .select()
        .from(prompts)
        .where(eq(prompts.isActive, true))

      console.log(`[cron] Found ${activePrompts.length} active prompts to scan`)

      for (const prompt of activePrompts) {
        // Get user's tier for brand name (default brand = email domain)
        const [sub] = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, prompt.userId))
          .limit(1)

        const tier = sub?.tier ?? 'free'
        const engines: Array<'chatgpt' | 'perplexity'> = ['chatgpt', 'perplexity']

        for (const engine of engines) {
          await scanQueue.add('scan-prompt', {
            promptId: prompt.id,
            userId: prompt.userId,
            engine,
            brandName: prompt.label ?? 'Brand', // label as brand name hint
            knownCompetitors: [],
          })
        }

        console.log(`[cron] Enqueued scan jobs for prompt ${prompt.id} (tier: ${tier})`)
      }
    } catch (err) {
      console.error('[cron] Sunday scan error:', err)
    }
  })

  console.log('[cron] Sunday midnight scan scheduled')
}

/**
 * Monday 8am: send weekly email digests to all users
 */
function scheduleMondayDigest() {
  cron.schedule('0 8 * * 1', async () => {
    console.log('[cron] Monday 8am email digest started')

    try {
      const allUsers = await db.select({ id: users.id }).from(users)

      for (const user of allUsers) {
        await emailQueue.add('weekly-digest', { userId: user.id })
      }

      console.log(`[cron] Enqueued ${allUsers.length} email digest jobs`)
    } catch (err) {
      console.error('[cron] Monday digest error:', err)
    }
  })

  console.log('[cron] Monday 8am digest scheduled')
}

export function startCrons() {
  scheduleSundayScan()
  scheduleMondayDigest()
  console.log('[cron] All cron jobs scheduled')
}
