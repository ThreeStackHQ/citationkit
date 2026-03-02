import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Target,
  MessageSquare,
  BarChart2,
  Bell,
  Globe,
  Zap,
  Check,
  ChevronRight,
  Star,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'CitationKit — Does ChatGPT Recommend Your Product?',
  description:
    'CitationKit tracks how often your brand appears in ChatGPT and Perplexity responses. Know your AI visibility score, monitor competitors, and get weekly reports.',
  openGraph: {
    title: 'CitationKit — Does ChatGPT Recommend Your Product?',
    description:
      'Track your brand visibility across ChatGPT and Perplexity. Monitor competitors and grow your AI share-of-voice.',
    url: 'https://citationkit.threestack.io',
    siteName: 'CitationKit',
    images: [{ url: 'https://citationkit.threestack.io/og.png', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CitationKit — Does ChatGPT Recommend Your Product?',
    description: 'Track your brand visibility across ChatGPT and Perplexity.',
    images: ['https://citationkit.threestack.io/og.png'],
  },
  alternates: { canonical: 'https://citationkit.threestack.io' },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'CitationKit',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: [
    { '@type': 'Offer', price: '0', priceCurrency: 'USD', name: 'Free' },
    { '@type': 'Offer', price: '9', priceCurrency: 'USD', name: 'Indie' },
    { '@type': 'Offer', price: '29', priceCurrency: 'USD', name: 'Pro' },
  ],
  description:
    'Track how often your brand appears in AI responses. Monitor ChatGPT, Perplexity, and more.',
  url: 'https://citationkit.threestack.io',
}

const features = [
  {
    icon: MessageSquare,
    title: 'Track ChatGPT',
    desc: 'See exactly when and where ChatGPT mentions your brand across thousands of queries.',
  },
  {
    icon: Globe,
    title: 'Track Perplexity',
    desc: 'Monitor your visibility on Perplexity AI — the fastest-growing search engine.',
  },
  {
    icon: Bell,
    title: 'Weekly Digest',
    desc: 'Get a beautiful email summary every Monday with your visibility score and trends.',
  },
  {
    icon: BarChart2,
    title: 'Competitor Intel',
    desc: 'Automatically detect which competitors are being recommended instead of you.',
  },
  {
    icon: Zap,
    title: 'API Access',
    desc: 'Integrate CitationKit data into your own dashboards via our REST API.',
  },
  {
    icon: Bell,
    title: 'Mobile Alerts',
    desc: 'Instant push notifications when your brand visibility drops below your threshold.',
  },
]

const steps = [
  {
    num: '01',
    title: 'Add your prompts',
    desc: 'Enter the questions your customers ask AI assistants about your product category.',
  },
  {
    num: '02',
    title: 'CitationKit scans AI engines',
    desc: 'We send your prompts to ChatGPT and Perplexity on your schedule and record every response.',
  },
  {
    num: '03',
    title: 'Get actionable insights',
    desc: 'See your visibility score, competitor rankings, and trends — all in one dashboard.',
  },
]

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    features: [
      '2 prompts',
      '10 scans/day',
      'ChatGPT only',
      'Weekly digest',
      'Community support',
    ],
    cta: 'Start Free',
    href: '/signup',
    highlight: false,
  },
  {
    name: 'Indie',
    price: '$9',
    period: '/mo',
    features: [
      '10 prompts',
      '50 scans/day',
      'ChatGPT + Perplexity',
      'Competitor analysis',
      'API access',
      'Email support',
    ],
    cta: 'Start Indie',
    href: '/signup',
    highlight: true,
    badge: 'POPULAR',
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/mo',
    features: [
      '50 prompts',
      'Unlimited scans',
      'All AI engines',
      'Advanced analytics',
      'Mobile alerts',
      'Priority support',
    ],
    cta: 'Start Pro',
    href: '/signup',
    highlight: false,
  },
]

