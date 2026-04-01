'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Zap, Image, Youtube, ArrowRight, Sparkles,
  TrendingUp, Star, RefreshCw, Crown
} from 'lucide-react'
import PricingModal from '@/components/PricingModal'

interface UserData {
  credits: number
  plan: string
  planCredits: number
  dailyCredits: number
  name: string
  email: string
}

const tools = [
  {
    href: '/tools/image-gen',
    label: 'Image Generation',
    description: 'Create stunning AI images from text prompts',
    icon: Sparkles,
    cost: 10,
    gradient: 'from-violet-600 to-purple-700',
    shadow: 'shadow-purple-500/30',
  },
  {
    href: '/tools/youtube',
    label: 'YouTube Analyzer',
    description: 'Generate SEO tags and descriptions for videos',
    icon: Youtube,
    cost: 0,
    gradient: 'from-red-600 to-rose-700',
    shadow: 'shadow-red-500/30',
  },
]

function SuccessBanner() {
  const searchParams = useSearchParams()
  if (searchParams.get('success') !== 'true') return null
  return (
    <div className="bg-green-500/10 border border-green-500/30 text-green-300 px-5 py-4 rounded-2xl mb-6 flex items-center gap-3">
      <Star className="w-5 h-5 text-green-400 flex-shrink-0" />
      <div>
        <p className="font-semibold">Payment successful!</p>
        <p className="text-sm text-green-400">Your credits have been added to your account.</p>
      </div>
    </div>
  )
}

function DashboardContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [pricingOpen, setPricingOpen] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      setTimeout(fetchUserData, 2000)
    } else {
      fetchUserData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session])

  async function fetchUserData() {
    if (!session?.user?.email) return
    try {
      const res = await fetch('/api/user/credits')
      const data = await res.json()
      setUserData(data)
    } catch (e) {
      console.error(e)
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    await fetchUserData()
    setTimeout(() => setRefreshing(false), 500)
  }

  if (status === 'loading' || !userData) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const planConfig: Record<string, { label: string; color: string; gradient: string }> = {
    free: { label: 'Free', color: 'text-gray-400', gradient: 'from-gray-600 to-gray-700' },
    starter: { label: 'Starter', color: 'text-blue-400', gradient: 'from-blue-600 to-blue-700' },
    plus: { label: 'Plus', color: 'text-violet-400', gradient: 'from-violet-600 to-purple-700' },
    ultra: { label: 'Ultra', color: 'text-purple-400', gradient: 'from-purple-600 to-pink-600' },
    business: { label: 'Business', color: 'text-amber-400', gradient: 'from-amber-500 to-orange-600' },
  }

  const plan = planConfig[userData.plan] || planConfig.free

  return (
    <>
      <div className="min-h-screen pt-20 pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-black text-white">
                Welcome back, {userData.name?.split(' ')[0] || 'Creator'}! 👋
              </h1>
              <p className="text-gray-400 mt-1">{userData.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleRefresh}
                className={`btn-ghost p-2 ${refreshing ? 'animate-spin' : ''}`}
                title="Refresh credits"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button onClick={() => setPricingOpen(true)} className="btn-primary flex items-center gap-2">
                <Crown className="w-4 h-4" />
                Upgrade plan
              </button>
            </div>
          </div>

          {/* Success banner (inside Suspense) */}
          <Suspense fallback={null}>
            <SuccessBanner />
          </Suspense>

          {/* Credits & Plan cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {/* Credits card */}
            <div className="glass-card border border-white/10 p-6 rounded-2xl sm:col-span-2">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Available Credits</p>
                  <p className="text-5xl font-black text-white">
                    {userData.credits.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <Zap className="w-6 h-6 text-white" />
                </div>
              </div>

              {userData.plan === 'free' && (
                <div className="mt-2">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-400">Daily credits</span>
                    <span className="text-gray-300">{userData.dailyCredits}/250 remaining</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-violet-500 to-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (userData.dailyCredits / 250) * 100)}%` }}
                    />
                  </div>
                  <p className="text-gray-500 text-xs mt-2">Resets every 24 hours</p>
                </div>
              )}

              {userData.plan !== 'free' && (
                <div className="mt-2">
                  <p className="text-gray-400 text-sm">
                    Monthly plan credits:{' '}
                    <span className="text-white font-medium">{userData.planCredits.toLocaleString()} remaining</span>
                  </p>
                </div>
              )}
            </div>

            {/* Plan card */}
            <div className="glass-card border border-white/10 p-6 rounded-2xl">
              <p className="text-gray-400 text-sm mb-2">Current Plan</p>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${plan.gradient} flex items-center justify-center mb-3 shadow-lg`}>
                <Crown className="w-5 h-5 text-white" />
              </div>
              <p className={`text-2xl font-black ${plan.color} mb-3`}>{plan.label}</p>
              {userData.plan === 'free' ? (
                <button
                  onClick={() => setPricingOpen(true)}
                  className="btn-primary w-full text-sm py-2.5 flex items-center justify-center gap-2"
                >
                  <TrendingUp className="w-4 h-4" />
                  Upgrade
                </button>
              ) : (
                <p className="text-gray-500 text-xs">Premium member</p>
              )}
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Image Generation', cost: 10, icon: Sparkles },
              { label: 'Multi-Angle', cost: 40, icon: Image },
              { label: 'Upscaling', cost: 5, icon: TrendingUp },
              { label: 'Skin Enhance', cost: 8, icon: Star },
            ].map((item) => (
              <div key={item.label} className="glass-card border border-white/5 p-4 rounded-xl">
                <item.icon className="w-4 h-4 text-purple-400 mb-2" />
                <p className="text-white text-xs font-medium mb-1">{item.label}</p>
                <div className="credit-badge text-xs">
                  <Zap className="w-2.5 h-2.5" />
                  {item.cost} credits
                </div>
              </div>
            ))}
          </div>

          {/* Tools */}
          <h2 className="text-xl font-bold text-white mb-4">AI Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {tools.map((tool) => (
              <Link key={tool.href} href={tool.href} className="tool-card group">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center mb-4 shadow-lg ${tool.shadow} group-hover:scale-110 transition-transform`}>
                  <tool.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{tool.label}</h3>
                <p className="text-gray-400 text-sm mb-4">{tool.description}</p>
                <div className="flex items-center justify-between">
                  {tool.cost > 0 ? (
                    <div className="credit-badge">
                      <Zap className="w-3 h-3" />
                      {tool.cost} credits
                    </div>
                  ) : (
                    <div className="bg-green-500/20 border border-green-500/30 text-green-300 text-sm font-medium px-3 py-1 rounded-full">
                      Free
                    </div>
                  )}
                  <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/gallery"
              className="glass-card border border-white/10 p-5 rounded-2xl hover:border-purple-500/40 transition-all flex items-center gap-4 group"
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                <Image className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-white font-semibold">My Gallery</p>
                <p className="text-gray-500 text-sm">View all your generated images</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all ml-auto" />
            </Link>

            <button
              onClick={() => setPricingOpen(true)}
              className="glass-card border border-white/10 p-5 rounded-2xl hover:border-purple-500/40 transition-all flex items-center gap-4 group text-left w-full"
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                <Zap className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-white font-semibold">Buy Credits</p>
                <p className="text-gray-500 text-sm">Top up your credit balance</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all ml-auto" />
            </button>
          </div>
        </div>
      </div>

      <PricingModal isOpen={pricingOpen} onClose={() => setPricingOpen(false)} />
    </>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}
