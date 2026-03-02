'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Plus,
  Edit2,
  Trash2,
  Zap,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  X,
  Loader2,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

interface Prompt {
  id: string
  text: string
  label: string | null
  isActive: boolean
  lastScannedAt: string | null
  createdAt: string | null
}

interface Toast {
  id: number
  message: string
  type: 'success' | 'error'
}

let toastId = 0

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Never'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return 'Never scanned'
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [tier, setTier] = useState<'free' | 'indie' | 'pro'>('free')
  const [toasts, setToasts] = useState<Toast[]>([])

  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null)
  const [modalText, setModalText] = useState('')
  const [modalLabel, setModalLabel] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Delete state
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  // Scanning state
  const [scanningId, setScanningId] = useState<string | null>(null)

  const promptLimit = tier === 'free' ? 2 : tier === 'indie' ? 10 : 50

  function addToast(message: string, type: 'success' | 'error') {
    const id = ++toastId
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000)
  }

  const fetchPrompts = useCallback(async () => {
    try {
      const res = await fetch('/api/prompts')
      if (!res.ok) throw new Error('Failed to load')
      const data = (await res.json()) as { prompts: Prompt[] }
      setPrompts(data.prompts ?? [])
    } catch {
      addToast('Failed to load prompts', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchPrompts()
    // Fetch tier from billing session
    fetch('/api/stripe/checkout')
      .then(() => {})
      .catch(() => {})
  }, [fetchPrompts])

  function openAddModal() {
    setEditingPrompt(null)
    setModalText('')
    setModalLabel('')
    setShowModal(true)
  }

  function openEditModal(prompt: Prompt) {
    setEditingPrompt(prompt)
    setModalText(prompt.text)
    setModalLabel(prompt.label ?? '')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditingPrompt(null)
    setModalText('')
    setModalLabel('')
  }

  async function handleSubmit() {
    if (!modalText.trim()) return
    setSubmitting(true)
    try {
      if (editingPrompt) {
        const res = await fetch(`/api/prompts/${editingPrompt.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: modalText.trim(), label: modalLabel.trim() || null }),
        })
        if (!res.ok) {
          const err = (await res.json()) as { error: string }
          throw new Error(err.error ?? 'Failed to update')
        }
        addToast('Prompt updated!', 'success')
      } else {
        const res = await fetch('/api/prompts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: modalText.trim(), label: modalLabel.trim() || undefined }),
        })
        if (!res.ok) {
          const err = (await res.json()) as { error: string }
          throw new Error(err.error ?? 'Failed to create')
        }
        addToast('Prompt added!', 'success')
      }
      closeModal()
      await fetchPrompts()
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Something went wrong', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/prompts/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      addToast('Prompt deleted', 'success')
      setConfirmDeleteId(null)
      await fetchPrompts()
    } catch {
      addToast('Failed to delete prompt', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleScan(promptId: string) {
    setScanningId(promptId)
    try {
      const res = await fetch(`/api/prompts/${promptId}/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          engine: 'chatgpt',
          brandName: 'My Brand',
        }),
      })
      if (!res.ok) {
        const err = (await res.json()) as { error: string }
        throw new Error(err.error ?? 'Scan failed')
      }
      addToast('Scan queued! Results will appear shortly.', 'success')
      await fetchPrompts()
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Scan failed', 'error')
    } finally {
      setScanningId(null)
    }
  }

  const atLimit = prompts.length >= promptLimit

  return (
    <div className="max-w-5xl mx-auto">
      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[100] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium animate-in slide-in-from-right ${
              t.type === 'success'
                ? 'bg-[#0ea5e9] text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            {t.message}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#e6edf3]">Prompts</h1>
          <p className="text-[#8b949e] text-sm mt-1">
            Manage the queries CitationKit tracks across AI engines.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Prompt
        </button>
      </div>

      {/* Tier indicator */}
      <div
        className={`flex items-center justify-between px-4 py-3 rounded-lg border mb-6 text-sm ${
          atLimit
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            : 'bg-[#161b22] border-[#30363d] text-[#8b949e]'
        }`}
      >
        <span>
          <span className="font-semibold text-[#e6edf3]">
            {prompts.length}/{promptLimit}
          </span>{' '}
          prompts used &mdash;{' '}
          <span className="capitalize">{tier} tier</span>
        </span>
        {atLimit && (
          <a
            href="/dashboard/billing"
            className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-md transition-colors"
          >
            Upgrade
          </a>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 text-[#0ea5e9] animate-spin" />
        </div>
      ) : prompts.length === 0 ? (
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#0ea5e9]/10 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-[#0ea5e9]" />
          </div>
          <h2 className="text-xl font-semibold text-[#e6edf3] mb-2">Add your first prompt</h2>
          <p className="text-[#8b949e] mb-6 max-w-sm mx-auto">
            Prompts are the queries CitationKit sends to ChatGPT and Perplexity to check if your
            brand is mentioned.
          </p>
          <button
            onClick={openAddModal}
            className="px-6 py-2.5 bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold rounded-lg transition-colors"
          >
            + Add Prompt
          </button>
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
                  Status
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider hidden md:table-cell">
                  Last Scanned
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#30363d]">
              {prompts.map((prompt) => (
                <tr key={prompt.id} className="hover:bg-[#21262d]/50 transition-colors">
                  <td className="px-5 py-4">
                    <p className="text-[#e6edf3] text-sm font-medium line-clamp-2 max-w-md">
                      {prompt.text}
                    </p>
                    {prompt.label && (
                      <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[#0ea5e9]/10 text-[#0ea5e9]">
                        {prompt.label}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        prompt.isActive
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-[#30363d] text-[#8b949e]'
                      }`}
                    >
                      {prompt.isActive ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#8b949e] hidden md:table-cell">
                    {timeAgo(prompt.lastScannedAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleScan(prompt.id)}
                        disabled={scanningId === prompt.id}
                        title="Scan Now"
                        className="p-1.5 text-[#8b949e] hover:text-[#0ea5e9] hover:bg-[#0ea5e9]/10 rounded-md transition-colors disabled:opacity-50"
                      >
                        {scanningId === prompt.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Zap className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => openEditModal(prompt)}
                        title="Edit"
                        className="p-1.5 text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d] rounded-md transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(prompt.id)}
                        title="Delete"
                        className="p-1.5 text-[#8b949e] hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-md bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#30363d]">
              <h2 className="text-lg font-semibold text-[#e6edf3]">
                {editingPrompt ? 'Edit Prompt' : 'Add Prompt'}
              </h2>
              <button
                onClick={closeModal}
                className="text-[#8b949e] hover:text-[#e6edf3] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#e6edf3] mb-1.5">
                  Prompt text <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={modalText}
                  onChange={(e) => setModalText(e.target.value.slice(0, 200))}
                  placeholder="Best tools for building SaaS products in 2024..."
                  rows={3}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2.5 text-sm text-[#e6edf3] placeholder-[#8b949e] focus:outline-none focus:border-[#0ea5e9] resize-none"
                />
                <p className="text-xs text-[#8b949e] mt-1 text-right">
                  {modalText.length}/200
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#e6edf3] mb-1.5">
                  Label{' '}
                  <span className="text-[#8b949e] font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={modalLabel}
                  onChange={(e) => setModalLabel(e.target.value)}
                  placeholder="e.g. indie hackers, developers"
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2.5 text-sm text-[#e6edf3] placeholder-[#8b949e] focus:outline-none focus:border-[#0ea5e9]"
                />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button
                onClick={closeModal}
                className="flex-1 px-4 py-2 text-sm font-medium text-[#8b949e] hover:text-[#e6edf3] border border-[#30363d] hover:border-[#8b949e] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!modalText.trim() || submitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-[#0ea5e9] hover:bg-[#0284c7] disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingPrompt ? 'Save Changes' : 'Add Prompt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-sm bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl">
            <div className="p-6">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <h2 className="text-lg font-semibold text-[#e6edf3] text-center mb-2">
                Delete this prompt?
              </h2>
              <p className="text-sm text-[#8b949e] text-center mb-6">
                This will permanently delete the prompt and all its scan results. This action
                cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-[#8b949e] hover:text-[#e6edf3] border border-[#30363d] hover:border-[#8b949e] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => void handleDelete(confirmDeleteId)}
                  disabled={deletingId === confirmDeleteId}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  {deletingId === confirmDeleteId && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