const comparisonRows = [
  { feature: 'Track ChatGPT', ck: true, wellows: true, peec: true },
  { feature: 'Track Perplexity', ck: true, wellows: false, peec: true },
  { feature: 'Competitor detection', ck: true, wellows: true, peec: true },
  { feature: 'API access', ck: true, wellows: false, peec: false },
  { feature: 'Weekly email digest', ck: true, wellows: true, peec: false },
  { feature: 'Mobile alerts', ck: true, wellows: false, peec: false },
  { feature: 'Starting price', ck: '$0/mo', wellows: '$79/mo', peec: '$89/mo' },
]

const testimonials = [
  {
    quote:
      "CitationKit showed me that ChatGPT was recommending a competitor 80% of the time. After optimizing our content, we're now at 45% visibility. Game changer.",
    name: 'Alex M.',
    role: 'Founder, DevToolsPro',
    stars: 5,
  },
  {
    quote:
      'Set it up in 2 minutes. Now I have a weekly report landing in my inbox every Monday showing exactly where my brand stands vs Perplexity recommendations.',
    name: 'Sarah K.',
    role: 'Head of Growth, SaaSHQ',
    stars: 5,
  },
  {
    quote:
      "The competitor analysis alone is worth it. I can see exactly which competitors ChatGPT recommends and craft better content to win those citations.",
    name: 'Marcus D.',
    role: 'Indie Hacker',
    stars: 5,
  },
]

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
        {/* Sticky Nav */}
        <header className="sticky top-0 z-50 bg-[#0d1117]/90 backdrop-blur-md border-b border-[#30363d]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#0ea5e9]/20 flex items-center justify-center">
                <Target className="w-5 h-5 text-[#0ea5e9]" />
              </div>
              <span className="font-bold text-[#e6edf3]">CitationKit</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm">
              <a href="#features" className="text-[#8b949e] hover:text-[#e6edf3] transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-[#8b949e] hover:text-[#e6edf3] transition-colors">
                Pricing
              </a>
              <a href="#" className="text-[#8b949e] hover:text-[#e6edf3] transition-colors">
                Docs
              </a>
            </nav>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="hidden sm:block text-sm text-[#8b949e] hover:text-[#e6edf3] transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="px-4 py-1.5 bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Start Free
              </Link>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* Gradient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#0ea5e9]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20 text-center relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0ea5e9]/10 border border-[#0ea5e9]/20 text-[#0ea5e9] text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0ea5e9] animate-pulse" />
              AI Brand Visibility Tracker
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mb-6">
              <span className="bg-gradient-to-r from-[#e6edf3] via-[#e6edf3] to-[#8b949e] bg-clip-text text-transparent">
                Does ChatGPT
              </span>
              <br />
              <span className="bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] bg-clip-text text-transparent">
                recommend your product?
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-[#8b949e] max-w-2xl mx-auto mb-10">
              CitationKit scans ChatGPT and Perplexity to track how often your brand is
              recommended. Know your AI visibility score, monitor competitors, and get weekly
              reports — in 2 minutes setup.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link
                href="/signup"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-bold rounded-xl transition-colors text-lg"
              >
                Start Tracking Free
                <ChevronRight className="w-5 h-5" />
              </Link>
              <a
                href="#how-it-works"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 border border-[#30363d] hover:border-[#8b949e] text-[#e6edf3] font-semibold rounded-xl transition-colors text-lg"
              >
                See Demo
              </a>
            </div>

            {/* Dashboard mockup */}
            <div className="mx-auto max-w-4xl bg-[#161b22] border border-[#30363d] rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                <div className="flex-1 mx-4 h-6 bg-[#0d1117] rounded-md flex items-center px-3">
                  <span className="text-xs text-[#8b949e]">app.citationkit.io/dashboard</span>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'Visibility Score', value: '72%', color: 'text-[#0ea5e9]' },
                  { label: 'Prompts', value: '8', color: 'text-[#e6edf3]' },
                  { label: 'Scans This Week', value: '24', color: 'text-[#e6edf3]' },
                  { label: 'Avg Position', value: '#3', color: 'text-emerald-400' },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="bg-[#0d1117] border border-[#30363d] rounded-lg p-3"
                  >
                    <p className="text-xs text-[#8b949e]">{card.label}</p>
                    <p className={`text-xl font-bold mt-1 ${card.color}`}>{card.value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg overflow-hidden">
                <div className="grid grid-cols-4 gap-0 border-b border-[#30363d] px-4 py-2">
                  {['Prompt', 'Engine', 'Found?', 'Position'].map((h) => (
                    <span key={h} className="text-xs text-[#8b949e] font-medium">
                      {h}
                    </span>
                  ))}
                </div>
                {[
                  { prompt: 'Best SaaS tools 2024', engine: 'ChatGPT', found: true, pos: '#2' },
                  { prompt: 'Top project management...', engine: 'Perplexity', found: true, pos: '#4' },
                  { prompt: 'Alternatives to Asana', engine: 'ChatGPT', found: false, pos: '—' },
                ].map((row, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-4 gap-0 px-4 py-2.5 border-b border-[#30363d] last:border-0"
                  >
                    <span className="text-xs text-[#e6edf3] truncate">{row.prompt}</span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded w-fit ${
                        row.engine === 'ChatGPT'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-purple-500/10 text-purple-400'
                      }`}
                    >
                      {row.engine}
                    </span>
                    <span className="text-sm">{row.found ? '✅' : '❌'}</span>
                    <span className="text-xs text-[#8b949e]">{row.pos}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-y border-[#30363d] bg-[#161b22]/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              {[
                { stat: '500+', label: 'Prompts tracked' },
                { stat: 'Weekly', label: 'Reports delivered' },
                { stat: '2-min', label: 'Setup time' },
                { stat: '$9/mo', label: 'Indie tier' },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-2xl font-bold text-[#0ea5e9]">{item.stat}</p>
                  <p className="text-sm text-[#8b949e] mt-1">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#e6edf3] mb-4">How It Works</h2>
            <p className="text-[#8b949e] max-w-xl mx-auto">
              Get your AI brand visibility score in three simple steps.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-14 h-14 rounded-full bg-[#0ea5e9] text-white font-black text-lg flex items-center justify-center mx-auto mb-5">
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold text-[#e6edf3] mb-2">{step.title}</h3>
                <p className="text-[#8b949e] text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-[#161b22]/30 border-y border-[#30363d]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
            <div className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#e6edf3] mb-4">
                Everything you need for AI visibility
              </h2>
              <p className="text-[#8b949e] max-w-xl mx-auto">
                CitationKit gives you a complete picture of your brand&apos;s presence across AI
                engines.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 hover:border-[#0ea5e9]/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#0ea5e9]/10 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#0ea5e9]" />
                  </div>
                  <h3 className="text-[#e6edf3] font-semibold mb-2">{title}</h3>
                  <p className="text-[#8b949e] text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#e6edf3] mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-[#8b949e]">No hidden fees. Cancel anytime.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-7 ${
                  plan.highlight
                    ? 'bg-[#0ea5e9]/5 border-[#0ea5e9] shadow-lg shadow-[#0ea5e9]/10'
                    : 'bg-[#161b22] border-[#30363d]'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-0.5 bg-[#0ea5e9] text-white text-xs font-bold rounded-full">
                      {plan.badge}
                    </span>
                  </div>
                )}
                <div className="mb-5">
                  <p className="text-[#e6edf3] font-bold text-lg">{plan.name}</p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-4xl font-black text-[#e6edf3]">{plan.price}</span>
                    <span className="text-[#8b949e] text-sm">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-2.5 flex-1 mb-7">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-[#8b949e]">
                      <Check className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`text-center py-2.5 px-5 rounded-xl text-sm font-bold transition-colors ${
                    plan.highlight
                      ? 'bg-[#0ea5e9] hover:bg-[#0284c7] text-white'
                      : 'border border-[#30363d] hover:border-[#8b949e] text-[#e6edf3]'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison table */}
        <section className="bg-[#161b22]/30 border-y border-[#30363d]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-[#e6edf3] mb-4">
                How we compare
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#30363d]">
                    <th className="text-left pb-4 text-sm font-semibold text-[#8b949e]">
                      Feature
                    </th>
                    <th className="pb-4 text-sm font-bold text-[#0ea5e9] text-center">
                      CitationKit
                    </th>
                    <th className="pb-4 text-sm font-semibold text-[#8b949e] text-center">
                      Wellows ($79)
                    </th>
                    <th className="pb-4 text-sm font-semibold text-[#8b949e] text-center">
                      Peec AI ($89)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#30363d]">
                  {comparisonRows.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 text-sm text-[#8b949e]">{row.feature}</td>
                      <td className="py-3 text-center">
                        {typeof row.ck === 'boolean' ? (
                          row.ck ? (
                            <span className="text-[#0ea5e9]">✓</span>
                          ) : (
                            <span className="text-[#30363d]">✕</span>
                          )
                        ) : (
                          <span className="text-sm font-bold text-[#0ea5e9]">{row.ck}</span>
                        )}
                      </td>
                      <td className="py-3 text-center">
                        {typeof row.wellows === 'boolean' ? (
                          row.wellows ? (
                            <span className="text-emerald-400">✓</span>
                          ) : (
                            <span className="text-[#30363d]">✕</span>
                          )
                        ) : (
                          <span className="text-sm text-[#8b949e]">{row.wellows}</span>
                        )}
                      </td>
                      <td className="py-3 text-center">
                        {typeof row.peec === 'boolean' ? (
                          row.peec ? (
                            <span className="text-emerald-400">✓</span>
                          ) : (
                            <span className="text-[#30363d]">✕</span>
                          )
                        ) : (
                          <span className="text-sm text-[#8b949e]">{row.peec}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#e6edf3] mb-4">Loved by builders</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-[#161b22] border border-[#30363d] rounded-xl p-6"
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-[#8b949e] text-sm leading-relaxed mb-5">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <p className="text-[#e6edf3] text-sm font-semibold">{t.name}</p>
                  <p className="text-[#8b949e] text-xs mt-0.5">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-gradient-to-b from-[#0ea5e9]/10 to-transparent border-t border-[#30363d]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
            <h2 className="text-3xl sm:text-4xl font-black text-[#e6edf3] mb-4">
              Start tracking your AI visibility today
            </h2>
            <p className="text-[#8b949e] text-lg mb-10 max-w-xl mx-auto">
              Know exactly when ChatGPT and Perplexity recommend your product. Free to start,
              no credit card required.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-10 py-4 bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-bold rounded-xl text-lg transition-colors"
            >
              Start Free — No Credit Card
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#30363d] bg-[#161b22]/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#0ea5e9]/20 flex items-center justify-center">
                  <Target className="w-4 h-4 text-[#0ea5e9]" />
                </div>
                <span className="text-[#e6edf3] font-semibold">CitationKit</span>
              </div>
              <nav className="flex flex-wrap items-center gap-5 text-sm text-[#8b949e]">
                <a href="#features" className="hover:text-[#e6edf3] transition-colors">
                  Features
                </a>
                <a href="#pricing" className="hover:text-[#e6edf3] transition-colors">
                  Pricing
                </a>
                <a href="#" className="hover:text-[#e6edf3] transition-colors">
                  Docs
                </a>
                <Link href="/login" className="hover:text-[#e6edf3] transition-colors">
                  Sign In
                </Link>
              </nav>
              <p className="text-xs text-[#8b949e]">
                &copy; {new Date().getFullYear()} CitationKit. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}
