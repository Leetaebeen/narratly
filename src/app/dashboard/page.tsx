import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatMonthYear } from '@/lib/utils'
import type { Profile, Report } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: reports }, { data: clients }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('reports').select('*, clients(name)').eq('user_id', user.id)
      .order('created_at', { ascending: false }).limit(5),
    supabase.from('clients').select('id').eq('user_id', user.id),
  ])

  if (!profile) redirect('/login')

  const p = profile as Profile
  const usagePercent = p.reports_limit > 0
    ? Math.round((p.reports_used_this_month / p.reports_limit) * 100)
    : 0

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {p.full_name?.split(' ')[0] ?? 'there'} 👋
            </h1>
            <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening with your reports.</p>
          </div>
          <Button asChild>
            <Link href="/reports/new">+ New Report</Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Reports this month</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-gray-900">{p.reports_used_this_month}</span>
                <span className="text-gray-400 text-sm mb-1">
                  / {p.reports_limit === -1 ? '∞' : p.reports_limit}
                </span>
              </div>
              {p.plan === 'free' && (
                <div className="mt-3">
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${usagePercent >= 100 ? 'bg-red-500' : 'bg-blue-500'}`}
                      style={{ width: `${Math.min(usagePercent, 100)}%` }}
                    />
                  </div>
                  {usagePercent >= 80 && (
                    <Link href="/pricing" className="text-xs text-blue-600 hover:underline mt-1 block">
                      Upgrade for more reports →
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Total clients</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold text-gray-900">{clients?.length ?? 0}</span>
              <p className="text-sm text-gray-400 mt-1">active clients</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Current plan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-bold text-gray-900 capitalize">{p.plan}</span>
                <Badge variant={p.plan === 'free' ? 'secondary' : 'default'}>
                  {p.plan === 'free' ? 'Free' : 'Paid'}
                </Badge>
              </div>
              {p.plan === 'free' && (
                <Link href="/pricing" className="text-sm text-blue-600 hover:underline mt-1 block">
                  Upgrade →
                </Link>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Reports */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Reports</CardTitle>
            <Link href="/reports" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {!reports || reports.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-400 mb-4">No reports yet. Create your first one!</p>
                <Button asChild size="sm">
                  <Link href="/reports/new">Create report</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {(reports as Report[]).map(report => (
                  <Link
                    key={report.id}
                    href={`/reports/${report.id}`}
                    className="flex items-center justify-between py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{report.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {report.clients?.name ?? 'No client'} · {formatMonthYear(report.report_month)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        report.status === 'generated' ? 'success' :
                        report.status === 'sent' ? 'default' : 'secondary'
                      }
                    >
                      {report.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
