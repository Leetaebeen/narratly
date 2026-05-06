import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateReportNarrative } from '@/lib/claude/generateNarrative'
import { estimateCost } from '@/lib/utils'
import type { ReportLanguage, ReportTone, ReportRawData } from '@/types'

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, reports_used_this_month, reports_limit')
    .eq('id', user.id)
    .single()

  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

  // 사용량 제한 확인
  if (profile.reports_limit !== -1 && profile.reports_used_this_month >= profile.reports_limit) {
    return NextResponse.json(
      { error: 'Monthly report limit reached. Please upgrade your plan.' },
      { status: 429 }
    )
  }

  const body = await req.json() as {
    reportId: string
    clientName: string
    month: string
    data: ReportRawData
    language: ReportLanguage
    tone: ReportTone
  }

  if (!body.reportId || !body.clientName || !body.data) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const { narrative, tokensUsed } = await generateReportNarrative({
    clientName: body.clientName,
    month: body.month,
    data: body.data,
    language: body.language ?? 'en',
    tone: body.tone ?? 'professional',
  })

  const narrativeText = JSON.stringify(narrative)
  const costUsd = estimateCost(tokensUsed)

  const [reportUpdate, usageInsert, profileUpdate] = await Promise.all([
    supabase
      .from('reports')
      .update({
        generated_narrative: narrativeText,
        status: 'generated',
        generation_tokens: tokensUsed,
      })
      .eq('id', body.reportId)
      .eq('user_id', user.id),
    supabase.from('usage_logs').insert({
      user_id: user.id,
      report_id: body.reportId,
      action: 'generate_narrative',
      tokens_used: tokensUsed,
      cost_usd: costUsd,
    }),
    supabase
      .from('profiles')
      .update({ reports_used_this_month: profile.reports_used_this_month + 1 })
      .eq('id', user.id),
  ])

  if (reportUpdate.error) {
    return NextResponse.json({ error: 'Failed to save narrative' }, { status: 500 })
  }

  return NextResponse.json({ narrative, tokensUsed })
}
