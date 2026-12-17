import { z } from 'zod'
import { SECTIONS } from '../../../../shared/sections'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const key = sectionParam(event)
  const data = await readValid(event, objectSchema(SECTIONS[key].fields, requestLang(event)).extend({
    visible: z.boolean().default(true),
    showInCv: z.boolean().default(true),
  }))
  await connectDb()
  // รายการใหม่อยู่บนสุด
  const first: any = await sectionModel(key).findOne().sort({ order: 1 }).lean()
  const created = await sectionModel(key).create({ ...data, order: (first?.order ?? 0) - 1 })
  return toItem(created.toObject())
})
