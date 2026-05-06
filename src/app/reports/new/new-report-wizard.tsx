'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getFirstDayOfMonth } from '@/lib/utils'
import type { Client, Profile, SectionType, ReportLanguage, ReportTone, ReportRawData } from '@/types'

interface Props {
  clients: Client[]
  profile: Profile
}

interface SectionInput {
  type: SectionType
  title: string
  metrics: Record<string, string>
}

const SECTION_TEMPLATES: { type: SectionType; title: string; metrics: string[] }[] = [
  { type: 'seo', title: 'SEO Performance', metrics: ['Organic Traffic', 'Top Keywords', 'Avg Position', 'Clicks', 'Impressions'] },
  { type: 'ads', title: 'Paid Advertising', metrics: ['Ad Spend', 'ROAS', 'Clicks', 'Impressions', 'CTR', 'Conversions'] },
  { type: 'social', title: 'Social Media', metrics: ['Followers', 'Impressions', 'Engagement Rate', 'Link Clicks'] },
  { type: 'email', title: 'Email Marketing', metrics: ['Subscribers', 'Open Rate', 'Click Rate', 'Revenue'] },
  { type: 'custom', title: 'Custom', metrics: ['Metric 1', 'Metric 2', 'Metric 3'] },
]

export function NewReportWizard({ clients, profile }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState(1)

  // Step 1
  const [selectedClientId, setSelectedClientId] = useState('')
  const [reportTitle, setReportTitle] = useState('')
  const [reportMonth, setReportMonth] = useState(getFirstDayOfMonth())

  // Step 2
  const [sections, setSections] = useState<SectionInput[]>([
    { type: 'seo', title: 'SEO Performance', metrics: { 'Organic Traffic': '', 'Top Keywords': '', 'Avg Position': '', 'Clicks': '', 'Impressions': '' } },
  ])
  const [language, setLanguage] = useState<ReportLanguage>('en')
  const [tone, setTone] = useState<ReportTone>('professional')

  // Step 3
  const [generating, setGenerating] = useState(false)
  const [narrative, setNarrative] = useState<{ executive_summary: string; sections: { type: string; narrative: string }[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reportId, setReportId] = useState<string | null>(null)

  const selectedClient = clients.find(c => c.id === selectedClientId)

  function addSection(type: SectionType) {
    const template = SECTION_TEMPLATES.find(t => t.type === type)!
    const metricsObj: Record<string, string> = {}
    template.metrics.forEach(m => { metricsObj[m] = '' })
    setSections(prev => [...prev, { type, title: template.title, metrics: metricsObj }])
  }

  function removeSection(index: number) {
    setSections(prev => prev.filter((_, i) => i !== index))
  }

  function updateMetric(sectionIndex: number, key: string, value: string) {
    setSections(prev => prev.map((s, i) =>
      i === sectionIndex ? { ...s, metrics: { ...s.metrics, [key]: value } } : s
    ))
  }

  async function handleGenerate() {
    setGenerating(true)
    setError(null)

    // 1) 리포트 레코드 생성
    const rawData: ReportRawData = {
      sections: sections.map(s => ({
        type: s.type,
        title: s.title,
        metrics: s.metrics,
      })),
    }

    const { data: report, error: createError } = await supabase
      .from('reports')
      .insert({
        title: reportTitle || `${selectedClient?.name ?? 'Client'} — ${reportMonth.slice(0, 7)}`,
        client_id: selectedClientId || null,
        report_month: reportMonth,
        raw_data: rawData,
        language,
        status: 'draft',
      })
      .select()
      .single()

    if (createError || !report) {
      setError(createError?.message ?? 'Failed to create report')
      setGenerating(false)
      return
    }

    setReportId(report.id)

    // 2) AI 생성 API 호출
    const res = await fetch('/api/reports/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reportId: report.id,
        clientName: selectedClient?.name ?? 'Client',
        month: reportMonth,
        data: rawData,
        language,
        tone,
      }),
    })

    if (!res.ok) {
      const err = await res.json()
      setError(err.error ?? 'Generation failed')
      setGenerating(false)
      return
    }

    const { narrative: gen } = await res.json()
    setNarrative(gen)
    setStep(3)
    setGenerating(false)
  }

  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>{s}</div>
              {s < 3 && <div className={`h-0.5 w-16 ${step > s ? 'bg-blue-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
          <div className="ml-3 text-sm text-gray-500">
            {step === 1 ? 'Setup' : step === 2 ? 'Data' : 'Preview'}
          </div>
        </div>

        {/* Step 1: Setup */}
        {step === 1 && (
          <Card>
            <CardHeader><CardTitle>Report Setup</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Client</Label>
                <select
                  value={selectedClientId}
                  onChange={e => setSelectedClientId(e.target.value)}
                  className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">No client (standalone report)</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="title">Report title (optional)</Label>
                <Input
                  id="title"
                  placeholder={`${selectedClient?.name ?? 'Client'} Monthly Report`}
                  value={reportTitle}
                  onChange={e => setReportTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="month">Report month</Label>
                <Input
                  id="month"
                  type="month"
                  value={reportMonth.slice(0, 7)}
                  onChange={e => setReportMonth(`${e.target.value}-01`)}
                />
              </div>
              <Button onClick={() => setStep(2)} className="w-full">Continue →</Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Data Input */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Enter Performance Data</h2>
              <button onClick={() => setStep(1)} className="text-sm text-gray-500 hover:text-gray-700">← Back</button>
            </div>

            {/* Language + Tone */}
            <Card>
              <CardContent className="pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Language</Label>
                    <select
                      value={language}
                      onChange={e => setLanguage(e.target.value as ReportLanguage)}
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="en">English</option>
                      <option value="ko">Korean (한국어)</option>
                      <option value="es">Spanish (Español)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tone</Label>
                    <select
                      value={tone}
                      onChange={e => setTone(e.target.value as ReportTone)}
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="professional">Professional</option>
                      <option value="friendly">Friendly</option>
                      <option value="technical">Technical</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sections */}
            {sections.map((section, si) => (
              <Card key={si}>
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-base">{section.title}</CardTitle>
                  {sections.length > 1 && (
                    <button
                      onClick={() => removeSection(si)}
                      className="text-gray-400 hover:text-red-500 text-xs"
                    >
                      Remove
                    </button>
                  )}
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3">
                  {Object.entries(section.metrics).map(([key, val]) => (
                    <div key={key} className="space-y-1">
                      <Label className="text-xs text-gray-500">{key}</Label>
                      <Input
                        placeholder="Enter value"
                        value={val}
                        onChange={e => updateMetric(si, key, e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}

            {/* Add Section */}
            <div className="flex flex-wrap gap-2">
              {SECTION_TEMPLATES.filter(t => !sections.find(s => s.type === t.type) || t.type === 'custom').map(t => (
                <button
                  key={t.type}
                  onClick={() => addSection(t.type)}
                  className="text-sm px-3 py-1.5 rounded-full border border-dashed border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
                >
                  + {t.title}
                </button>
              ))}
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>
            )}

            <Button onClick={handleGenerate} loading={generating} className="w-full" size="lg">
              {generating ? 'Generating report with AI...' : '✨ Generate Report'}
            </Button>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === 3 && narrative && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Your Report is Ready!</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setStep(2)}>Regenerate</Button>
                {reportId && (
                  <Button size="sm" onClick={() => router.push(`/reports/${reportId}`)}>
                    View Full Report →
                  </Button>
                )}
              </div>
            </div>

            <Card className="border-blue-200 bg-blue-50/30">
              <CardHeader>
                <CardTitle className="text-base text-blue-900">Executive Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {narrative.executive_summary}
                </p>
              </CardContent>
            </Card>

            {narrative.sections.map((s, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle className="text-base capitalize">{s.type.replace('_', ' ')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {s.narrative}
                  </p>
                </CardContent>
              </Card>
            ))}

            {reportId && (
              <Button className="w-full" size="lg" onClick={() => router.push(`/reports/${reportId}`)}>
                Go to full report & export PDF →
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
