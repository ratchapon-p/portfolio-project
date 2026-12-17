import { randomBytes } from 'node:crypto'
import type { H3Event } from 'h3'
import { isValidUsername, type SessionUser } from '../../shared/users'
import { SECTION_KEYS } from '../../shared/sections'

export const ownerEmail = () => (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
export const signupOpen = () => process.env.ALLOW_SIGNUP === 'true'

const isDuplicate = (error: unknown) => (error as { code?: number })?.code === 11000

/** ข้อมูลจากเวอร์ชันที่มีเจ้าของคนเดียวยังไม่มี userId ให้ยกเป็นของเจ้าของระบบ */
async function claimLegacyData(userId: unknown) {
  const unowned = { userId: { $exists: false } }
  await Promise.all([
    profileModel().updateMany(unowned, { $set: { userId } }),
    ...SECTION_KEYS.map(key => sectionModel(key).updateMany(unowned, { $set: { userId } })),
  ])
}

// ใช้ชื่อต้นเป็นลิงก์ ไม่ใช้อีเมล เพราะลิงก์เป็นข้อมูลสาธารณะ
async function createUser(data: { email: string, name: string, googleId?: string, isOwner: boolean }, firstName: string) {
  const slug = firstName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24)
  const base = isValidUsername(slug) ? slug : `user-${randomBytes(3).toString('hex')}`

  for (let attempt = 1; ; attempt++) {
    const username = attempt === 1 ? base : `${base}-${randomBytes(2).toString('hex')}`
    try {
      return (await userModel().create({ ...data, username })).toObject()
    }
    catch (error) {
      if (!isDuplicate(error) || attempt >= 5) throw error
      // อีเมลหรือบัญชี Google ซ้ำ (สมัครพร้อมกันสองแท็บ) ใช้บัญชีที่สร้างไปแล้ว
      const existing: any = await userModel().findOne({ email: data.email }).lean()
      if (existing) return existing
    }
  }
}

/**
 * ถ้าเปลี่ยน ADMIN_EMAIL ภายหลัง ให้ย้ายบัญชีเจ้าของเดิมมาใช้อีเมลใหม่ ข้อมูลและลิงก์จะได้อยู่ครบ
 * ตัดการผูกกับ Google บัญชีเก่าออกด้วย คืน null ถ้ายังไม่เคยมีบัญชีเจ้าของ
 */
async function moveOwnerTo(email: string) {
  const previous: any = await userModel().findOne({ isOwner: true }).lean()
  if (!previous) return null
  await userModel().updateOne({ _id: previous._id }, { $set: { email }, $unset: { googleId: 1 } })
  const { googleId, ...rest } = previous
  return { ...rest, email }
}

/** บัญชีเจ้าของระบบ (อีเมลตรงกับ ADMIN_EMAIL) สร้างให้ถ้ายังไม่มี */
export async function ensureOwner() {
  const email = ownerEmail()
  let user: any = await userModel().findOne({ email }).lean()
  user ??= await moveOwnerTo(email)
  user ??= await createUser({ email, name: '', isOwner: true }, email.split('@')[0]!.split(/[._+]/)[0]!)
  await claimLegacyData(user._id)
  return user
}

export type GoogleProfile = { sub?: string, email?: string, email_verified?: boolean, name?: string, given_name?: string }
export type SignInResult = { user: any } | { error: 'unverified' | 'closed' | 'mismatch' }

export async function userFromGoogle(google: GoogleProfile): Promise<SignInResult> {
  const email = google.email?.trim().toLowerCase()
  // เชื่อเฉพาะอีเมลที่ Google ยืนยันแล้ว ไม่อย่างนั้นอาจแอบอ้างเป็นเจ้าของบัญชีอื่นได้
  if (!google.sub || !email || google.email_verified !== true) return { error: 'unverified' }

  const isOwner = email === ownerEmail()
  const name = google.name ?? ''
  let user: any = await userModel().findOne({ googleId: google.sub }).lean()

  if (!user) {
    let sameEmail: any = await userModel().findOne({ email }).lean()
    if (!sameEmail && isOwner) sameEmail = await moveOwnerTo(email)
    if (sameEmail) {
      // อีเมลนี้ผูกกับบัญชี Google อื่นอยู่แล้ว ไม่รับช่วงต่อให้อัตโนมัติ
      if (sameEmail.googleId) return { error: 'mismatch' }
      await userModel().updateOne({ _id: sameEmail._id }, { googleId: google.sub, name })
      user = { ...sameEmail, googleId: google.sub, name }
    }
    else {
      if (!isOwner && !signupOpen()) return { error: 'closed' }
      user = await createUser({ email, name, googleId: google.sub, isOwner }, google.given_name ?? '')
    }
  }

  if (user.isOwner) await claimLegacyData(user._id)
  return { user }
}

export async function signIn(event: H3Event, user: any) {
  const session: SessionUser = { id: String(user._id), email: user.email, name: user.name, username: user.username }
  await replaceUserSession(event, { user: session })
}

/** ใช้ในทุก API ที่ต้องเข้าระบบ คืนบัญชีจากฐานข้อมูล ไม่เชื่อข้อมูลใน cookie อย่างเดียว */
export async function requireUser(event: H3Event) {
  const session = await requireUserSession(event)
  const id = session.user?.id
  if (!id) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  await connectDb()
  const user: any = await userModel().findById(id).lean()
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  return { ...user, id: String(user._id) }
}
