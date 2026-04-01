'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import { Zap, Menu, X, ChevronDown, LogOut, LayoutDashboard, Image, Youtube, Sparkles } from 'lucide-react'
import PricingModal from './PricingModal'

export default function Navbar() {
  const { data: session, status } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [pricingOpen, setPricingOpen] = useState(false)
  const [credits, setCredits] = useState<number | null>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (session?.user?.email) {
      fetch('/api/user/credits')
        .then((r) => r.json())
        .then((d) => setCredits(d.credits ?? null))
        .catch(console.error)
    }
  }, [session])

  const tools = [
    { href: '/tools/image-gen', label: 'Image Generation', icon: Image, cost: '10 credits' },
    { href: '/tools/youtube', label: 'YouTube Analyzer', icon: Youtube, cost: 'Free' },
  ]

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-gray-950/90 backdrop-blur-xl border-b border-white/10 shadow-2xl' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-shadow">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold gradient-text">AI Studio</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {/* Tools dropdown */}
              <div className="relative">
                <button
                  onClick={() => setToolsOpen(!toolsOpen)}
                  className="btn-ghost flex items-center gap-1.5 text-sm"
                >
                  Tools
                  <ChevronDown className={`w-4 h-4 transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
                </button>
                {toolsOpen && (
                  <div className="absolute top-full left-0 mt-2 w-64 glass-card border border-white/20 shadow-2xl shadow-black/50 py-2 rounded-2xl">
                    {tools.map((tool) => (
                      <Link
                        key={tool.href}
                        href={tool.href}
                        onClick={() => setToolsOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors group"
                      >
                        <tool.icon className="w-4 h-4 text-purple-400 group-hover:text-purple-300" />
                        <div>
                          <p className="text-sm font-medium text-white">{tool.label}</p>
                          <p className="text-xs text-gray-500">{tool.cost}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setPricingOpen(true)}
                className="btn-ghost text-sm"
              >
                Pricing
              </button>

              {status === 'authenticated' ? (
                <>
                  <Link href="/gallery" className="btn-ghost text-sm">
                    Gallery
                  </Link>
                  <Link href="/dashboard" className="btn-ghost text-sm">
                    Dashboard
                  </Link>

                  {credits !== null && (
                    <div className="credit-badge ml-2">
                      <Zap className="w-3 h-3" />
                      <span>{credits.toLocaleString()}</span>
                    </div>
                  )}

                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="btn-ghost text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-1.5 ml-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2 ml-2">
                  <Link href="/login" className="btn-ghost text-sm">
                    Sign in
                  </Link>
                  <Link href="/signup" className="btn-primary text-sm px-4 py-2">
                    Get started free
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden btn-ghost p-2"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-gray-950/95 backdrop-blur-xl">
            <div className="px-4 py-4 space-y-1">
              {tools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <tool.icon className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-white">{tool.label}</span>
                  <span className="ml-auto text-xs text-gray-500">{tool.cost}</span>
                </Link>
              ))}

              <button
                onClick={() => { setPricingOpen(true); setMobileOpen(false) }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/10 transition-colors text-left"
              >
                <span className="text-sm text-white">Pricing</span>
              </button>

              {status === 'authenticated' ? (
                <>
                  <Link
                    href="/gallery"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <Image className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-white">Gallery</span>
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-white">Dashboard</span>
                  </Link>
                  {credits !== null && (
                    <div className="px-3 py-2">
                      <div className="credit-badge">
                        <Zap className="w-3 h-3" />
                        <span>{credits.toLocaleString()} credits</span>
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-red-500/10 transition-colors text-left text-red-400"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Sign out</span>
                  </button>
                </>
              ) : (
                <div className="pt-2 space-y-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full btn-secondary text-center text-sm"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full btn-primary text-center text-sm"
                  >
                    Get started free
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      <PricingModal isOpen={pricingOpen} onClose={() => setPricingOpen(false)} />
    </>
  )
}
