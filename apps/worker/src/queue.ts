import IORedis from 'ioredis'
import { Queue } from 'bullmq'

const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? 'redis://localhost:6379'

export const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
})

export const scanQueue = new Queue('scan', { connection })
export const emailQueue = new Queue('email', { connection })

export type ScanJobData = {
  promptId: string
  userId: string
  engine: 'chatgpt' | 'perplexity'
  brandName: string
  knownCompetitors?: string[]
}

export type EmailJobData = {
  userId: string
}
