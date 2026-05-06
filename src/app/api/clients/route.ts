import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', user.id)
    .order('name')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  const { data: existing } = await supabase
    .from('clients')
    .select('id', { count: 'exact' })
    .eq('user_id', user.id)

  const clientLimit = profile?.plan === 'free' ? 2 : profile?.plan === 'solo' ? 10 : -1
  if (clientLimit !== -1 && (existing?.length ?? 0) >= clientLimit) {
    return NextResponse.json({ error: 'Client limit reached for your plan' }, { status: 403 })
  }

  const body = await req.json()
  const { data, error } = await supabase
    .from('clients')
    .insert({
      user_id: user.id,
      name: body.name,
      industry: body.industry || null,
      brand_color: body.brand_color ?? '#2563EB',
      logo_url: body.logo_url || null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
