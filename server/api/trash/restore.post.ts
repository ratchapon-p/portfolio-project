import mongoose from 'mongoose'
import { z } from 'zod'
import { SECTION_KEYS, type SectionKey } from '../../../shared/sections'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { section, id } = await readValid(event, z.object({
    section: z.enum(SECTION_KEYS as [SectionKey, ...SectionKey[]]),
    id: z.string().refine(v => mongoose.isValidObjectId(v)),
  }))
  if (await sectionModel(section).countDocuments({ userId: user.id, deletedAt: null }) >= MAX_ITEMS) {
    const message = requestLang(event) === 'th' ? `หมวดนี้ใส่ได้สูงสุด ${MAX_ITEMS} รายการ` : `This section holds up to ${MAX_ITEMS} items`
    throw createError({ statusCode: 400, statusMessage: 'Too many items', data: { message } })
  }
  const restored = await sectionModel(section).findOneAndUpdate({ _id: id, userId: user.id, deletedAt: { $ne: null } }, { $unset: { deletedAt: 1 } })
  if (!restored) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { ok: true }
})
