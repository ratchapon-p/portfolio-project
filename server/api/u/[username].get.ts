import { templatesOf } from '../../../shared/templates'
import { isValidUsername } from '../../../shared/users'

// ข้อมูลสาธารณะ: เฉพาะรายการที่เปิดให้แสดง และไม่ส่งเบอร์โทรออกไป
export default defineEventHandler(async (event) => {
  const username = (getRouterParam(event, 'username') || '').toLowerCase()
  const notFound = () => createError({ statusCode: 404, statusMessage: 'Not found' })
  if (!isValidUsername(username)) throw notFound()
  await connectDb()
  const user: any = await userModel().findOne({ username }).lean()
  if (!user || user.deletedAt) throw notFound()

  // หน้าที่ปิดอยู่ คนอื่นเห็นเหมือนไม่มีหน้านี้ เจ้าของยังเปิดดูของตัวเองได้
  const isPublic = user.isPublic !== false
  const session = await getUserSession(event)
  if (!isPublic && session.user?.id !== String(user._id)) throw notFound()
  setHeader(event, 'Cache-Control', 'private, no-store')

  const resume = await getResume(String(user._id), { visible: true })
  const { phone, ...profile } = resume.profile
  return { ...resume, profile, template: templatesOf(user).portfolio, isPublic }
})
