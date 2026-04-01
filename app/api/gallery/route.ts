import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getUserByEmail } from '@/lib/db'
import { v2 as cloudinary } from 'cloudinary'
import { getStore } from '@netlify/blobs'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export interface ImageDoc {
  id: string
  userId: string
  url: string
  publicId?: string
  prompt?: string
  tool: string
  size?: string
  angle?: string
  scale?: number
  originalUrl?: string
  private: boolean
  createdAt: string
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await getUserByEmail(session.user.email)
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const galleryStore = getStore({ name: 'gallery', consistency: 'strong' })

  try {
    const { blobs } = await galleryStore.list({ prefix: `${user.id}/` })
    const images: ImageDoc[] = []

    for (const blob of blobs) {
      const doc = await galleryStore.get(blob.key, { type: 'json' }) as ImageDoc | null
      if (doc) images.push(doc)
    }

    // Sort newest first
    images.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({ images })
  } catch (err) {
    console.error('Gallery GET error:', err)
    return NextResponse.json({ images: [] })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { imageId } = await req.json()
  if (!imageId) return NextResponse.json({ error: 'Image ID required' }, { status: 400 })

  const user = await getUserByEmail(session.user.email)
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const galleryStore = getStore({ name: 'gallery', consistency: 'strong' })

  try {
    const key = `${user.id}/${imageId}`
    const doc = await galleryStore.get(key, { type: 'json' }) as ImageDoc | null
    if (!doc) return NextResponse.json({ error: 'Image not found' }, { status: 404 })

    // Delete from Cloudinary
    if (doc.publicId) {
      await cloudinary.uploader.destroy(doc.publicId).catch(console.error)
    }

    // Delete from Netlify Blobs
    await galleryStore.delete(key)

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Gallery DELETE error:', err)
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
  }
}
