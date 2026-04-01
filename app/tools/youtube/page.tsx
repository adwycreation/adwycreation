'use client'

import { useSession } from 'next-auth/react'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Youtube, Search, Copy, Check, Tag, FileText, Lightbulb, ExternalLink } from 'lucide-react'
import clsx from 'clsx'

interface VideoAnalysis {
  videoId: string
  title: string
  channel: string
  thumbnailUrl: string
  tags: string[]
  description: string
  tips: string[]
}

export default function YouTubePage() {
  const { data: session } = useSession()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  async function handleAnalyze() {
    if (!url.trim()) {
      setError('Please enter a YouTube URL')
      return
    }
    setLoading(true)
    setError('')
    setAnalysis(null)

    try {
      const res = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Analysis failed')
        return
      }

      setAnalysis(data)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function copyToClipboard(text: string, id: string) {
    await navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const exampleUrls = [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/jNQXAC9IVRw',
  ]

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center shadow-lg shadow-red-500/30">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-black text-white">YouTube SEO Analyzer</h1>
          </div>
          <p className="text-gray-400">
            Paste any YouTube video URL and get AI-generated SEO tags, description, and growth tips.{' '}
            <span className="text-green-400 font-medium">Free to use.</span>
          </p>
        </div>

        {/* Input */}
        <div className="glass-card border border-white/10 p-6 rounded-2xl mb-6">
          <label className="block text-sm font-semibold text-white mb-3">
            YouTube Video URL
          </label>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                placeholder="https://www.youtube.com/watch?v=..."
                className="input-field pl-10"
              />
            </div>
            <button
              onClick={handleAnalyze}
              disabled={loading || !url.trim()}
              className={clsx(
                'btn-primary flex items-center gap-2 px-5 whitespace-nowrap',
                (loading || !url.trim()) && 'opacity-50 cursor-not-allowed'
              )}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <span className="text-gray-600 text-xs">Try:</span>
            {exampleUrls.map((u) => (
              <button
                key={u}
                onClick={() => setUrl(u)}
                className="text-xs text-gray-500 hover:text-purple-400 transition-colors underline underline-offset-2"
              >
                {u.substring(0, 40)}...
              </button>
            ))}
          </div>

          {!session && (
            <div className="mt-4 bg-purple-500/10 border border-purple-500/20 rounded-xl px-4 py-3 text-sm text-purple-300">
              <Link href="/signup" className="font-semibold hover:text-purple-200 underline">
                Sign up
              </Link>{' '}
              to save your analysis and access all AI tools.
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4">
            {[200, 120, 160].map((h, i) => (
              <div key={i} className={`shimmer rounded-2xl border border-white/5`} style={{ height: h }} />
            ))}
          </div>
        )}

        {/* Analysis results */}
        {!loading && analysis && (
          <div className="space-y-5">
            {/* Video info */}
            <div className="glass-card border border-white/10 p-5 rounded-2xl flex gap-5 flex-col sm:flex-row">
              <div className="relative w-full sm:w-48 h-36 rounded-xl overflow-hidden flex-shrink-0 bg-gray-800">
                <Image
                  src={analysis.thumbnailUrl}
                  alt={analysis.title}
                  fill
                  className="object-cover"
                  sizes="192px"
                  onError={(e) => {
                    // Fallback to standard quality if maxres not available
                    const img = e.target as HTMLImageElement
                    img.src = `https://img.youtube.com/vi/${analysis.videoId}/hqdefault.jpg`
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-white font-bold text-lg leading-snug mb-2 line-clamp-2">
                  {analysis.title}
                </h2>
                <p className="text-gray-400 text-sm mb-3">{analysis.channel}</p>
                <a
                  href={`https://www.youtube.com/watch?v=${analysis.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-red-400 hover:text-red-300 text-sm transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open on YouTube
                </a>
              </div>
            </div>

            {/* Tags */}
            <div className="glass-card border border-white/10 p-5 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-purple-400" />
                  <h3 className="font-bold text-white">SEO Tags</h3>
                  <span className="text-gray-500 text-xs">({analysis.tags.length} tags)</span>
                </div>
                <button
                  onClick={() => copyToClipboard(analysis.tags.join(', '), 'tags')}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10"
                >
                  {copied === 'tags' ? (
                    <>
                      <Check className="w-3 h-3 text-green-400" />
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy all
                    </>
                  )}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.tags.map((tag, i) => (
                  <button
                    key={i}
                    onClick={() => copyToClipboard(tag, `tag-${i}`)}
                    className={clsx(
                      'px-3 py-1 rounded-full text-sm border transition-all',
                      copied === `tag-${i}`
                        ? 'border-green-500 bg-green-500/10 text-green-300'
                        : 'border-purple-500/30 bg-purple-500/10 text-purple-300 hover:border-purple-400 hover:bg-purple-500/20'
                    )}
                  >
                    {copied === `tag-${i}` ? <Check className="w-3 h-3 inline" /> : '#'}{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="glass-card border border-white/10 p-5 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <h3 className="font-bold text-white">Optimized Description</h3>
                </div>
                <button
                  onClick={() => copyToClipboard(analysis.description, 'desc')}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10"
                >
                  {copied === 'desc' ? (
                    <>
                      <Check className="w-3 h-3 text-green-400" />
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {analysis.description}
                </p>
              </div>
            </div>

            {/* Tips */}
            <div className="glass-card border border-white/10 p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-white">SEO Growth Tips</h3>
              </div>
              <div className="space-y-3">
                {analysis.tips.map((tip, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center flex-shrink-0 text-amber-400 text-xs font-bold">
                      {i + 1}
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Analyze another */}
            <div className="text-center pt-2">
              <button
                onClick={() => { setAnalysis(null); setUrl('') }}
                className="btn-ghost text-sm"
              >
                ← Analyze another video
              </button>
            </div>
          </div>
        )}

        {/* Info cards */}
        {!analysis && !loading && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
            {[
              {
                icon: Tag,
                title: 'Smart Tags',
                desc: 'Get 15 SEO-optimized tags mixing short-tail and long-tail keywords',
                color: 'text-purple-400',
              },
              {
                icon: FileText,
                title: 'AI Description',
                desc: '200-word optimized description designed to boost search ranking',
                color: 'text-cyan-400',
              },
              {
                icon: Lightbulb,
                title: 'Expert Tips',
                desc: '5 personalized SEO tips to grow your channel faster',
                color: 'text-amber-400',
              },
            ].map((item) => (
              <div key={item.title} className="glass-card border border-white/5 p-5 rounded-2xl text-center">
                <item.icon className={`w-7 h-7 ${item.color} mx-auto mb-3`} />
                <h4 className="font-semibold text-white mb-2 text-sm">{item.title}</h4>
                <p className="text-gray-500 text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
