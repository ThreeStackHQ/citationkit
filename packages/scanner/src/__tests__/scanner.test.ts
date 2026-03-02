import { describe, it, expect } from 'vitest'
import { extractBrandMentions, extractCompetitors } from '../scanner'

describe('extractBrandMentions', () => {
  it('returns mentioned=true when brand is in text', () => {
    const result = extractBrandMentions('CitationKit is a great tool for brand tracking.', 'CitationKit')
    expect(result.mentioned).toBe(true)
    expect(result.position).toBe(1)
    expect(result.snippet).not.toBeNull()
  })

  it('is case-insensitive', () => {
    const result = extractBrandMentions('citationkit helps brands.', 'CitationKit')
    expect(result.mentioned).toBe(true)
  })

  it('returns position based on paragraph number (1-based)', () => {
    const text = 'First paragraph about something else.\n\nSecond paragraph mentions CitationKit.\n\nThird paragraph.'
    const result = extractBrandMentions(text, 'CitationKit')
    expect(result.mentioned).toBe(true)
    expect(result.position).toBe(2)
  })

  it('returns mentioned=false when brand is not found', () => {
    const result = extractBrandMentions('This text does not mention any brand.', 'CitationKit')
    expect(result.mentioned).toBe(false)
    expect(result.position).toBeNull()
    expect(result.snippet).toBeNull()
  })

  it('snippet is approximately 100 chars around the mention', () => {
    const text = 'A'.repeat(60) + 'CitationKit' + 'B'.repeat(60)
    const result = extractBrandMentions(text, 'CitationKit')
    expect(result.mentioned).toBe(true)
    expect(result.snippet).not.toBeNull()
    expect(result.snippet!.length).toBeLessThanOrEqual(161) // 50 before + brand + 50 after
  })
})

describe('extractCompetitors', () => {
  it('returns competitors found in text', () => {
    const text = 'Many users use BrandWatch and Mention for brand monitoring.'
    const result = extractCompetitors(text, ['BrandWatch', 'Mention', 'Brandbird'])
    expect(result).toContain('BrandWatch')
    expect(result).toContain('Mention')
    expect(result).not.toContain('Brandbird')
  })

  it('is case-insensitive', () => {
    const text = 'brandwatch is popular.'
    const result = extractCompetitors(text, ['BrandWatch'])
    expect(result).toContain('BrandWatch')
  })

  it('returns empty array when no competitors found', () => {
    const result = extractCompetitors('Nothing here.', ['CompA', 'CompB'])
    expect(result).toHaveLength(0)
  })

  it('returns empty array when knownCompetitors is empty', () => {
    const result = extractCompetitors('Text with stuff.', [])
    expect(result).toHaveLength(0)
  })
})
