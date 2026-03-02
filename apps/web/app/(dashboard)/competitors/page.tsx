'use client'

import { useEffect, useState, useCallback } from 'react'
import { Users, TrendingUp, TrendingDown, Minus, Download, Loader2, AlertCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface Competitor {
  name: string
  totalMentions: number
  thisWeekMentions: number
  lastWeekMentions: number
  trend: 'up' | 'down' | 'flat'
}

interface BrandStats {
  totalMentions: number
  thisWeekMentions: number
  lastWeekMentions: number
  totalScans: number
}

interface ApiResponse {
  competitors: Competitor[]
  brandStats: BrandStats
}

function TrendIcon({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  if (trend === 'up')
    return <TrendingUp className="w-4 h-4 text-red-400" />
  if (trend === 'down')
    return <TrendingDown className="w-4 h-4 text-emerald-400" />
  return <Minus className="w-4 h-4 text-[#8b949e]" />
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-[#30363d] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs text-[#8b949e] w-6 text-right">{pct}%</span>
    </div>
  )
}

export default function CompetitorsPage() {
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/competitors')
      if (!res.ok) throw new Error('Failed to load competitor data')
      const json = (await res.json()) as ApiResponse
      setData(json)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  function exportCSV() {
    if (!data) return
    const rows = [
      ['Competitor', 'Total Mentions', 'This Week', 'Last Week', 'Trend'],
      ...(data.competitors.map((c) => [
        c.name,
        c.totalMentions,
        c.thisWeekMentions,
        c.lastWeekMentions,
        c.trend,
      ])),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'citationkit-competitors.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const top4 = data?.competitors.slice(0, 4) ?? []
  const brandStats = data?.brandStats ?? {
    totalMentions: 0,
    thisWeekMentions: 0,
    lastWeekMentions: 0,
    totalScans: 0,
  }

  // Max total mentions across brand + top 3 competitors for chart scale
  const top3Competitors = top4.slice(0, 3)
  const allMentions = [
    brandStats.totalMentions,
    ...top3Competitors.map((c) => c.totalMentions),
  ]
  const maxMentions = Math.max(...allMentions, 1)

  const barColors = ['#0ea5e9', '#a78bfa', '#f59e0b', '#34d399']

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#e6edf3]">Competitors</h1>
          <p className="text-[#8b949e] text-sm mt-1">
            Auto-extracted from AI scan results
          </p>
        </div>
        <button
          onClick={exportCSV}
          disabled={!data || data.competitors.length === 0}
          className="flex items-center gap-1.5 px-4 py-2 border border-[#30363d] hover:border-[#8b949e] text-[#8b949e] hover:text-[#e6edf3] text-sm font-medium rounded-lg transition-colors disabled:opacity-40"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 text-[#0ea5e9] animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      ) : !data || data.competitors.length === 0 ? (
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#0ea5e9]/10 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-[#0ea5e9]" />
          </div>
          <h2 className="text-xl font-semibold text-[#e6edf3] mb-2">No competitor data yet</h2>
          <p className="text-[#8b949e] mb-6 max-w-sm mx-auto">
            Complete at least one scan to see competitor analysis. CitationKit automatically
            extracts competitors mentioned in AI responses.
          </p>
        </div>
      ) : (
        <>
          {/* Stacked bar visualization */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 mb-6">
            <h2 className="text-sm font-semibold text-[#e6edf3] mb-4">
              Brand vs Top Competitors — Total Mentions
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-[#e6edf3]">Your Brand</span>
                  <span className="text-sm text-[#8b949e]">{brandStats.totalMentions}</span>
                </div>
                <Bar value={brandStats.totalMentions} max={maxMentions} color={barColors[0]} />
              </div>
              {top3Competitors.map((c, i) => (
                <div key={c.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-[#e6edf3]">{c.name}</span>
                    <span className="text-sm text-[#8b949e]">{c.totalMentions}</span>
                  </div>
                  <Bar value={c.totalMentions} max={maxMentions} color={barColors[i + 1]} />
                </div>
              ))}
            </div>
          </div>

          {/* Competitors table */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#30363d]">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
                    Competitor
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
                    Total Mentions
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider hidden sm:table-cell">
                    This Week
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider hidden sm:table-cell">
                    Last Week
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#30363d]">
                {data.competitors.map((competitor, index) => (
                  <tr key={competitor.name} className="hover:bg-[#21262d]/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: barColors[Math.min(index, barColors.length - 1)],
                          }}
                        />
                        <span className="text-[#e6edf3] text-sm font-medium">
                          {competitor.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[#e6edf3] text-sm font-semibold">
                        {competitor.totalMentions}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-[#e6edf3] text-sm">{competitor.thisWeekMentions}</span>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-[#8b949e] text-sm">{competitor.lastWeekMentions}</span>
                    </td>
                    <td className="px-5 py-4">
                      <TrendIcon trend={competitor.trend} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
