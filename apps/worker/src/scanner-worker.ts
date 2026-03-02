import { Worker } from 'bullmq'
import { connection, type ScanJobData } from './queue'
import { db, prompts, scanResults, eq } from '@citationkit/db'
import { scan } from '@citationkit/scanner'

export function createScanWorker() {
  const worker = new Worker<ScanJobData>(
    'scan',
    async (job) => {
      const { promptId, engine, brandName, knownCompetitors = [] } = job.data

      console.log(`[scan-worker] Processing job ${job.id}: promptId=${promptId}, engine=${engine}`)

      // Fetch the prompt text
      const [prompt] = await db
        .select()
        .from(prompts)
        .where(eq(prompts.id, promptId))
        .limit(1)

      if (!prompt) {
        throw new Error(`Prompt ${promptId} not found`)
      }

      const apiKey =
        engine === 'chatgpt'
          ? (process.env.OPENAI_API_KEY ?? '')
          : (process.env.PERPLEXITY_API_KEY ?? '')

      const result = await scan({
        prompt: prompt.text,
        engine,
        brandName,
        apiKey,
        knownCompetitors,
      })

      // Store scan result
      await db.insert(scanResults).values({
        promptId,
        engine: result.engine,
        responseText: result.responseText,
        brandMentioned: result.brandMentioned,
        brandPosition: result.brandPosition,
        competitorsFound: result.competitorsFound,
      })

      // Update prompt.last_scanned_at
      await db
        .update(prompts)
        .set({ lastScannedAt: new Date() })
        .where(eq(prompts.id, promptId))

      console.log(`[scan-worker] Job ${job.id} complete: brandMentioned=${result.brandMentioned}`)
    },
    {
      connection,
      concurrency: 10,
    }
  )

  worker.on('failed', (job, err) => {
    console.error(`[scan-worker] Job ${job?.id} failed:`, err)
  })

  return worker
}
