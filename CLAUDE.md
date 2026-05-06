# Narratly — AI 마케팅 리포트 생성기

## 프로젝트 개요
에이전시가 클라이언트 성과 데이터를 붙여넣으면 Claude AI가 전문 월간 리포트 내러티브를 생성하고 브랜드 PDF로 내보내는 SaaS.

## 기술 스택
- **Framework**: Next.js 15 (App Router, TypeScript)
- **DB/Auth/Storage**: Supabase (PostgreSQL + RLS)
- **결제**: Stripe (구독 모델)
- **AI**: Claude Haiku 4.5 (`claude-haiku-4-5-20251001`)
- **이메일**: Resend
- **Analytics**: Posthog
- **배포**: Vercel
- **UI**: shadcn/ui + Tailwind CSS + Radix UI

## 경로 구조
```
src/app/(auth)/         로그인/회원가입
src/app/dashboard/      메인 대시보드
src/app/reports/        리포트 목록 + 생성 + 편집
src/app/clients/        클라이언트 관리
src/app/settings/       플랜/결제/프로필
src/app/api/reports/    리포트 API (generate, export-pdf, CRUD)
src/app/api/stripe/     Stripe (checkout, portal, webhook)
src/lib/claude/         Claude API 래퍼
src/lib/supabase/       클라이언트/서버/미들웨어
src/lib/stripe/         Stripe 헬퍼
src/types/              공유 타입 정의
```

## 핵심 규칙
- 모든 DB 접근은 Supabase RLS 통과해야 함
- Claude 호출 시 항상 `claude-haiku-4-5-20251001` 사용 (비용 최적화)
- Stripe webhook은 항상 서명 검증 (`stripe.webhooks.constructEvent`)
- 서버 컴포넌트: `createClient()` from `@/lib/supabase/server`
- 클라이언트 컴포넌트: `createClient()` from `@/lib/supabase/client`

## 플랜 제한
| 플랜 | 리포트/월 | 클라이언트 |
|------|-----------|-----------|
| free | 3 | 2 |
| solo ($29) | 15 | 10 |
| agency ($79) | 60 | 무제한 |
| pro ($149) | 무제한 | 무제한 |

## 환경 변수
`.env.local` 참고 (절대 커밋 금지). `.env.example`은 키 없이 커밋 가능.

## DB 스키마
`supabase/migrations/001_initial.sql` 참고.
테이블: `profiles`, `clients`, `reports`, `report_sections`, `templates`, `usage_logs`

## 개발 명령어
```bash
npm run dev          # 개발 서버 (localhost:3000)
npm run build        # 프로덕션 빌드
npm run type-check   # TypeScript 검사
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
