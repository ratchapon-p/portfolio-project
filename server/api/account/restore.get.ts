import { purgeDate } from '../../../shared/retention'

// บัญชีที่รอการยืนยันกู้คืน (อยู่ใน session หลังเข้าด้วย Google สำเร็จเท่านั้น)
export default defineEventHandler(async (event) => {
  const user = await pendingRestore(event)
  return { email: user.email as string, purgeAt: purgeDate(user.deletedAt).toISOString() }
})
