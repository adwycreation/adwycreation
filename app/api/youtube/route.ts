import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import OpenAI from 'openai'

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { url } = await req.json()
  if (!url) return NextResponse.json({ error: 'YouTube URL required' }, { status: 400 })

  const videoId = extractVideoId(url)
  if (!videoId) return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 })

  try {
    // Fetch oEmbed data (no API key needed)
    const oembedRes = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    )
    if (!oembedRes.ok) {
      return NextResponse.json({ error: 'Could not fetch video data' }, { status: 404 })
    }
    const oembedData = await oembedRes.json() as {
      title: string
      author_name: string
      thumbnail_url: string
    }

    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`

    // Use OpenAI to generate tags and analysis
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert YouTube SEO specialist. Given a video title and channel, generate optimized tags, a description, and SEO tips. Respond in JSON.',
        },
        {
          role: 'user',
          content: `Video Title: "${oembedData.title}"\nChannel: "${oembedData.author_name}"\n\nGenerate:\n1. 15 SEO-optimized tags (mix of short and long-tail)\n2. An optimized 200-word description\n3. 5 SEO improvement tips\n\nRespond as JSON: { "tags": [...], "description": "...", "tips": [...] }`,
        },
      ],
      response_format: { type: 'json_object' },
    })

    const aiContent = JSON.parse(completion.choices[0].message.content || '{}') as {
      tags?: string[]
      description?: string
      tips?: string[]
    }

    return NextResponse.json({
      videoId,
      title: oembedData.title,
      channel: oembedData.author_name,
      thumbnailUrl,
      tags: aiContent.tags || [],
      description: aiContent.description || '',
      tips: aiContent.tips || [],
    })
  } catch (err) {
    console.error('YouTube route error:', err)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}
