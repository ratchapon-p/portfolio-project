import { z } from 'zod'
import { SECTIONS } from '../../../../shared/sections'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const key = sectionParam(event)
  const id = idParam(event)
  const data = await readValid(event, objectSchema(SECTIONS[key].fields, requestLang(event)).extend({
    visible: z.boolean(),
    showInCv: z.boolean(),
  }))
  const updated: any = await sectionModel(key).findOneAndUpdate({ _id: id, userId: user.id, deletedAt: null }, data, { returnDocument: 'after' }).lean()
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (key === 'projects') await cleanupImages(user.id)
  return toItem(updated)
})
