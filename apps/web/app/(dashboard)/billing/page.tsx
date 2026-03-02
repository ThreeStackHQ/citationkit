import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { subscriptions } from '@citationkit/db'
import { eq } from 'drizzle-orm'

const plans = [
  {
    tier: 'free',
    name: 'Free',
    price: '$0',
    features: ['2 prompts', '2 engines (ChatGPT + Perplexity)', 'Weekly digest'],
  },
  {
    tier: 'indie',
    name: 'Indie',
    price: '$19/mo',
    features: ['10 prompts', '2 engines', 'Weekly digest', 'Priority support'],
  },
  {
    tier: 'pro',
    name: 'Pro',
    price: '$49/mo',
    features: ['50 prompts', '2 engines', 'Daily scans', 'Analytics dashboard', 'Priority support'],
  },
]

export default async function BillingPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, session.user.id))
    .limit(1)

  const currentTier = sub?.tier ?? 'free'

  return (
    <div className="min-h-screen bg-[#0d1117] p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#e6edf3]">Billing</h1>
          <p className="text-[#8b949e] mt-1">
            Current plan:{' '}
            <span className="text-teal-400 font-semibold capitalize">{currentTier}</span>
          </p>
          {sub?.currentPeriodEnd && (
            <p className="text-[#8b949e] text-sm mt-1">
              Renews on {new Date(sub.currentPeriodEnd).toLocaleDateString()}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.tier}
              className={`bg-[#161b22] border rounded-xl p-6 ${
                currentTier === plan.tier
                  ? 'border-teal-500'
                  : 'border-[#30363d]'
              }`}
            >
              {currentTier === plan.tier && (
                <span className="text-xs font-semibold text-teal-400 bg-teal-900/30 px-2 py-0.5 rounded-full mb-3 inline-block">
                  Current plan
                </span>
              )}
              <h2 className="text-xl font-bold text-[#e6edf3]">{plan.name}</h2>
              <p className="text-2xl font-bold text-teal-400 mt-2">{plan.price}</p>
              <ul className="mt-4 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-[#8b949e]">
                    <span className="text-teal-400">✓</span> {feature}
                  </li>
                ))}
              </ul>

              {plan.tier !== 'free' && currentTier !== plan.tier && (
                <UpgradeButton tier={plan.tier as 'indie' | 'pro'} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function UpgradeButton({ tier }: { tier: 'indie' | 'pro' }) {
  return (
    <form
      action={`/api/stripe/checkout`}
      method="POST"
      className="mt-6"
    >
      <input type="hidden" name="tier" value={tier} />
      <button
        type="submit"
        className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-lg transition-colors text-sm"
      >
        Upgrade to {tier.charAt(0).toUpperCase() + tier.slice(1)}
      </button>
    </form>
  )
}
