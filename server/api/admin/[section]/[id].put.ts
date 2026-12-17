import { z } from 'zod'
import { SECTIONS } from '../../../../shared/sections'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const key = sectionParam(event)
  const id = idParam(event)
  const data = await readValid(event, objectSchema(SECTIONS[key].fields, requestLang(event)).extend({
    visible: z.boolean(),
    showInCv: z.boolean(),
  }))
  await connectDb()
  const updated: any = await sectionModel(key).findByIdAndUpdate(id, data, { returnDocument: 'after' }).lean()
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return toItem(updated)
})
