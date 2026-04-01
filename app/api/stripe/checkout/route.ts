import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' })

const PLAN_PRICE_MAP: Record<string, string | undefined> = {
  starter: process.env.STRIPE_PRICE_STARTER,
  plus: process.env.STRIPE_PRICE_PLUS,
  ultra: process.env.STRIPE_PRICE_ULTRA,
  business: process.env.STRIPE_PRICE_BUSINESS,
}

const CREDITS_PRICE_MAP: Record<string, { priceId: string | undefined; credits: number }> = {
  '500': { priceId: process.env.STRIPE_PRICE_CREDITS_500, credits: 500 },
  '1000': { priceId: process.env.STRIPE_PRICE_CREDITS_1000, credits: 1000 },
  '5000': { priceId: process.env.STRIPE_PRICE_CREDITS_5000, credits: 5000 },
}

const PLAN_CREDITS: Record<string, number> = {
  starter: 1000,
  plus: 5000,
  ultra: 12000,
  business: 25000,
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { type, plan, creditsPackage } = await req.json()
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'

  try {
    if (type === 'plan') {
      if (!plan || !PLAN_PRICE_MAP[plan]) {
        return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
      }

      const checkoutSession = await stripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [{ price: PLAN_PRICE_MAP[plan]!, quantity: 1 }],
        success_url: `${baseUrl}/dashboard?success=true`,
        cancel_url: `${baseUrl}/dashboard?canceled=true`,
        customer_email: session.user.email,
        metadata: {
          userEmail: session.user.email,
          type: 'plan',
          plan,
          credits: PLAN_CREDITS[plan].toString(),
        },
      })

      return NextResponse.json({ url: checkoutSession.url })
    }

    if (type === 'credits') {
      const pack = CREDITS_PRICE_MAP[creditsPackage]
      if (!pack || !pack.priceId) {
        return NextResponse.json({ error: 'Invalid credits package' }, { status: 400 })
      }

      const checkoutSession = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [{ price: pack.priceId, quantity: 1 }],
        success_url: `${baseUrl}/dashboard?success=true`,
        cancel_url: `${baseUrl}/dashboard?canceled=true`,
        customer_email: session.user.email,
        metadata: {
          userEmail: session.user.email,
          type: 'credits',
          credits: pack.credits.toString(),
        },
      })

      return NextResponse.json({ url: checkoutSession.url })
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch (err) {
    console.error('Stripe checkout error:', err)
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })
  }
}
