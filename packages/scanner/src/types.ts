export type ScanEngine = 'chatgpt' | 'perplexity'

export interface ScanResult {
  engine: ScanEngine
  prompt: string
  responseText: string
  brandMentioned: boolean
  brandPosition: number | null
  competitorsFound: string[]
  scannedAt: Date
}

export interface BrandMentionResult {
  mentioned: boolean
  position: number | null
  snippet: string | null
}

export interface ScanOptions {
  prompt: string
  engine: ScanEngine
  brandName: string
  apiKey: string
  knownCompetitors?: string[]
}
