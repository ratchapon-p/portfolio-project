import { IMAGE_PATH, MAX_IMAGES } from '../../shared/images'

export const imageUrl = (id: unknown) => `/api/images/${String(id)}`

export const imageBytes = (data: any): Buffer => Buffer.isBuffer(data) ? data : Buffer.from(data.buffer)

/** ดูชนิดจากเนื้อไฟล์ ไม่เชื่อ header ที่ส่งมา รับเฉพาะรูปแบบ bitmap (ไม่รับ SVG เพราะใส่ script ได้) */
export function detectImage(data: Buffer) {
  if (data[0] === 0xFF && data[1] === 0xD8 && data[2] === 0xFF) return 'image/jpeg'
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return 'image/png'
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
  return null
}

/** id ของรูปที่ยังมีข้อมูลอ้างถึง นับรายการในถังขยะด้วย เพราะกู้คืนได้ */
export async function referencedImages(userId: string) {
  const [profiles, projects] = await Promise.all([
    profileModel().find({ userId }).lean() as Promise<any[]>,
    sectionModel('projects').find({ userId }).lean() as Promise<any[]>,
  ])
  const urls = [...profiles.map(d => d.photoUrl), ...projects.map(d => d.imageUrl)]
  return new Set(urls.map(url => IMAGE_PATH.exec(url ?? '')?.[1]).filter(Boolean) as string[])
}

const GRACE_MS = 60 * 60 * 1000

/**
 * รูปที่ไม่มีใครใช้แล้วย้ายไปสถานะลบ (soft delete) ถ้ากลับมาใช้ก็คืนสถานะให้
 * รูปที่เพิ่งอัปโหลดและยังไม่ได้กดบันทึกจะยังไม่ถูกแตะ
 */
export async function cleanupImages(userId: string) {
  const used = await referencedImages(userId)
  const images: any[] = await imageModel().find({ userId }, { data: 0 }).lean()
  const unused = images.filter(d => !d.deletedAt && !used.has(String(d._id)) && Date.now() - new Date(d.createdAt).getTime() > GRACE_MS)
  const revived = images.filter(d => d.deletedAt && used.has(String(d._id)))
  if (unused.length) await imageModel().updateMany({ _id: { $in: unused.map(d => d._id) } }, { $set: { deletedAt: new Date() } })
  if (revived.length) await imageModel().updateMany({ _id: { $in: revived.map(d => d._id) } }, { $unset: { deletedAt: 1 } })

  // รูปที่รอลบถาวรมีเพดานเหมือนกัน กันการอัปโหลดแล้วเปลี่ยนวนจนฐานข้อมูลเต็ม
  const extra: any[] = (await imageModel().find({ userId, deletedAt: { $ne: null } }, { data: 0 }).sort({ deletedAt: -1 }).lean() as any[]).slice(MAX_IMAGES)
  if (extra.length) await imageModel().deleteMany({ _id: { $in: extra.map(d => d._id) } })
}

/** รูปค้างที่อัปโหลดแล้วไม่เคยบันทึก */
export async function sweepImages() {
  const old: any[] = await imageModel().find({ deletedAt: null, createdAt: { $lt: new Date(Date.now() - 24 * GRACE_MS) } }, { userId: 1 }).lean()
  for (const userId of new Set(old.map(d => String(d.userId)))) await cleanupImages(userId)
}
