import { randomBytes } from 'node:crypto'
import type { H3Event } from 'h3'
import { isValidUsername, type SessionUser } from '../../shared/users'
import { SECTION_KEYS } from '../../shared/sections'
import { purgeDate } from '../../shared/retention'

export const ownerEmail = () => (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
// ผู้ควบคุมข้อมูลและช่องทางติดต่อที่แสดงในนโยบายความเป็นส่วนตัว
export const controllerName = () => (process.env.CONTROLLER_NAME || '').trim()
export const contactEmail = () => (process.env.CONTACT_EMAIL || '').trim()

// บน server จริงจะเปิดรับสมัครได้ต่อเมื่อนโยบายมีผู้ควบคุมข้อมูลและช่องทางติดต่อครบ
export const signupOpen = () => process.env.ALLOW_SIGNUP === 'true'
  && (import.meta.dev || Boolean(controllerName() && contactEmail()))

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
      // สมาชิกใหม่ยังไม่เปิดหน้าให้คนนอกดูจนกว่าจะเปิดเอง ส่วนบัญชีเจ้าของใช้เป็นหน้าตัวอย่างของเว็บ
      return (await userModel().create({ ...data, username, isPublic: data.isOwner })).toObject()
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
  // บัญชีที่เคยลบแล้วถูกตั้งเป็นเจ้าของ ให้กลับมาใช้งาน ไม่อย่างนั้นจะโดนลบถาวรภายหลัง
  if (user.deletedAt) await userModel().updateOne({ _id: user._id }, { $unset: { deletedAt: 1 } })
  await claimLegacyData(user._id)
  return user
}

export type GoogleProfile = { sub?: string, email?: string, email_verified?: boolean, name?: string, given_name?: string }
export type SignInResult = { user: any } | { restore: any } | { error: 'unverified' | 'closed' | 'mismatch' }

export async function userFromGoogle(google: GoogleProfile): Promise<SignInResult> {
  const email = google.email?.trim().toLowerCase()
  // เชื่อเฉพาะอีเมลที่ Google ยืนยันแล้ว ไม่อย่างนั้นอาจแอบอ้างเป็นเจ้าของบัญชีอื่นได้
  if (!google.sub || !email || google.email_verified !== true) return { error: 'unverified' }

  const isOwner = email === ownerEmail()
  const name = google.name ?? ''
  let user: any = await userModel().findOne({ googleId: google.sub }).lean()
  let sameEmail: any = user ? null : await userModel().findOne({ email }).lean()

  // บัญชีที่เลยกำหนดแล้วแต่งานลบยังไม่ได้รอบ ลบให้เสร็จแล้วถือว่าไม่เคยมี
  const found = user ?? sameEmail
  if (found?.deletedAt && purgeDate(found.deletedAt) <= new Date()) {
    await deleteAccount(found._id)
    user = sameEmail = null
  }

  if (!user) {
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

  // บัญชีที่ลบไปแล้วไม่กู้คืนเอง ต้องให้เจ้าของกดยืนยันก่อน
  if (user.deletedAt) return { restore: user }

  if (user.isOwner) await claimLegacyData(user._id)
  return { user }
}

/** ลบบัญชีแบบ soft delete: ข้อมูลยังอยู่แต่ไม่มีใครเห็น กู้คืนได้จนถึงกำหนดลบถาวร */
export async function softDeleteAccount(userId: string) {
  const deletedAt = new Date()
  await userModel().updateOne({ _id: userId }, { $set: { deletedAt } })
  return purgeDate(deletedAt)
}

/** หน้าที่กู้คืนแล้วจะปิดไว้ก่อน ไม่ให้ข้อมูลกลับไปเป็นสาธารณะเองโดยเจ้าของไม่รู้ตัว */
export async function restoreAccount(userId: string) {
  await userModel().updateOne({ _id: userId }, { $unset: { deletedAt: 1 }, $set: { isPublic: false } })
}

/** ลบถาวร: ลบเนื้อหาก่อนแล้วค่อยลบบัญชี ถ้าล้มกลางทางรอบถัดไปจะทำต่อได้ */
export async function deleteAccount(userId: string) {
  await Promise.all([
    profileModel().deleteMany({ userId }),
    imageModel().deleteMany({ userId }),
    ...SECTION_KEYS.map(key => sectionModel(key).deleteMany({ userId })),
  ])
  await userModel().deleteOne({ _id: userId })
}

export async function signIn(event: H3Event, user: any) {
  const session: SessionUser = { id: String(user._id), email: user.email, name: user.name, username: user.username }
  await replaceUserSession(event, { user: session })
}

export const accountOf = (user: any) => ({
  username: user.username as string,
  email: user.email as string,
  isOwner: Boolean(user.isOwner),
  isPublic: user.isPublic !== false,
})

/** ใช้ในทุก API ที่ต้องเข้าระบบ คืนบัญชีจากฐานข้อมูล ไม่เชื่อข้อมูลใน cookie อย่างเดียว */
export async function requireUser(event: H3Event) {
  const session = await requireUserSession(event)
  const id = session.user?.id
  if (!id) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  await connectDb()
  const user: any = await userModel().findById(id).lean()
  // บัญชีที่ลบแล้ว: cookie จากเครื่องอื่นใช้ต่อไม่ได้
  if (!user || user.deletedAt) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  return { ...user, id: String(user._id) }
}

export async function askRestore(event: H3Event, user: any) {
  // ยังไม่ถือว่าเข้าระบบ เก็บแค่ว่าใครกำลังรอกู้คืน (cookie ถูกเข้ารหัส แก้ค่าเองไม่ได้)
  await replaceUserSession(event, { restore: String(user._id) })
}

export async function pendingRestore(event: H3Event) {
  const { restore } = await getUserSession(event)
  const none = () => createError({ statusCode: 404, statusMessage: 'Nothing to restore' })
  if (!restore) throw none()
  await connectDb()
  const user: any = await userModel().findById(restore).lean()
  if (!user?.deletedAt || purgeDate(user.deletedAt) <= new Date()) throw none()
  return user
}
