export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const key = sectionParam(event)
  const deleted = await sectionModel(key).findOneAndDelete({ _id: idParam(event), userId: user.id })
  if (!deleted) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { ok: true }
})
