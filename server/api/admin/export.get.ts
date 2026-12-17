import { SECTION_KEYS } from '../../../shared/sections'
import { templatesOf } from '../../../shared/templates'

// ดาวน์โหลดข้อมูลของตัวเองทั้งหมดเป็นไฟล์ JSON (ใช้สำรองข้อมูล และตามสิทธิขอสำเนาข้อมูล)
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const resume = await getResume(user.id)
  const account = {
    email: user.email,
    name: user.name,
    username: user.username,
    googleAccountId: user.googleId ?? null,
    templates: templatesOf(user),
    publicPage: user.isPublic !== false,
    createdAt: user.createdAt ?? null,
    updatedAt: user.updatedAt ?? null,
  }
  // ของในถังขยะและรูปที่ยังเก็บอยู่ก็เป็นข้อมูลของผู้ใช้ จึงรวมไปด้วย
  const trash = Object.fromEntries(await Promise.all(SECTION_KEYS.map(async (key) => {
    const docs: any[] = await sectionModel(key).find({ userId: user.id, deletedAt: { $ne: null } }).lean()
    return [key, docs.map(doc => ({ ...toItem(doc), deletedAt: doc.deletedAt }))]
  })))
  const images = (await imageModel().find({ userId: user.id }).lean() as any[]).map(doc => ({
    url: imageUrl(doc._id),
    type: doc.mime,
    deletedAt: doc.deletedAt ?? null,
    base64: imageBytes(doc.data).toString('base64'),
  }))
  setHeader(event, 'Content-Disposition', 'attachment; filename="portfolio-backup.json"')
  setHeader(event, 'Cache-Control', 'no-store')
  return { exportedAt: new Date().toISOString(), account, ...resume, trash, images }
})
