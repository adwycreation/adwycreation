import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { deductCredits, getUserByEmail } from '@/lib/db'
import { v2 as cloudinary } from 'cloudinary'
import Replicate from 'replicate'
import { getStore } from '@netlify/blobs'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const CREDIT_COST = 40

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { prompt, negativePrompt = '', privateMode = false } = await req.json()
  if (!prompt) return NextResponse.json({ error: 'Prompt required' }, { status: 400 })

  const { success, credits } = await deductCredits(session.user.email, CREDIT_COST)
  if (!success)
    return NextResponse.json({ error: 'Not enough credits', credits }, { status: 402 })

  const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN })
  const user = await getUserByEmail(session.user.email)
  const galleryStore = getStore({ name: 'gallery', consistency: 'strong' })

  // Generate 4 angles using stability-ai/sdxl
  const angles = ['front view', 'side view (left)', 'back view', 'three-quarter view']
  const results = []

  for (let i = 0; i < angles.length; i++) {
    try {
      const anglePrompt = `${prompt}, ${angles[i]}, professional product photography, studio lighting`
      const output = await replicate.run('stability-ai/sdxl:39ed52f2319f9c8fbcec0ac1f21a2f2aab76e8', {
        input: {
          prompt: anglePrompt,
          negative_prompt: negativePrompt || 'blurry, low quality, distorted',
          width: 1024,
          height: 1024,
          num_outputs: 1,
        },
      }) as string[]

      const imageUrl = Array.isArray(output) ? output[0] : (output as string)

      const uploaded = await cloudinary.uploader.upload(imageUrl, {
        folder: `ai-studio/${session.user.email}/multi-angle`,
        resource_type: 'image',
      })

      const imageId = `${Date.now()}-angle-${i}`
      const imageDoc = {
        id: imageId,
        userId: user!.id,
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        prompt: anglePrompt,
        tool: 'multi-angle',
        angle: angles[i],
        private: privateMode,
        createdAt: new Date().toISOString(),
      }

      await galleryStore.setJSON(`${user!.id}/${imageId}`, imageDoc)
      results.push({ url: uploaded.secure_url, id: imageId, angle: angles[i] })
    } catch (err) {
      console.error(`Multi-angle error for ${angles[i]}:`, err)
    }
  }

  return NextResponse.json({ images: results, creditsRemaining: credits })
}
