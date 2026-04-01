'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Trash2, Download, Eye, EyeOff, RefreshCw, ImageIcon, Sparkles } from 'lucide-react'
import clsx from 'clsx'

interface GalleryImage {
  id: string
  userId: string
  url: string
  publicId?: string
  prompt?: string
  tool: string
  size?: string
  angle?: string
  scale?: number
  private: boolean
  createdAt: string
}

const TOOL_LABELS: Record<string, string> = {
  'image-gen': 'Image Gen',
  'multi-angle': 'Multi-Angle',
  'upscale': 'Upscale',
  'skin-enhance': 'Skin Enhance',
}

const TOOL_COLORS: Record<string, string> = {
  'image-gen': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'multi-angle': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'upscale': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'skin-enhance': 'bg-pink-500/20 text-pink-300 border-pink-500/30',
}

export default function GalleryPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [images, setImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const fetchGallery = useCallback(async () => {
    if (!session) return
    setLoading(true)
    try {
      const res = await fetch('/api/gallery')
      const data = await res.json()
      setImages(data.images || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [session])

  useEffect(() => {
    fetchGallery()
  }, [fetchGallery])

  async function handleDelete(imageId: string) {
    if (!confirm('Delete this image? This cannot be undone.')) return
    setDeleting(imageId)
    try {
      await fetch('/api/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageId }),
      })
      setImages((prev) => prev.filter((img) => img.id !== imageId))
      if (selectedImage?.id === imageId) setSelectedImage(null)
    } catch (e) {
      console.error(e)
    } finally {
      setDeleting(null)
    }
  }

  async function handleDownload(url: string, id: string) {
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-studio-${id}.jpg`
    a.target = '_blank'
    a.click()
  }

  const tools = ['all', ...Array.from(new Set(images.map((img) => img.tool)))]
  const filteredImages = filter === 'all' ? images : images.filter((img) => img.tool === filter)

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white">My Gallery</h1>
            <p className="text-gray-400 mt-1">{images.length} image{images.length !== 1 ? 's' : ''} generated</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={fetchGallery} className="btn-ghost p-2" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
            <a href="/tools/image-gen" className="btn-primary flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Generate more
            </a>
          </div>
        </div>

        {/* Filters */}
        {tools.length > 2 && (
          <div className="flex gap-2 flex-wrap mb-6">
            {tools.map((tool) => (
              <button
                key={tool}
                onClick={() => setFilter(tool)}
                className={clsx(
                  'px-4 py-1.5 rounded-full text-sm font-medium transition-all border',
                  filter === tool
                    ? 'bg-purple-600 border-purple-500 text-white'
                    : 'border-white/10 text-gray-400 hover:text-white hover:border-white/20 bg-white/5'
                )}
              >
                {tool === 'all' ? 'All' : TOOL_LABELS[tool] || tool}
              </button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {filteredImages.length === 0 && (
          <div className="text-center py-24">
            <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mx-auto mb-6">
              <ImageIcon className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No images yet</h3>
            <p className="text-gray-400 mb-6">
              Create your first AI image to fill your gallery
            </p>
            <a href="/tools/image-gen" className="btn-primary inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Generate an image
            </a>
          </div>
        )}

        {/* Grid */}
        {filteredImages.length > 0 && (
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
            {filteredImages.map((img) => (
              <div
                key={img.id}
                className="break-inside-avoid glass-card border border-white/10 rounded-2xl overflow-hidden group hover:border-purple-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10"
              >
                {/* Image */}
                <div
                  className="relative cursor-pointer"
                  onClick={() => setSelectedImage(img)}
                >
                  <div className="relative w-full aspect-square bg-gray-800">
                    <Image
                      src={img.url}
                      alt={img.prompt || 'AI generated image'}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </div>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Eye className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* Meta */}
                <div className="p-3">
                  {/* Tool badge */}
                  <div className={`inline-flex items-center gap-1 text-xs border px-2 py-0.5 rounded-full mb-2 ${TOOL_COLORS[img.tool] || 'bg-white/10 text-gray-400 border-white/10'}`}>
                    {TOOL_LABELS[img.tool] || img.tool}
                    {img.private && <EyeOff className="w-2.5 h-2.5 ml-1" />}
                  </div>

                  {img.prompt && (
                    <p className="text-gray-400 text-xs line-clamp-2 mb-3">{img.prompt}</p>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDownload(img.url, img.id)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-gray-400 hover:text-white text-xs"
                    >
                      <Download className="w-3 h-3" />
                      Save
                    </button>
                    <button
                      onClick={() => handleDelete(img.id)}
                      disabled={deleting === img.id}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 transition-colors text-gray-500 hover:text-red-400 disabled:opacity-50"
                    >
                      {deleting === img.id ? (
                        <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] glass-card border border-white/20 rounded-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-xl bg-black/50 backdrop-blur flex items-center justify-center text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>

            <div className="flex flex-col md:flex-row">
              {/* Image */}
              <div className="relative flex-1 min-h-[300px] md:min-h-[500px] bg-gray-900">
                <Image
                  src={selectedImage.url}
                  alt={selectedImage.prompt || 'AI generated image'}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 60vw"
                />
              </div>

              {/* Details */}
              <div className="md:w-72 p-6 border-t md:border-t-0 md:border-l border-white/10">
                <div className={`inline-flex items-center gap-1 text-xs border px-2 py-0.5 rounded-full mb-4 ${TOOL_COLORS[selectedImage.tool] || 'bg-white/10 text-gray-400 border-white/10'}`}>
                  {TOOL_LABELS[selectedImage.tool] || selectedImage.tool}
                </div>

                {selectedImage.prompt && (
                  <div className="mb-4">
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Prompt</p>
                    <p className="text-gray-200 text-sm">{selectedImage.prompt}</p>
                  </div>
                )}

                <div className="mb-4">
                  <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Created</p>
                  <p className="text-gray-300 text-sm">
                    {new Date(selectedImage.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </p>
                </div>

                {selectedImage.size && (
                  <div className="mb-4">
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Size</p>
                    <p className="text-gray-300 text-sm">{selectedImage.size}</p>
                  </div>
                )}

                <div className="space-y-2 mt-6">
                  <button
                    onClick={() => handleDownload(selectedImage.url, selectedImage.id)}
                    className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button
                    onClick={() => { handleDelete(selectedImage.id); setSelectedImage(null) }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 text-sm rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
