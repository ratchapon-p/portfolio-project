// ย้ายไปถังขยะ ไม่ลบจริง
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const key = sectionParam(event)
  const deleted = await sectionModel(key).findOneAndUpdate({ _id: idParam(event), userId: user.id, deletedAt: null }, { $set: { deletedAt: new Date() } })
  if (!deleted) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  await trimTrash(user.id, key)
  return { ok: true }
})
