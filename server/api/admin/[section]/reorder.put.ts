import mongoose from 'mongoose'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const key = sectionParam(event)
  const { ids } = await readValid(event, z.object({
    ids: z.array(z.string().refine(v => mongoose.isValidObjectId(v))).max(500),
  }))
  await connectDb()
  await Promise.all(ids.map((id, order) => sectionModel(key).updateOne({ _id: id }, { order })))
  return { ok: true }
})
