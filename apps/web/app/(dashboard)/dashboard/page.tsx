import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-[#0d1117] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#e6edf3]">Dashboard</h1>
            <p className="text-[#8b949e] mt-1">Welcome back, {session.user.name ?? session.user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#8b949e]">{session.user.email}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6">
            <p className="text-[#8b949e] text-sm">Active Prompts</p>
            <p className="text-3xl font-bold text-[#e6edf3] mt-1">0</p>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6">
            <p className="text-[#8b949e] text-sm">Brand Visibility</p>
            <p className="text-3xl font-bold text-teal-400 mt-1">–</p>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6">
            <p className="text-[#8b949e] text-sm">Total Scans</p>
            <p className="text-3xl font-bold text-[#e6edf3] mt-1">0</p>
          </div>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8 text-center">
          <div className="text-4xl mb-4">🎯</div>
          <h2 className="text-xl font-semibold text-[#e6edf3] mb-2">Add your first prompt</h2>
          <p className="text-[#8b949e] mb-6">
            Start tracking how often your brand appears in AI responses
          </p>
          <button className="px-6 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-lg transition-colors">
            + Add Prompt
          </button>
        </div>
      </div>
    </div>
  )
}
