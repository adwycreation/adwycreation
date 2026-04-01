import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { deductCredits, getUserByEmail } from '@/lib/db'
import { v2 as cloudinary } from 'cloudinary'
import OpenAI from 'openai'
import { getStore } from '@netlify/blobs'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const CREDIT_COST = 10

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { prompt, size = '1024x1024', count = 1, privateMode = false } = await req.json()
  if (!prompt) return NextResponse.json({ error: 'Prompt required' }, { status: 400 })

  const clampedCount = Math.min(Math.max(1, count), 4)
  const totalCost = CREDIT_COST * clampedCount
  const { success, credits } = await deductCredits(session.user.email, totalCost)
  if (!success)
    return NextResponse.json({ error: 'Not enough credits', credits }, { status: 402 })

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  const galleryStore = getStore({ name: 'gallery', consistency: 'strong' })
  const user = await getUserByEmail(session.user.email)

  const results = []
  for (let i = 0; i < clampedCount; i++) {
    try {
      const response = await openai.images.generate({
        model: 'dall-e-3',
        prompt,
        n: 1,
        size: size as '1024x1024' | '1792x1024' | '1024x1792',
      })
      const imageUrl = response.data?.[0]?.url!

      // Upload to Cloudinary
      const uploaded = await cloudinary.uploader.upload(imageUrl, {
        folder: `ai-studio/${session.user.email}`,
        resource_type: 'image',
      })

      const imageId = `${Date.now()}-${i}`
      const imageDoc = {
        id: imageId,
        userId: user!.id,
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        prompt,
        tool: 'image-gen',
        size,
        private: privateMode,
        createdAt: new Date().toISOString(),
      }

      await galleryStore.setJSON(`${user!.id}/${imageId}`, imageDoc)
      results.push({ url: uploaded.secure_url, id: imageId })
    } catch (err) {
      console.error('Image generation error:', err)
    }
  }

  return NextResponse.json({ images: results, creditsRemaining: credits })
}
