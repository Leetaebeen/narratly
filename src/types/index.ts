export type Plan = 'free' | 'solo' | 'agency' | 'pro'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  agency_name: string | null
  plan: Plan
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  reports_used_this_month: number
  reports_limit: number
  created_at: string
  updated_at: string
}

export interface Client {
  id: string
  user_id: string
  name: string
  logo_url: string | null
  brand_color: string
  industry: string | null
  created_at: string
}

export type ReportStatus = 'draft' | 'generated' | 'sent'
export type ReportLanguage = 'en' | 'ko' | 'es'
export type ReportTone = 'professional' | 'friendly' | 'technical'

export interface Report {
  id: string
  user_id: string
  client_id: string | null
  title: string
  report_month: string
  raw_data: ReportRawData | null
  generated_narrative: string | null
  template_type: string
  language: ReportLanguage
  pdf_url: string | null
  status: ReportStatus
  generation_tokens: number | null
  created_at: string
  updated_at: string
  clients?: Client
}

export interface ReportSection {
  id: string
  report_id: string
  section_type: SectionType
  title: string
  raw_metrics: Record<string, number | string> | null
  ai_narrative: string | null
  order_index: number
}

export type SectionType = 'summary' | 'seo' | 'ads' | 'social' | 'email' | 'custom'

export interface ReportRawData {
  sections: {
    type: SectionType
    title: string
    metrics: Record<string, string | number>
  }[]
}

export interface GeneratedNarrative {
  executive_summary: string
  sections: {
    type: string
    narrative: string
  }[]
}

export const PLAN_LIMITS: Record<Plan, { reports: number; clients: number; label: string }> = {
  free: { reports: 3, clients: 2, label: 'Free' },
  solo: { reports: 15, clients: 10, label: 'Solo' },
  agency: { reports: 60, clients: -1, label: 'Agency' },
  pro: { reports: -1, clients: -1, label: 'Pro' },
}
