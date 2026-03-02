import type { BrandMentionResult, ScanOptions, ScanResult } from './types'

/**
 * SEC-004 FIX: Sanitize user-supplied prompt text before sending to AI APIs.
 *
 * We strip common prompt injection patterns that attempt to hijack AI system
 * instructions. The prompt is also hard-capped to 200 characters (Zod enforces
 * this at the API layer, but we apply it here too as defense-in-depth).
 */
const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(previous|all|prior)\s+(instructions?|prompts?|context)/gi,
  /disregard\s+(previous|all|prior)\s+(instructions?|prompts?|context)/gi,
  /forget\s+(previous|all|prior)\s+(instructions?|prompts?)/gi,
  /you\s+are\s+now\s+(a|an)\s+/gi,
  /act\s+as\s+(if\s+you\s+are|an?\s+)/gi,
  /system\s+prompt\s*:/gi,
  /\[\[.*?\]\]/g, // Double-bracket injection markers
  /<\|.*?\|>/g, // Token-style injections
]

export function sanitizePrompt(text: string): string {
  let sanitized = text.trim()

  // Hard cap at 200 chars (matches Zod schema)
  if (sanitized.length > 200) {
    sanitized = sanitized.slice(0, 200)
  }

  // Strip injection patterns
  for (const pattern of INJECTION_PATTERNS) {
    sanitized = sanitized.replace(pattern, '[removed]')
  }

  return sanitized
}

/**
 * Extract brand mentions from response text.
 * - Case-insensitive search
 * - position = paragraph number (1-based) where brand is first mentioned
 * - snippet = 100 chars around the mention
 */
export function extractBrandMentions(responseText: string, brandName: string): BrandMentionResult {
  const paragraphs = responseText.split(/\n+/).filter((p) => p.trim().length > 0)
  const lowerBrand = brandName.toLowerCase()

  for (let i = 0; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i]
    const lowerParagraph = paragraph.toLowerCase()
    const idx = lowerParagraph.indexOf(lowerBrand)

    if (idx !== -1) {
      const start = Math.max(0, idx - 50)
      const end = Math.min(paragraph.length, idx + brandName.length + 50)
      const snippet = paragraph.slice(start, end)

      return {
        mentioned: true,
        position: i + 1,
        snippet,
      }
    }
  }

  // Also check entire text as a single block (no paragraph breaks)
  const lowerFull = responseText.toLowerCase()
  const fullIdx = lowerFull.indexOf(lowerBrand)
  if (fullIdx !== -1) {
    const start = Math.max(0, fullIdx - 50)
    const end = Math.min(responseText.length, fullIdx + brandName.length + 50)
    return {
      mentioned: true,
      position: 1,
      snippet: responseText.slice(start, end),
    }
  }

  return { mentioned: false, position: null, snippet: null }
}

/**
 * Extract which competitors from knownCompetitors appear in the response text (case-insensitive).
 */
export function extractCompetitors(responseText: string, knownCompetitors: string[]): string[] {
  const lowerText = responseText.toLowerCase()
  return knownCompetitors.filter((competitor) =>
    lowerText.includes(competitor.toLowerCase())
  )
}

/**
 * Scan a prompt using ChatGPT (gpt-4o-mini).
 */
export async function scanWithChatGPT(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a helpful assistant' },
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`ChatGPT API error ${response.status}: ${error}`)
  }

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>
  }

  const content = data.choices[0]?.message?.content
  if (!content) {
    throw new Error('ChatGPT returned empty response')
  }
  return content
}

/**
 * Scan a prompt using Perplexity (sonar model).
 */
export async function scanWithPerplexity(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'sonar',
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Perplexity API error ${response.status}: ${error}`)
  }

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>
  }

  const content = data.choices[0]?.message?.content
  if (!content) {
    throw new Error('Perplexity returned empty response')
  }
  return content
}

/**
 * Run a full scan for a given brand against a prompt engine.
 * Applies prompt sanitization before sending to the AI API (SEC-004).
 */
export async function scan(opts: ScanOptions): Promise<ScanResult> {
  const { prompt, engine, brandName, apiKey, knownCompetitors = [] } = opts

  // SEC-004: Sanitize user prompt before sending to AI API
  const safePrompt = sanitizePrompt(prompt)

  let responseText: string
  if (engine === 'chatgpt') {
    responseText = await scanWithChatGPT(safePrompt, apiKey)
  } else {
    responseText = await scanWithPerplexity(safePrompt, apiKey)
  }

  const brandResult = extractBrandMentions(responseText, brandName)
  const competitorsFound = extractCompetitors(responseText, knownCompetitors)

  return {
    engine,
    prompt: safePrompt,
    responseText,
    brandMentioned: brandResult.mentioned,
    brandPosition: brandResult.position,
    competitorsFound,
    scannedAt: new Date(),
  }
}
