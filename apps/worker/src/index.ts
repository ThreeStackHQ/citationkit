import { createScanWorker } from './scanner-worker'
import { startCrons } from './cron'
import { emailQueue, connection } from './queue'
import { Worker } from 'bullmq'
import { sendWeeklyDigest } from './email-digest'
import type { EmailJobData } from './queue'

async function main() {
  console.log('[worker] CitationKit worker starting...')

  // Start scan worker
  const scanWorker = createScanWorker()
  console.log('[worker] Scan worker started')

  // Start email worker
  const emailWorker = new Worker<EmailJobData>(
    'email',
    async (job) => {
      const { userId } = job.data
      console.log(`[email-worker] Processing digest for user ${userId}`)
      await sendWeeklyDigest(userId)
    },
    {
      connection,
      concurrency: 5,
    }
  )

  emailWorker.on('failed', (job, err) => {
    console.error(`[email-worker] Job ${job?.id} failed:`, err)
  })

  console.log('[worker] Email worker started')

  // Start cron jobs
  startCrons()

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`[worker] Received ${signal}, shutting down gracefully...`)
    await scanWorker.close()
    await emailWorker.close()
    await emailQueue.close()
    await connection.quit()
    console.log('[worker] Shutdown complete')
    process.exit(0)
  }

  process.on('SIGTERM', () => void shutdown('SIGTERM'))
  process.on('SIGINT', () => void shutdown('SIGINT'))

  console.log('[worker] All systems running')
}

main().catch((err) => {
  console.error('[worker] Fatal error:', err)
  process.exit(1)
})
