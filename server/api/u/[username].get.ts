import { isValidUsername } from '../../../shared/users'

// ข้อมูลสาธารณะ: เฉพาะรายการที่เปิดให้แสดง และไม่ส่งเบอร์โทรออกไป
export default defineEventHandler(async (event) => {
  const username = (getRouterParam(event, 'username') || '').toLowerCase()
  const notFound = () => createError({ statusCode: 404, statusMessage: 'Not found' })
  if (!isValidUsername(username)) throw notFound()
  await connectDb()
  const user: any = await userModel().findOne({ username }).lean()
  if (!user) throw notFound()
  const resume = await getResume(String(user._id), { visible: true })
  const { phone, ...profile } = resume.profile
  return { ...resume, profile }
})
