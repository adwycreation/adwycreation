import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getUserByEmail, checkAndResetDailyCredits } from '@/lib/db'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await getUserByEmail(session.user.email)
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const refreshed = await checkAndResetDailyCredits(user)
  return NextResponse.json({
    credits: refreshed.credits,
    plan: refreshed.plan,
    planCredits: refreshed.planCredits,
    dailyCredits: refreshed.dailyCredits,
    name: refreshed.name,
    email: refreshed.email,
  })
}
