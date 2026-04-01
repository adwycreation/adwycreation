import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { addCredits, updateUser, getUserByEmail } from '@/lib/db'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' })

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) return NextResponse.json({ error: 'No signature' }, { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      const { userEmail, type, credits, plan } = session.metadata || {}

      if (!userEmail) {
        console.error('No userEmail in webhook metadata')
        return NextResponse.json({ received: true })
      }

      if (type === 'credits' && credits) {
        await addCredits(userEmail, parseInt(credits, 10))
        console.log(`Added ${credits} credits to ${userEmail}`)
      }

      if (type === 'plan' && plan && credits) {
        const planCredits = parseInt(credits, 10)
        const now = new Date()
        const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString()
        await updateUser(userEmail, {
          plan: plan as 'starter' | 'plus' | 'ultra' | 'business',
          planCredits,
          planResetDate: resetDate,
          credits: (await getUserByEmail(userEmail))?.credits ?? 0 + planCredits,
        })
        // Add plan credits to user's total
        await addCredits(userEmail, planCredits)
        console.log(`Updated plan to ${plan} for ${userEmail}`)
      }
    }

    if (event.type === 'customer.subscription.deleted') {
      // Downgrade to free
      const subscription = event.data.object as Stripe.Subscription
      const customer = await stripe.customers.retrieve(subscription.customer as string)
      const email = (customer as Stripe.Customer).email
      if (email) {
        await updateUser(email, {
          plan: 'free',
          planCredits: 0,
        })
        console.log(`Downgraded ${email} to free plan`)
      }
    }

    if (event.type === 'invoice.payment_succeeded') {
      const invoice = event.data.object as Stripe.Invoice
      // Handle recurring subscription renewals
      if (invoice.billing_reason === 'subscription_cycle') {
        const customer = await stripe.customers.retrieve(invoice.customer as string)
        const email = (customer as Stripe.Customer).email
        if (email) {
          const user = await getUserByEmail(email)
          if (user && user.plan !== 'free') {
            const PLAN_CREDITS: Record<string, number> = {
              starter: 1000,
              plus: 5000,
              ultra: 12000,
              business: 25000,
            }
            const newCredits = PLAN_CREDITS[user.plan] || 0
            const now = new Date()
            const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString()
            await updateUser(email, {
              planCredits: newCredits,
              planResetDate: resetDate,
              credits: user.credits + newCredits,
            })
            console.log(`Renewed plan credits for ${email}: +${newCredits}`)
          }
        }
      }
    }
  } catch (err) {
    console.error('Webhook processing error:', err)
  }

  return NextResponse.json({ received: true })
}
