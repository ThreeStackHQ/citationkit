import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { DashboardSidebar } from '@/components/DashboardSidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  const email = session.user.email ?? 'user@example.com'

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <DashboardSidebar email={email} />

      {/* Main content - offset for sidebar on desktop, top bar on mobile */}
      <main className="lg:pl-60 pt-14 min-h-screen">
        <div className="p-6">{children}</div>
      </main>
    </div>
  )
}
