import { createHash, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'

const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000
const attempts = new Map<string, { count: number, until: number }>()

const digest = (value: string) => createHash('sha256').update(value).digest()
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b))

export default defineEventHandler(async (event) => {
  const say = (th: string, en: string) => ({ message: requestLang(event) === 'th' ? th : en })
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    throw createError({ statusCode: 500, statusMessage: 'Login is not configured', data: say('ยังไม่ได้ตั้ง ADMIN_EMAIL และ ADMIN_PASSWORD', 'ADMIN_EMAIL and ADMIN_PASSWORD are not set') })
  }

  // อยู่หลัง tunnel/proxy ทุกคำขอจะมาจาก IP เดียวกัน จึงอ่าน IP จริงจาก header ที่กำหนดใน CLIENT_IP_HEADER
  // ตั้งเฉพาะ header ที่ proxy เขียนทับเองเท่านั้น (เช่น cf-connecting-ip) ไม่อย่างนั้นปลอมได้
  const ipHeader = process.env.CLIENT_IP_HEADER
  const ip = (ipHeader && getRequestHeader(event, ipHeader)) || getRequestIP(event) || 'local'
  let entry = attempts.get(ip)
  if (entry && entry.until < Date.now()) entry = undefined
  if (entry && entry.count >= MAX_ATTEMPTS) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts', data: say('ลองผิดหลายครั้งเกินไป รอ 15 นาทีแล้วลองใหม่', 'Too many attempts. Wait 15 minutes and try again.') })
  }

  const body = await readValid(event, z.object({ email: z.string().max(200), password: z.string().max(200) }))
  const emailOk = same(body.email.trim().toLowerCase(), email.trim().toLowerCase())
  const passwordOk = same(body.password, password)

  if (!emailOk || !passwordOk) {
    attempts.set(ip, { count: (entry?.count ?? 0) + 1, until: Date.now() + LOCK_MS })
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials', data: say('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 'Wrong email or password') })
  }

  attempts.delete(ip)
  // รหัสผ่านนี้เป็นของเจ้าของระบบเท่านั้น สมาชิกคนอื่นเข้าด้วย Google
  await connectDb()
  await signIn(event, await ensureOwner())
  return { ok: true }
})
