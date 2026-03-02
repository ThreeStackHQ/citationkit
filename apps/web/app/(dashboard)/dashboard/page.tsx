'use client'

import { useEffect, useState, useCallback } from 'react'
import { Target, MessageSquare, Scan, TrendingUp, AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

interface ScanResult {
  id: string
  promptId: string
  promptText: string
  promptLabel: string | null
  engine: string
  scannedAt: string | null
  brandMentioned: boolean
  brandPosition: number | null
  competitorsFound: string[]
  createdAt: string | null
}

interface Stats {
  visibilityScore: number
  promptsTracked: number
  scansThisWeek: number
  avgPosition: number
}

interface WeekPoint {
  week: string
  score: number
}

interface ApiResponse {
  results: ScanResult[]
  prompts: { id: string; text: string }[]
  stats: Stats
  weeklyTrend: WeekPoint[]
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return 'Never'
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

// CSS-only radial gauge
function CircleGauge({ percent }: { percent: number }) {
  const r = 36
  const circumference = 2 * Math.PI * r
  const dashOffset = circumference - (percent / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="100" height="100" className="-rotate-90">
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#30363d"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <span className="absolute text-2xl font-bold text-[#e6edf3]">{percent}%</span>
    </div>
  )
}

// Simple SVG line chart
function TrendChart({ data }: { data: WeekPoint[] }) {
  if (data.length < 2) {
    return (
      <div className="flex items-center justify-center h-24 text-[#8b949e] text-sm">
        Not enough data yet
      </div>
    )
  }

  const w = 560
  const h = 80
  const pad = 8
  const maxScore = Math.max(...data.map((d) => d.score), 100)

  const points = data.map((d, i) => ({
    x: pad + (i / (data.length - 1)) * (w - pad * 2),
    y: h - pad - (d.score / maxScore) * (h - pad * 2),
  }))

  const pathD = points
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(' ')

  // Fill area
  const areaD =
    pathD +
    ` L ${points[points.length - 1].x} ${h} L ${points[0].x} ${h} Z`

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20" preserveAspectRatio="none">
        <defs>
          <linearGradient id="trendGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#trendGradient)" />
        <path d={pathD} stroke="#0ea5e9" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#0ea5e9" />
        ))}
      </svg>
      <div className="flex justify-between mt-1">
        {data.map((d) => (
          <span key={d.week} className="text-[10px] text-[#8b949e]">
            {d.week}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [engine, setEngine] = useState<'all' | 'chatgpt' | 'perplexity'>('all')
  const [scanning, setScanning] = useState(false)

  const fetchData = useCallback(async (engineFilter: string) => {
    setLoading(true)
    setError(null)
    try {
      const params = engineFilter !== 'all' ? `?engine=${engineFilter}` : ''
      const res = await fetch(`/api/scan-results${params}`)
      if (!res.ok) throw new Error('Failed to load data')
      const json = (await res.json()) as ApiResponse
      setData(json)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchData(engine)
  }, [engine, fetchData])

  const lastScan =
    data?.results?.[0]?.scannedAt
      ? timeAgo(data.results[0].scannedAt)
      : null

  const stats = data?.stats ?? {
    visibilityScore: 0,
    promptsTracked: 0,
    scansThisWeek: 0,
    avgPosition: 0,
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#e6edf3]">Brand Visibility</h1>
          {lastScan ? (
            <p className="text-[#8b949e] text-sm mt-1">Last scanned {lastScan}</p>
          ) : (
            <p className="text-[#8b949e] text-sm mt-1">No scans yet</p>
          )}
        </div>
        <button
          onClick={() => {
            setScanning(true)
            void fetchData(engine).finally(() => setScanning(false))
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-sm font-semibold rounded-lg transition-colors self-start"
        >
          {scanning ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Scan All
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Visibility Score */}
        <div className="col-span-2 sm:col-span-1 bg-[#161b22] border border-[#30363d] rounded-xl p-5 flex flex-col items-center gap-3">
          <CircleGauge percent={stats.visibilityScore} />
          <div className="text-center">
            <p className="text-sm font-semibold text-[#e6edf3]">Visibility Score</p>
            <p className="text-xs text-[#8b949e] mt-0.5">Brand mention rate</p>
          </div>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
          <div className="w-8 h-8 rounded-lg bg-[#0ea5e9]/10 flex items-center justify-center mb-3">
            <MessageSquare className="w-4 h-4 text-[#0ea5e9]" />
          </div>
          <p className="text-3xl font-bold text-[#e6edf3]">{stats.promptsTracked}</p>
          <p className="text-sm text-[#8b949e] mt-1">Prompts Tracked</p>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
          <div className="w-8 h-8 rounded-lg bg-[#0ea5e9]/10 flex items-center justify-center mb-3">
            <Scan className="w-4 h-4 text-[#0ea5e9]" />
          </div>
          <p className="text-3xl font-bold text-[#e6edf3]">{stats.scansThisWeek}</p>
          <p className="text-sm text-[#8b949e] mt-1">Scans This Week</p>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
          <div className="w-8 h-8 rounded-lg bg-[#0ea5e9]/10 flex items-center justify-center mb-3">
            <TrendingUp className="w-4 h-4 text-[#0ea5e9]" />
          </div>
          <p className="text-3xl font-bold text-[#e6edf3]">
            {stats.avgPosition > 0 ? `#${stats.avgPosition}` : '—'}
          </p>
          <p className="text-sm text-[#8b949e] mt-1">Avg Position</p>
        </div>
      </div>

      {/* Trend Chart */}
      {data && data.weeklyTrend.length > 0 && (
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#e6edf3]">8-Week Visibility Trend</h2>
            <span className="text-xs text-[#8b949e]">% brand mentions</span>
          </div>
          <TrendChart data={data.weeklyTrend} />
        </div>
      )}

      {/* Engine filter tabs */}
      <div className="flex items-center gap-1 mb-4 bg-[#161b22] border border-[#30363d] rounded-lg p-1 w-fit">
        {(['all', 'chatgpt', 'perplexity'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setEngine(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
              engine === tab
                ? 'bg-[#0ea5e9] text-white'
                : 'text-[#8b949e] hover:text-[#e6edf3]'
            }`}
          >
            {tab === 'all' ? 'All' : tab === 'chatgpt' ? 'ChatGPT' : 'Perplexity'}
          </button>
        ))}
      </div>

      {/* Results table */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 text-[#0ea5e9] animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      ) : !data || data.results.length === 0 ? (
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#0ea5e9]/10 flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-[#0ea5e9]" />
          </div>
          <h2 className="text-xl font-semibold text-[#e6edf3] mb-2">No scan results yet</h2>
          <p className="text-[#8b949e] mb-6 max-w-sm mx-auto">
            Add prompts and run your first scan to see how your brand performs across AI engines.
          </p>
          <Link
            href="/dashboard/prompts"
            className="inline-flex px-6 py-2.5 bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold rounded-lg transition-colors"
          >
            + Add Prompts
          </Link>
        </div>
      ) : (
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#30363d]">
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
                  Prompt
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider hidden sm:table-cell">
                  Engine
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
                  Found?
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider hidden md:table-cell">
                  Position
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider hidden lg:table-cell">
                  Competitors
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider hidden md:table-cell">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#30363d]">
              {data.results.map((result) => (
                <tr key={result.id} className="hover:bg-[#21262d]/50 transition-colors">
                  <td className="px-5 py-4">
                    <p className="text-[#e6edf3] text-sm line-clamp-1 max-w-xs">
                      {result.promptText}
                    </p>
                    {result.promptLabel && (
                      <span className="inline-flex items-center mt-0.5 px-1.5 py-0.5 rounded text-xs text-[#0ea5e9] bg-[#0ea5e9]/10">
                        {result.promptLabel}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        result.engine === 'chatgpt'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-purple-500/10 text-purple-400'
                      }`}
                    >
                      {result.engine === 'chatgpt' ? 'ChatGPT' : 'Perplexity'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {result.brandMentioned ? (
                      <span className="text-lg">✅</span>
                    ) : (
                      <span className="text-lg">❌</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-[#e6edf3] hidden md:table-cell">
                    {result.brandPosition != null ? `#${result.brandPosition}` : '—'}
                  </td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    {Array.isArray(result.competitorsFound) && result.competitorsFound.length > 0 ? (
                      <div className="flex flex-wrap gap-1 max-w-[180px]">
                        {(result.competitorsFound as string[]).slice(0, 3).map((c) => (
                          <span
                            key={c}
                            className="px-1.5 py-0.5 rounded text-xs bg-[#21262d] text-[#8b949e]"
                          >
                            {c}
                          </span>
                        ))}
                        {result.competitorsFound.length > 3 && (
                          <span className="text-xs text-[#8b949e]">
                            +{result.competitorsFound.length - 3}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-[#8b949e]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-[#8b949e] hidden md:table-cell">
                    {formatDate(result.scannedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
