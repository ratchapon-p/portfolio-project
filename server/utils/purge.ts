import { SECTION_KEYS } from '../../shared/sections'
import { TRASH_DAYS } from '../../shared/retention'
import { IMAGE_PATH } from '../../shared/images'

/** ลบถาวรทุกอย่างที่อยู่ในสถานะลบมาครบ TRASH_DAYS วันแล้ว */
export async function purgeExpired() {
  await connectDb()
  const limit = new Date(Date.now() - TRASH_DAYS * 86_400_000)
  const expired = { deletedAt: { $lt: limit } }

  const users: any[] = await userModel().find(expired).lean()
  for (const user of users) {
    if (user.isOwner) continue
    await deleteAccount(String(user._id))
  }
  // รูปของผลงานที่ครบกำหนดต้องลบถาวรพร้อมกัน ไม่ต้องรอนับ TRASH_DAYS ใหม่
  const gone: any[] = await sectionModel('projects').find(expired).lean()
  await Promise.all(SECTION_KEYS.map(key => sectionModel(key).deleteMany(expired)))
  for (const userId of new Set(gone.map(d => String(d.userId)))) {
    const used = await referencedImages(userId)
    const ids = gone.filter(d => String(d.userId) === userId)
      .map(d => IMAGE_PATH.exec(d.imageUrl ?? '')?.[1])
      .filter(id => id && !used.has(id))
    if (ids.length) await imageModel().deleteMany({ userId, _id: { $in: ids } })
  }
  await sweepImages()
  await imageModel().deleteMany(expired)
  return users.length
}
