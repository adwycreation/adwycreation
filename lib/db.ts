import { getStore } from '@netlify/blobs'
import { v4 as uuidv4 } from 'uuid'
import bcrypt from 'bcryptjs'

export interface UserDoc {
  id: string
  name: string
  email: string
  passwordHash: string
  credits: number
  dailyCredits: number
  lastDailyReset: string
  hasReceivedSignupBonus: boolean
  plan: 'free' | 'starter' | 'plus' | 'ultra' | 'business'
  planCredits: number
  planResetDate: string
  createdAt: string
}

function getUsersStore() {
  return getStore({ name: 'users', consistency: 'strong' })
}

export async function getUserByEmail(email: string): Promise<UserDoc | null> {
  const store = getUsersStore()
  return await store.get(`user:${email.toLowerCase()}`, { type: 'json' })
}

export async function createUser(name: string, email: string, password: string): Promise<UserDoc> {
  const store = getUsersStore()
  const passwordHash = await bcrypt.hash(password, 12)
  const now = new Date().toISOString()
  const user: UserDoc = {
    id: uuidv4(),
    name,
    email: email.toLowerCase(),
    passwordHash,
    credits: 300, // 250 daily + 50 signup bonus
    dailyCredits: 250,
    lastDailyReset: now,
    hasReceivedSignupBonus: true,
    plan: 'free',
    planCredits: 0,
    planResetDate: now,
    createdAt: now,
  }
  await store.setJSON(`user:${email.toLowerCase()}`, user)
  return user
}

export async function updateUser(email: string, updates: Partial<UserDoc>): Promise<UserDoc | null> {
  const store = getUsersStore()
  const user = await getUserByEmail(email)
  if (!user) return null
  const updated = { ...user, ...updates }
  await store.setJSON(`user:${email.toLowerCase()}`, updated)
  return updated
}

export async function verifyPassword(user: UserDoc, password: string): Promise<boolean> {
  return bcrypt.compare(password, user.passwordHash)
}

// Check and reset daily credits for free plan users
export async function checkAndResetDailyCredits(user: UserDoc): Promise<UserDoc> {
  if (user.plan !== 'free') return user
  const lastReset = new Date(user.lastDailyReset)
  const now = new Date()
  const hoursSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60)
  if (hoursSinceReset >= 24) {
    const updated = await updateUser(user.email, {
      credits: Math.max(user.credits, 250),
      dailyCredits: 250,
      lastDailyReset: now.toISOString(),
    })
    return updated || user
  }
  return user
}

export async function deductCredits(
  email: string,
  amount: number
): Promise<{ success: boolean; credits: number }> {
  const user = await getUserByEmail(email)
  if (!user) return { success: false, credits: 0 }
  const refreshed = await checkAndResetDailyCredits(user)
  if (refreshed.credits < amount) return { success: false, credits: refreshed.credits }
  const updated = await updateUser(email, { credits: refreshed.credits - amount })
  return { success: true, credits: updated?.credits ?? 0 }
}

export async function addCredits(email: string, amount: number): Promise<UserDoc | null> {
  const user = await getUserByEmail(email)
  if (!user) return null
  return updateUser(email, { credits: user.credits + amount })
}

export async function getUserById(id: string): Promise<UserDoc | null> {
  // We store by email, so we need to list — but for webhooks we may store an index
  // For now, return null and use email-based lookup in webhooks
  return null
}
