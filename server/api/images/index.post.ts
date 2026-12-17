import { MAX_IMAGE_BYTES, MAX_IMAGES } from '../../../shared/images'

// รับไฟล์รูปเป็น body ตรง ๆ (หน้าเว็บย่อรูปก่อนส่งมาแล้ว)
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const fail = (statusCode: number, th: string, en: string) => createError({ statusCode, statusMessage: 'Upload failed', data: { message: requestLang(event) === 'th' ? th : en } })
  const tooBig = () => fail(413, `รูปใหญ่เกิน ${MAX_IMAGE_BYTES / 1024} KB`, `The image is larger than ${MAX_IMAGE_BYTES / 1024} KB`)

  if (!getHeader(event, 'content-type')?.startsWith('image/')) throw fail(415, 'รองรับเฉพาะ JPEG, PNG และ WebP', 'Only JPEG, PNG and WebP are supported')
  if (Number(getHeader(event, 'content-length')) > MAX_IMAGE_BYTES) throw tooBig()
  const data = await readRawBody(event, false)
  if (!data?.length) throw fail(400, 'ไม่พบไฟล์รูป', 'No image received')
  if (data.length > MAX_IMAGE_BYTES) throw tooBig()
  const mime = detectImage(data)
  if (!mime) throw fail(415, 'รองรับเฉพาะ JPEG, PNG และ WebP', 'Only JPEG, PNG and WebP are supported')

  await cleanupImages(user.id)
  if (await imageModel().countDocuments({ userId: user.id, deletedAt: null }) >= MAX_IMAGES) {
    throw fail(400, `เก็บรูปได้สูงสุด ${MAX_IMAGES} รูป เอารูปที่ไม่ใช้ออกแล้วลองใหม่ภายหลัง`, `You can keep up to ${MAX_IMAGES} images. Remove unused ones and try again later.`)
  }
  const created = await imageModel().create({ userId: user.id, mime, size: data.length, data })
  return { url: imageUrl(created._id) }
})
