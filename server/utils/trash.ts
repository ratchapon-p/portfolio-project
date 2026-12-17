import type { SectionKey } from '../../shared/sections'

// กันบัญชีเดียวสร้างรายการไม่จำกัดจนฐานข้อมูลเต็ม (นับเฉพาะรายการที่ใช้อยู่)
export const MAX_ITEMS = 100

/** ถังขยะต้องมีเพดานด้วย ไม่อย่างนั้นสร้างแล้วลบวนไปจะทำให้ฐานข้อมูลเต็มได้ เกินแล้วลบรายการที่เก่าสุด */
export async function trimTrash(userId: string, key: SectionKey) {
  const trashed: any[] = await sectionModel(key).find({ userId, deletedAt: { $ne: null } }).sort({ deletedAt: -1 }).lean()
  const extra = trashed.slice(MAX_ITEMS)
  if (extra.length) await sectionModel(key).deleteMany({ userId, _id: { $in: extra.map(d => d._id) } })
}
