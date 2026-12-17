import mongoose from 'mongoose'

// รูปแสดงได้ตามสถานะของหน้าเจ้าของ: หน้าที่ปิดหรือบัญชีที่ลบแล้ว คนอื่นเปิดรูปไม่ได้
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  const notFound = () => createError({ statusCode: 404, statusMessage: 'Not found' })
  if (!mongoose.isValidObjectId(id)) throw notFound()
  await connectDb()
  const image: any = await imageModel().findById(id).lean()
  if (!image || image.deletedAt) throw notFound()
  const user: any = await userModel().findById(image.userId).lean()
  if (!user || user.deletedAt) throw notFound()
  if (user.isPublic === false) {
    const session = await getUserSession(event)
    if (session.user?.id !== String(user._id)) throw notFound()
  }
  setHeader(event, 'Content-Type', image.mime)
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  setHeader(event, 'Content-Security-Policy', "default-src 'none'; sandbox")
  setHeader(event, 'Cache-Control', 'private, max-age=300')
  return imageBytes(image.data)
})
