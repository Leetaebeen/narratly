import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <span className="font-bold text-gray-900">Narratly</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="text-sm text-gray-600 hover:text-gray-900">Pricing</Link>
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">Sign in</Link>
            <Button asChild size="sm">
              <Link href="/signup">Start free</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          ✨ Powered by Claude AI
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
          Monthly Client Reports<br />
          <span className="text-blue-600">That Write Themselves</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
          Paste your metrics. Get a professional narrative in 30 seconds.
          Stop spending 3 hours per client, per month.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/signup">Try Free — No Credit Card Required</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="#demo">See how it works</Link>
          </Button>
        </div>
        <p className="text-sm text-gray-400 mt-4">3 free reports per month • Cancel anytime</p>
      </section>

      {/* Social Proof */}
      <section className="bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500">
            <span>✓ Reports in English, Korean &amp; Spanish</span>
            <span>✓ Export to branded PDF in one click</span>
            <span>✓ Save 20+ hours per month</span>
            <span>✓ Works with any marketing data</span>
          </div>
        </div>
      </section>

      {/* Pain → Solution */}
      <section id="demo" className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: '📋', title: 'Paste Any Data', desc: 'Copy from GA4, Facebook Ads, spreadsheets — anything. No integrations needed.' },
            { icon: '✨', title: 'AI Writes the Narrative', desc: 'Professional insights, specific numbers, constructive analysis. Not generic filler text.' },
            { icon: '📄', title: 'Branded PDF Export', desc: 'Your logo, your colors. Ready to send to clients in seconds.' },
          ].map(f => (
            <div key={f.title} className="text-center p-6">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Start free. Upgrade when you&apos;re ready.
          </h2>
          <p className="text-blue-100 mb-8">
            Free plan includes 3 reports/month. Solo from $29/mo.
          </p>
          <Button asChild size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-blue-50 border-0">
            <Link href="/signup">Get started for free →</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between text-sm text-gray-400">
          <span>© 2026 Narratly</span>
          <div className="flex gap-6">
            <Link href="/pricing" className="hover:text-gray-600">Pricing</Link>
            <Link href="/privacy" className="hover:text-gray-600">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-600">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
