'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'
import { Badge } from '@/components/ui/badge'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { href: '/reports', label: 'Reports', icon: '📄' },
  { href: '/reports/new', label: 'New Report', icon: '✚' },
  { href: '/clients', label: 'Clients', icon: '👥' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
]

interface SidebarProps {
  profile: Profile
}

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const usagePercent = profile.reports_limit > 0
    ? Math.round((profile.reports_used_this_month / profile.reports_limit) * 100)
    : 0

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">N</span>
          </div>
          <span className="font-bold text-gray-900">Narratly</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            )}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Usage */}
      {profile.plan === 'free' && (
        <div className="p-4 mx-4 mb-4 bg-gray-50 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-600">Reports this month</span>
            <span className="text-xs text-gray-500">
              {profile.reports_used_this_month}/{profile.reports_limit}
            </span>
          </div>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', usagePercent >= 100 ? 'bg-red-500' : 'bg-blue-500')}
              style={{ width: `${Math.min(usagePercent, 100)}%` }}
            />
          </div>
          {usagePercent >= 80 && (
            <Link
              href="/pricing"
              className="mt-2 block text-xs text-center text-blue-600 hover:underline font-medium"
            >
              Upgrade for more →
            </Link>
          )}
        </div>
      )}

      {/* Profile */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold text-sm">
            {profile.full_name?.[0]?.toUpperCase() ?? profile.email[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {profile.agency_name ?? profile.full_name ?? 'My Agency'}
            </p>
            <Badge variant={profile.plan === 'free' ? 'secondary' : 'default'} className="mt-0.5">
              {profile.plan.charAt(0).toUpperCase() + profile.plan.slice(1)}
            </Badge>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full text-left text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
