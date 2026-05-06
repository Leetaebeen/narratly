import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
  typescript: true,
})

export const PRICE_IDS = {
  solo: process.env.STRIPE_PRICE_SOLO!,
  agency: process.env.STRIPE_PRICE_AGENCY!,
  pro: process.env.STRIPE_PRICE_PRO!,
} as const

export const PLAN_FROM_PRICE: Record<string, string> = {
  [process.env.STRIPE_PRICE_SOLO!]: 'solo',
  [process.env.STRIPE_PRICE_AGENCY!]: 'agency',
  [process.env.STRIPE_PRICE_PRO!]: 'pro',
}

export const PLAN_REPORT_LIMITS: Record<string, number> = {
  free: 3,
  solo: 15,
  agency: 60,
  pro: -1,
}
