import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NewReportWizard } from './new-report-wizard'
import type { Client, Profile } from '@/types'

export default async function NewReportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: clients }, { data: profile }] = await Promise.all([
    supabase.from('clients').select('*').eq('user_id', user.id).order('name'),
    supabase.from('profiles').select('*').eq('id', user.id).single(),
  ])

  if (!profile) redirect('/login')

  const p = profile as Profile
  const atLimit = p.reports_limit !== -1 && p.reports_used_this_month >= p.reports_limit

  if (atLimit) {
    redirect('/pricing?reason=limit')
  }

  return <NewReportWizard clients={(clients ?? []) as Client[]} profile={p} />
}
