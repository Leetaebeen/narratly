-- ============================================================
-- Narratly 초기 스키마
-- Supabase SQL Editor에서 실행하세요
-- ============================================================

-- profiles (auth.users와 1:1 연동)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  agency_name TEXT,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'solo', 'agency', 'pro')),
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT,
  reports_used_this_month INTEGER DEFAULT 0,
  reports_limit INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- clients
CREATE TABLE clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT,
  brand_color TEXT DEFAULT '#2563EB',
  industry TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- reports
CREATE TABLE reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  report_month DATE NOT NULL,
  raw_data JSONB,
  generated_narrative TEXT,
  template_type TEXT DEFAULT 'standard',
  language TEXT DEFAULT 'en' CHECK (language IN ('en', 'ko', 'es')),
  pdf_url TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'generated', 'sent')),
  generation_tokens INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- report_sections
CREATE TABLE report_sections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id UUID REFERENCES reports(id) ON DELETE CASCADE NOT NULL,
  section_type TEXT NOT NULL CHECK (section_type IN ('summary', 'seo', 'ads', 'social', 'email', 'custom')),
  title TEXT NOT NULL,
  raw_metrics JSONB,
  ai_narrative TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- templates
CREATE TABLE templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_public BOOLEAN DEFAULT FALSE,
  sections JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- usage_logs (Claude API 비용 추적)
CREATE TABLE usage_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  report_id UUID REFERENCES reports(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  cost_usd NUMERIC(10,6) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- RLS (Row Level Security)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_own" ON profiles FOR ALL USING (auth.uid() = id);

-- clients
CREATE POLICY "clients_own" ON clients FOR ALL USING (auth.uid() = user_id);

-- reports
CREATE POLICY "reports_own" ON reports FOR ALL USING (auth.uid() = user_id);

-- report_sections
CREATE POLICY "sections_own" ON report_sections FOR ALL
  USING (auth.uid() = (SELECT user_id FROM reports WHERE id = report_id));

-- templates
CREATE POLICY "templates_own" ON templates FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "templates_public_read" ON templates FOR SELECT USING (is_public = TRUE);

-- usage_logs
CREATE POLICY "usage_own" ON usage_logs FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 신규 유저 가입 시 profiles 자동 생성
-- ============================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, plan, reports_limit)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    'free',
    3
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- updated_at 자동 갱신
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER reports_updated_at BEFORE UPDATE ON reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- 월간 리포트 사용량 리셋 (매월 1일 실행 — Supabase Cron 설정 필요)
-- ============================================================

CREATE OR REPLACE FUNCTION reset_monthly_report_usage()
RETURNS VOID AS $$
BEGIN
  UPDATE profiles SET reports_used_this_month = 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
