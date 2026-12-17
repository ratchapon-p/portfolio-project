import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const say = (th: string, en: string) => ({ message: requestLang(event) === 'th' ? th : en })
  // บัญชีเจ้าของระบบผูกกับ ADMIN_EMAIL และจะถูกสร้างใหม่ตอนเข้าระบบ การลบจึงมีแต่ทำให้ข้อมูลหาย
  if (user.isOwner || user.email === ownerEmail()) {
    throw createError({ statusCode: 403, statusMessage: 'Owner account', data: say('บัญชีเจ้าของระบบลบจากหน้านี้ไม่ได้', 'The owner account cannot be deleted here') })
  }
  const { confirm } = await readValid(event, z.object({ confirm: z.string().trim().toLowerCase().max(100) }))
  if (confirm !== user.username) {
    throw createError({ statusCode: 400, statusMessage: 'Confirmation mismatch', data: say('ชื่อลิงก์ที่พิมพ์ไม่ตรง', 'The link name does not match') })
  }
  const purgeAt = await softDeleteAccount(user.id)
  await clearUserSession(event)
  return { ok: true, purgeAt }
})
