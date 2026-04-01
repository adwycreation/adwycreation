'use client'

import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Sparkles, Zap, Download, Settings2, ChevronDown,
  Lock, Globe, ImageIcon
} from 'lucide-react'
import clsx from 'clsx'

interface GeneratedImage {
  url: string
  id: string
}

const SIZE_OPTIONS = [
  { value: '1024x1024', label: 'Square (1024×1024)', aspect: 'aspect-square' },
  { value: '1792x1024', label: 'Landscape (1792×1024)', aspect: 'aspect-video' },
  { value: '1024x1792', label: 'Portrait (1024×1792)', aspect: 'aspect-[9/16]' },
]

const COUNT_OPTIONS = [1, 2, 3, 4]

export default function ImageGenPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [prompt, setPrompt] = useState('')
  const [size, setSize] = useState('1024x1024')
  const [count, setCount] = useState(1)
  const [privateMode, setPrivateMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [images, setImages] = useState<GeneratedImage[]>([])
  const [credits, setCredits] = useState<number | null>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const CREDIT_COST = 10 * count

  const examplePrompts = [
    'A mystical forest at twilight with glowing mushrooms and fairy lights',
    'Futuristic Tokyo skyline at night, neon reflections in rain puddles',
    'Portrait of a cyberpunk character with holographic tattoos, cinematic lighting',
    'Abstract ocean waves made of aurora borealis colors',
    'Ancient Roman bathhouse reimagined as a luxury modern spa',
  ]

  async function handleGenerate() {
    if (!session) {
      router.push('/login')
      return
    }
    if (!prompt.trim()) {
      setError('Please enter a prompt')
      return
    }
    setLoading(true)
    setError('')
    setImages([])

    try {
      const res = await fetch('/api/generate/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), size, count, privateMode }),
      })
      const data = await res.json()

      if (!res.ok) {
        if (res.status === 402) {
          setError(`Not enough credits. You have ${data.credits} credits but need ${CREDIT_COST}.`)
        } else {
          setError(data.error || 'Generation failed')
        }
        return
      }

      setImages(data.images || [])
      setCredits(data.creditsRemaining)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleDownload(url: string, id: string) {
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-studio-${id}.jpg`
    a.target = '_blank'
    a.click()
  }

  const currentSize = SIZE_OPTIONS.find((s) => s.value === size)

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-black text-white">Image Generation</h1>
          </div>
          <p className="text-gray-400">
            Create stunning images from text prompts using DALL·E 3.{' '}
            <span className="text-purple-400">{CREDIT_COST} credits</span> per generation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Prompt */}
            <div className="glass-card border border-white/10 p-5 rounded-2xl">
              <label className="block text-sm font-semibold text-white mb-2">
                Describe your image
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A breathtaking sunset over mountain peaks, dramatic clouds, golden hour, photorealistic..."
                rows={5}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all duration-200 resize-none text-sm"
              />
              <p className="text-gray-600 text-xs mt-1.5">{prompt.length}/4000</p>

              {/* Example prompts */}
              <div className="mt-3">
                <p className="text-gray-500 text-xs mb-2">Example prompts:</p>
                <div className="space-y-1.5">
                  {examplePrompts.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPrompt(p)}
                      className="w-full text-left text-xs text-gray-500 hover:text-gray-300 hover:bg-white/5 px-2 py-1.5 rounded-lg transition-colors line-clamp-1"
                    >
                      → {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Count */}
            <div className="glass-card border border-white/10 p-5 rounded-2xl">
              <label className="block text-sm font-semibold text-white mb-3">
                Number of images
              </label>
              <div className="grid grid-cols-4 gap-2">
                {COUNT_OPTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => setCount(n)}
                    className={clsx(
                      'py-2 rounded-xl text-sm font-bold transition-all',
                      count === n
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced */}
            <div className="glass-card border border-white/10 rounded-2xl overflow-hidden">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full flex items-center justify-between p-5 text-white hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-semibold">Advanced options</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
              </button>

              {showAdvanced && (
                <div className="px-5 pb-5 space-y-4 border-t border-white/5">
                  {/* Size */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-2 mt-4">Image size</label>
                    <div className="space-y-2">
                      {SIZE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setSize(opt.value)}
                          className={clsx(
                            'w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all border',
                            size === opt.value
                              ? 'border-purple-500 bg-purple-500/10 text-white'
                              : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white'
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Private mode */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {privateMode ? <Lock className="w-4 h-4 text-purple-400" /> : <Globe className="w-4 h-4 text-gray-400" />}
                      <span className="text-sm text-gray-300">Private mode</span>
                    </div>
                    <button
                      onClick={() => setPrivateMode(!privateMode)}
                      className={clsx(
                        'w-11 h-6 rounded-full transition-colors relative',
                        privateMode ? 'bg-purple-600' : 'bg-white/10'
                      )}
                    >
                      <span
                        className={clsx(
                          'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform',
                          privateMode ? 'translate-x-5' : 'translate-x-0.5'
                        )}
                      />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Credits indicator */}
            {session && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Cost:</span>
                <div className="credit-badge">
                  <Zap className="w-3 h-3" />
                  {CREDIT_COST} credits
                </div>
              </div>
            )}

            {credits !== null && (
              <p className="text-gray-500 text-xs text-right">
                Remaining after: {Math.max(0, credits).toLocaleString()} credits
              </p>
            )}

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className={clsx(
                'btn-primary w-full py-4 flex items-center justify-center gap-2 text-base',
                (loading || !prompt.trim()) && 'opacity-50 cursor-not-allowed'
              )}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate {count > 1 ? `${count} images` : 'image'}
                </>
              )}
            </button>

            {!session && (
              <p className="text-center text-gray-500 text-sm">
                <Link href="/signup" className="text-purple-400 hover:text-purple-300">
                  Sign up free
                </Link>{' '}
                to generate images
              </p>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}
          </div>

          {/* Output */}
          <div className="lg:col-span-3">
            {loading && (
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: count }).map((_, i) => (
                  <div
                    key={i}
                    className={clsx('rounded-2xl shimmer border border-white/10', currentSize?.aspect || 'aspect-square')}
                  />
                ))}
              </div>
            )}

            {!loading && images.length === 0 && (
              <div className="h-full min-h-[400px] glass-card border border-dashed border-white/10 rounded-2xl flex items-center justify-center">
                <div className="text-center">
                  <ImageIcon className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg font-medium">Your images will appear here</p>
                  <p className="text-gray-600 text-sm mt-2">Enter a prompt and hit generate</p>
                </div>
              </div>
            )}

            {!loading && images.length > 0 && (
              <>
                <div className={clsx('grid gap-3', images.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
                  {images.map((img) => (
                    <div
                      key={img.id}
                      className={clsx(
                        'relative rounded-2xl overflow-hidden border border-white/10 group cursor-pointer hover:border-purple-500/50 transition-all',
                        currentSize?.aspect || 'aspect-square'
                      )}
                      onClick={() => setSelectedImage(img.url === selectedImage ? null : img.url)}
                    >
                      <Image
                        src={img.url}
                        alt={prompt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                      {/* Actions overlay */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4 gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDownload(img.url, img.id) }}
                          className="flex items-center gap-1.5 bg-white/20 backdrop-blur hover:bg-white/30 text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </button>
                        <Link
                          href="/gallery"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1.5 bg-purple-600/80 backdrop-blur hover:bg-purple-600 text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors"
                        >
                          View gallery
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <p className="text-gray-500 text-sm">
                    {images.length} image{images.length !== 1 ? 's' : ''} generated
                  </p>
                  <Link href="/gallery" className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors">
                    View all in gallery →
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
