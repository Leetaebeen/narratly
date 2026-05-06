import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ClientsClient } from './clients-client'
import type { Client, Profile } from '@/types'

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: clients }, { data: profile }] = await Promise.all([
    supabase.from('clients').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('profiles').select('plan, reports_limit').eq('id', user.id).single(),
  ])

  return <ClientsClient clients={(clients ?? []) as Client[]} profile={profile as Profile} />
}
