import Link from 'next/link'
import { Sparkles, Zap, Image, Youtube, ArrowRight, Star, Check, Shield, Clock } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(124,58,237,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(124,58,237,0.05)_1px,transparent_1px)] bg-[size:60px_60px]" />

        <div className="max-w-6xl mx-auto text-center relative">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/30 text-purple-300 text-sm font-medium px-4 py-2 rounded-full mb-8">
            <Sparkles className="w-4 h-4" />
            Powered by DALL·E 3 & Replicate AI
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
            Create stunning visuals
            <br />
            <span className="gradient-text">with AI magic</span>
          </h1>

          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Generate images, create multi-angle views, upscale to 4K, and enhance skin—all
            powered by cutting-edge AI. Start free with 300 credits.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="btn-primary flex items-center gap-2 text-base px-8 py-4 animate-glow-pulse"
            >
              <Zap className="w-5 h-5" />
              Start creating for free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/tools/image-gen" className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
              <Image className="w-5 h-5" />
              Try the demo
            </Link>
          </div>

          <p className="text-gray-500 text-sm mt-5">
            No credit card required · 300 free credits on signup
          </p>

          {/* Hero image placeholder / demo grid */}
          <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {[
              'A futuristic cityscape at night',
              'Abstract digital art',
              'A serene mountain landscape',
              'Portrait in studio lighting',
            ].map((label, i) => (
              <div
                key={i}
                className="aspect-square rounded-2xl bg-gradient-to-br from-purple-900/40 via-violet-900/30 to-indigo-900/40 border border-white/10 flex items-center justify-center group hover:border-purple-500/50 transition-all duration-300 hover:scale-105"
              >
                <div className="text-center px-3">
                  <Sparkles className="w-6 h-6 text-purple-400 mx-auto mb-2 group-hover:text-purple-300" />
                  <p className="text-gray-500 text-xs group-hover:text-gray-400 transition-colors">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '1M+', label: 'Images Generated' },
              { value: '50K+', label: 'Happy Creators' },
              { value: '99.9%', label: 'Uptime SLA' },
              { value: '< 10s', label: 'Generation Time' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-black gradient-text mb-1">{stat.value}</p>
                <p className="text-gray-500 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features / Tools */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title">Every AI tool you need</h2>
            <p className="section-subtitle">
              From text-to-image to professional enhancement — we&apos;ve got your creative workflow covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Image Generation - full width feel */}
            <div className="tool-card md:col-span-2 lg:col-span-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center mb-5 shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">AI Image Generation</h3>
              <p className="text-gray-400 mb-4">
                Generate photorealistic or artistic images from text descriptions using DALL·E 3.
                Up to 4 images per prompt with multiple size options.
              </p>
              <div className="flex items-center gap-3">
                <div className="credit-badge">
                  <Zap className="w-3 h-3" />
                  10 credits
                </div>
                <Link href="/tools/image-gen" className="text-purple-400 hover:text-purple-300 text-sm font-medium flex items-center gap-1 transition-colors">
                  Try it <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            <div className="tool-card">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center mb-5 shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/50 transition-all">
                <Image className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Multi-Angle Views</h3>
              <p className="text-gray-400 mb-4">
                Generate 4 consistent views of any subject — front, side, back and 3/4 angle. Perfect for product photography and 3D previews.
              </p>
              <div className="flex items-center gap-3">
                <div className="credit-badge">
                  <Zap className="w-3 h-3" />
                  40 credits
                </div>
              </div>
            </div>

            <div className="tool-card">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-500/50 transition-all">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">4K AI Upscaling</h3>
              <p className="text-gray-400 mb-4">
                Upscale any image up to 4× its original size with Real-ESRGAN. Crystal-clear results with preserved details and reduced artifacts.
              </p>
              <div className="flex items-center gap-3">
                <div className="credit-badge">
                  <Zap className="w-3 h-3" />
                  5 credits
                </div>
              </div>
            </div>

            <div className="tool-card">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-600 to-rose-700 flex items-center justify-center mb-5 shadow-lg shadow-pink-500/30 group-hover:shadow-pink-500/50 transition-all">
                <Star className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Skin Enhancer</h3>
              <p className="text-gray-400 mb-4">
                Professional-grade skin retouching and face enhancement. Smooth skin, fix blemishes, and improve overall complexion with AI.
              </p>
              <div className="flex items-center gap-3">
                <div className="credit-badge">
                  <Zap className="w-3 h-3" />
                  8 credits
                </div>
              </div>
            </div>

            <div className="tool-card">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center mb-5 shadow-lg shadow-red-500/30 group-hover:shadow-red-500/50 transition-all">
                <Youtube className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">YouTube Analyzer</h3>
              <p className="text-gray-400 mb-4">
                Paste any YouTube URL and get AI-generated SEO tags, an optimized description, and expert tips to grow your channel.
              </p>
              <div className="flex items-center gap-3">
                <div className="bg-green-500/20 border border-green-500/30 text-green-300 text-sm font-medium px-3 py-1 rounded-full">
                  Free
                </div>
                <Link href="/tools/youtube" className="text-purple-400 hover:text-purple-300 text-sm font-medium flex items-center gap-1 transition-colors">
                  Try it <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section className="py-24 px-4 bg-white/[0.02]">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="section-title">Simple, transparent pricing</h2>
          <p className="section-subtitle">
            Start free. Scale as you grow. No hidden fees.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Free', price: 0, credits: '250/day', color: 'from-gray-600 to-gray-700' },
              { name: 'Starter', price: 9, credits: '1,000/mo', color: 'from-blue-600 to-blue-700' },
              { name: 'Plus', price: 29, credits: '5,000/mo', color: 'from-violet-600 to-purple-700' },
              { name: 'Ultra', price: 79, credits: '12,000/mo', color: 'from-purple-600 to-pink-600', popular: true },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`glass-card p-6 rounded-2xl border text-left relative ${
                  plan.popular ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-white/10'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-4">
                    <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      POPULAR
                    </span>
                  </div>
                )}
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-4`}>
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-white mb-1">{plan.name}</h3>
                <p className="text-2xl font-black text-white">
                  ${plan.price}
                  {plan.price > 0 && <span className="text-sm font-normal text-gray-400">/mo</span>}
                </p>
                <p className="text-purple-400 text-sm mt-1">{plan.credits} credits</p>
              </div>
            ))}
          </div>

          <Link href="/signup" className="btn-primary inline-flex items-center gap-2 mt-10 px-8 py-4 text-base">
            <Zap className="w-5 h-5" />
            Start free — 300 credits on signup
          </Link>
        </div>
      </section>

      {/* Trust / Social proof */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: 'Enterprise Security',
                desc: 'Your images are private by default. We never train on your data.',
                color: 'text-blue-400',
              },
              {
                icon: Clock,
                title: 'Lightning Fast',
                desc: 'Most images generate in under 10 seconds with our optimized pipeline.',
                color: 'text-emerald-400',
              },
              {
                icon: Star,
                title: '5-Star Support',
                desc: 'Our team responds within 24 hours. Premium plans get priority support.',
                color: 'text-amber-400',
              },
            ].map((item) => (
              <div key={item.title} className="glass-card p-6 rounded-2xl text-center border border-white/10">
                <item.icon className={`w-8 h-8 ${item.color} mx-auto mb-4`} />
                <h3 className="font-bold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass-card border border-purple-500/30 p-12 rounded-3xl shadow-2xl shadow-purple-500/10">
            <Sparkles className="w-12 h-12 text-purple-400 mx-auto mb-6" />
            <h2 className="text-4xl font-black text-white mb-4">
              Ready to create something amazing?
            </h2>
            <p className="text-gray-400 mb-8">
              Join thousands of creators using AI Studio to bring their visions to life.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup" className="btn-primary flex items-center gap-2 px-8 py-4 text-base">
                <Zap className="w-5 h-5" />
                Get 300 free credits
              </Link>
              <Link href="/login" className="btn-secondary px-8 py-4 text-base">
                Sign in
              </Link>
            </div>
            <div className="flex items-center justify-center gap-6 mt-6 text-gray-500 text-sm">
              {['No credit card required', 'Cancel anytime', '300 free credits'].map((t, i) => (
                <span key={i} className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-green-500" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold gradient-text">AI Studio</span>
            </div>
            <div className="flex items-center gap-6 text-gray-500 text-sm">
              <Link href="/login" className="hover:text-white transition-colors">Sign in</Link>
              <Link href="/signup" className="hover:text-white transition-colors">Sign up</Link>
              <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            </div>
            <p className="text-gray-600 text-sm">
              © {new Date().getFullYear()} AI Studio. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
