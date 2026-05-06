import Anthropic from '@anthropic-ai/sdk'
import type { ReportRawData, ReportLanguage, ReportTone, GeneratedNarrative } from '@/types'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an expert digital marketing analyst writing monthly performance reports for marketing agencies.

Rules:
- Be specific with numbers and percentages from the provided data
- Highlight wins with positive framing
- Explain underperformance constructively with actionable suggestions
- Write in the specified language (en=English, ko=Korean, es=Spanish)
- Keep each section narrative to 2-3 concise paragraphs
- Sound professional but accessible, not robotic
- Always respond with valid JSON only, no markdown code blocks`

interface GenerateInput {
  clientName: string
  month: string
  data: ReportRawData
  language: ReportLanguage
  tone: ReportTone
}

export async function generateReportNarrative(input: GenerateInput): Promise<{
  narrative: GeneratedNarrative
  tokensUsed: number
}> {
  const userPrompt = `Generate a monthly marketing performance report narrative.

Client: ${input.clientName}
Month: ${input.month}
Language: ${input.language}
Tone: ${input.tone}

Performance Data:
${JSON.stringify(input.data.sections, null, 2)}

Respond with this exact JSON structure:
{
  "executive_summary": "2-3 paragraph overall summary",
  "sections": [
    {
      "type": "section_type_from_input",
      "narrative": "2-3 paragraph narrative for this section"
    }
  ]
}`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2500,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  })

  const content = response.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude')

  const narrative = JSON.parse(content.text) as GeneratedNarrative
  const tokensUsed = response.usage.input_tokens + response.usage.output_tokens

  return { narrative, tokensUsed }
}
