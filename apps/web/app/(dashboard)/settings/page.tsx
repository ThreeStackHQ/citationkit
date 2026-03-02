import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#e6edf3] mb-6">Settings</h1>
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8 text-center">
        <p className="text-[#8b949e]">Settings coming soon.</p>
      </div>
    </div>
  )
}
