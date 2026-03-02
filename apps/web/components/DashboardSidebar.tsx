'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Settings,
  CreditCard,
  Target,
  LogOut,
  Menu,
  X,
  Scan,
} from 'lucide-react'
import { signOutAction } from '@/app/actions'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/prompts', label: 'Prompts', icon: MessageSquare },
  { href: '/dashboard/competitors', label: 'Competitors', icon: Users },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
]

interface DashboardSidebarProps {
  email: string
}

export function DashboardSidebar({ email }: DashboardSidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  const breadcrumb = navItems.find((n) => isActive(n.href))?.label ?? 'Dashboard'

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-[#30363d]">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0ea5e9]/20 flex items-center justify-center">
            <Target className="w-5 h-5 text-[#0ea5e9]" />
          </div>
          <span className="text-[#e6edf3] font-semibold text-lg">CitationKit</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-[#0ea5e9]/10 text-[#0ea5e9] border-l-2 border-[#0ea5e9] pl-[10px]'
                  : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-[#30363d]">
        <div className="flex items-center gap-2 px-3 py-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-[#0ea5e9]/20 flex items-center justify-center text-xs text-[#0ea5e9] font-semibold uppercase">
            {email.charAt(0)}
          </div>
          <span className="text-[#8b949e] text-sm truncate flex-1">{email}</span>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d] rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-[#161b22] border-r border-[#30363d] fixed left-0 top-0 h-screen z-30">
        <SidebarContent />
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between px-4 h-14">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0ea5e9]/20 flex items-center justify-center">
            <Target className="w-4 h-4 text-[#0ea5e9]" />
          </div>
          <span className="text-[#e6edf3] font-semibold">CitationKit</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 text-[#8b949e] hover:text-[#e6edf3] transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          {/* Drawer */}
          <div className="relative w-64 bg-[#161b22] border-r border-[#30363d] flex flex-col h-full">
            <div className="absolute top-3 right-3">
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-[#8b949e] hover:text-[#e6edf3] transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop top header bar */}
      <div className="hidden lg:flex fixed top-0 left-60 right-0 z-20 bg-[#0d1117]/80 backdrop-blur-sm border-b border-[#30363d] h-14 items-center justify-between px-6">
        <nav className="flex items-center gap-1 text-sm">
          <span className="text-[#8b949e]">CitationKit</span>
          <span className="text-[#30363d] mx-1">/</span>
          <span className="text-[#e6edf3] font-medium">{breadcrumb}</span>
        </nav>
        <Link
          href="/dashboard/prompts"
          className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Scan className="w-3.5 h-3.5" />
          Scan Now
        </Link>
      </div>
    </>
  )
}
