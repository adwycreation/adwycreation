'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { X, Zap, Check, Star } from 'lucide-react'
import clsx from 'clsx'

interface Plan {
  id: string
  name: string
  price: number
  credits: number
  features: string[]
  popular?: boolean
  color: string
}

const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    credits: 250,
    color: 'from-gray-600 to-gray-700',
    features: [
      '250 credits/day (auto-reset)',
      '50 signup bonus credits',
      'Image generation (10 credits)',
      'YouTube analyzer',
      'Basic gallery storage',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 9,
    credits: 1000,
    color: 'from-blue-600 to-blue-700',
    features: [
      '1,000 credits/month',
      'All free features',
      'Multi-angle generation',
      'Image upscaling',
      'Priority support',
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    price: 29,
    credits: 5000,
    color: 'from-violet-600 to-purple-700',
    features: [
      '5,000 credits/month',
      'All Starter features',
      'Skin enhancement tool',
      'Batch processing',
      'API access (coming soon)',
    ],
  },
  {
    id: 'ultra',
    name: 'Ultra',
    price: 79,
    credits: 12000,
    color: 'from-purple-600 to-pink-600',
    popular: true,
    features: [
      '12,000 credits/month',
      'All Plus features',
      'Commercial license',
      'Team collaboration',
      'Custom integrations',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 199,
    credits: 25000,
    color: 'from-amber-500 to-orange-600',
    features: [
      '25,000 credits/month',
      'All Ultra features',
      'Dedicated support',
      'SLA guarantee',
      'Custom model fine-tuning',
    ],
  },
]

const creditPacks = [
  { id: '500', credits: 500, price: 4.99, label: '500 Credits' },
  { id: '1000', credits: 1000, price: 8.99, label: '1,000 Credits' },
  { id: '5000', credits: 5000, price: 39.99, label: '5,000 Credits' },
]

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function PricingModal({ isOpen, onClose }: Props) {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [tab, setTab] = useState<'plans' | 'credits'>('plans')

  if (!isOpen) return null

  async function handlePlanCheckout(planId: string) {
    if (!session) {
      router.push('/signup')
      onClose()
      return
    }
    setLoading(planId)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'plan', plan: planId }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(null)
    }
  }

  async function handleCreditsCheckout(packId: string) {
    if (!session) {
      router.push('/signup')
      onClose()
      return
    }
    setLoading(`credits-${packId}`)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'credits', creditsPackage: packId }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto glass-card border border-white/20 shadow-2xl shadow-black/50 rounded-3xl">
        {/* Header */}
        <div className="sticky top-0 bg-gray-950/90 backdrop-blur-xl border-b border-white/10 p-6 flex items-center justify-between rounded-t-3xl z-10">
          <div>
            <h2 className="text-2xl font-bold text-white">Choose Your Plan</h2>
            <p className="text-gray-400 text-sm mt-1">
              Unlock the full power of AI Studio
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="p-6 pb-0">
          <div className="flex gap-1 bg-white/5 p-1 rounded-xl w-fit">
            <button
              onClick={() => setTab('plans')}
              className={clsx(
                'px-5 py-2 rounded-lg text-sm font-medium transition-all',
                tab === 'plans'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              Monthly Plans
            </button>
            <button
              onClick={() => setTab('credits')}
              className={clsx(
                'px-5 py-2 rounded-lg text-sm font-medium transition-all',
                tab === 'credits'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              Credit Packs
            </button>
          </div>
        </div>

        <div className="p-6">
          {tab === 'plans' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={clsx(
                    'relative rounded-2xl border p-5 transition-all duration-300 flex flex-col',
                    plan.popular
                      ? 'border-purple-500 bg-purple-500/10 shadow-xl shadow-purple-500/20'
                      : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                  )}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <div className="flex items-center gap-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                        <Star className="w-3 h-3" fill="currentColor" />
                        MOST POPULAR
                      </div>
                    </div>
                  )}

                  {/* Plan header */}
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-4 shadow-lg`}>
                    <Zap className="w-5 h-5 text-white" />
                  </div>

                  <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                  <div className="mb-1">
                    <span className="text-3xl font-black text-white">${plan.price}</span>
                    {plan.price > 0 && <span className="text-gray-400 text-sm">/mo</span>}
                  </div>
                  <p className="text-purple-400 text-sm font-medium mb-4">
                    {plan.id === 'free'
                      ? '250 credits/day'
                      : `${plan.credits.toLocaleString()} credits/mo`}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2 mb-6 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                        <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {plan.id === 'free' ? (
                    <button
                      onClick={onClose}
                      className="w-full btn-secondary text-sm py-2.5 text-center"
                    >
                      Current plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePlanCheckout(plan.id)}
                      disabled={loading === plan.id}
                      className={clsx(
                        'w-full font-semibold text-sm py-2.5 rounded-xl transition-all duration-200',
                        plan.popular
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/30 hover:scale-105'
                          : 'btn-primary',
                        loading === plan.id && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      {loading === plan.id ? 'Loading...' : `Get ${plan.name}`}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'credits' && (
            <div className="max-w-2xl mx-auto">
              <p className="text-gray-400 text-center mb-8">
                One-time credit purchases. Credits never expire.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {creditPacks.map((pack) => (
                  <div
                    key={pack.id}
                    className="glass-card-hover p-6 rounded-2xl text-center border border-white/10"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/30">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">{pack.label}</h3>
                    <p className="text-3xl font-black text-white mb-1">
                      ${pack.price}
                    </p>
                    <p className="text-gray-500 text-xs mb-6">
                      ${(pack.price / pack.credits * 100).toFixed(2)}¢ per credit
                    </p>
                    <button
                      onClick={() => handleCreditsCheckout(pack.id)}
                      disabled={loading === `credits-${pack.id}`}
                      className={clsx(
                        'w-full btn-primary text-sm py-2.5',
                        loading === `credits-${pack.id}` && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      {loading === `credits-${pack.id}` ? 'Loading...' : 'Buy Now'}
                    </button>
                  </div>
                ))}
              </div>

              {/* Credit cost table */}
              <div className="mt-10 glass-card p-6 rounded-2xl">
                <h4 className="text-white font-semibold mb-4">Credit Costs</h4>
                <div className="space-y-3">
                  {[
                    { tool: 'Image Generation (DALL·E 3)', cost: 10 },
                    { tool: 'Multi-Angle Views (4 images)', cost: 40 },
                    { tool: 'AI Upscaling', cost: 5 },
                    { tool: 'Skin Enhancement', cost: 8 },
                  ].map((item) => (
                    <div key={item.tool} className="flex items-center justify-between">
                      <span className="text-gray-300 text-sm">{item.tool}</span>
                      <div className="credit-badge">
                        <Zap className="w-3 h-3" />
                        {item.cost} credits
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
