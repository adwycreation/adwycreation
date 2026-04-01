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

const CREDIT_COST = 8

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { imageUrl, privateMode = false } = await req.json()
  if (!imageUrl) return NextResponse.json({ error: 'Image URL required' }, { status: 400 })

  const { success, credits } = await deductCredits(session.user.email, CREDIT_COST)
  if (!success)
    return NextResponse.json({ error: 'Not enough credits', credits }, { status: 402 })

  const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN })
  const user = await getUserByEmail(session.user.email)
  const galleryStore = getStore({ name: 'gallery', consistency: 'strong' })

  try {
    // Use Real-ESRGAN with face enhancement for skin retouching
    const output = await replicate.run('nightmareai/real-esrgan:42fed1c4974146d4d2414e2be2c5277c7fcf05fcc3a73abf41610695738c1d7b', {
      input: {
        image: imageUrl,
        scale: 2,
        face_enhance: true,
      },
    }) as unknown as string

    const enhancedUrl = typeof output === 'string' ? output : (output as { url?: string })?.url || ''

    const uploaded = await cloudinary.uploader.upload(enhancedUrl, {
      folder: `ai-studio/${session.user.email}/skin-enhanced`,
      resource_type: 'image',
      // Apply Cloudinary skin-smoothing transformations
      transformation: [
        { effect: 'viesus_correct' },
        { effect: 'improve:50' },
      ],
    })

    const imageId = `${Date.now()}-skin-enhanced`
    const imageDoc = {
      id: imageId,
      userId: user!.id,
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      originalUrl: imageUrl,
      tool: 'skin-enhance',
      private: privateMode,
      createdAt: new Date().toISOString(),
    }

    await galleryStore.setJSON(`${user!.id}/${imageId}`, imageDoc)

    return NextResponse.json({
      url: uploaded.secure_url,
      id: imageId,
      creditsRemaining: credits,
    })
  } catch (err) {
    console.error('Skin enhance error:', err)
    return NextResponse.json({ error: 'Enhancement failed' }, { status: 500 })
  }
}
