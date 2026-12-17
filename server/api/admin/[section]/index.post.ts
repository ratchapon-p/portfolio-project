import { z } from 'zod'
import { SECTIONS } from '../../../../shared/sections'

// กันบัญชีเดียวสร้างรายการไม่จำกัดจนฐานข้อมูลเต็ม
const MAX_ITEMS = 100

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const key = sectionParam(event)
  const data = await readValid(event, objectSchema(SECTIONS[key].fields, requestLang(event)).extend({
    visible: z.boolean().default(true),
    showInCv: z.boolean().default(true),
  }))
  if (await sectionModel(key).countDocuments({ userId: user.id }) >= MAX_ITEMS) {
    const message = requestLang(event) === 'th' ? `หมวดนี้ใส่ได้สูงสุด ${MAX_ITEMS} รายการ` : `This section holds up to ${MAX_ITEMS} items`
    throw createError({ statusCode: 400, statusMessage: 'Too many items', data: { message } })
  }
  // รายการใหม่อยู่บนสุด
  const first: any = await sectionModel(key).findOne({ userId: user.id }).sort({ order: 1 }).lean()
  const created = await sectionModel(key).create({ ...data, userId: user.id, order: (first?.order ?? 0) - 1 })
  return toItem(created.toObject())
})
