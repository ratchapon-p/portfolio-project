export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const key = sectionParam(event)
  const id = idParam(event)
  await connectDb()
  await sectionModel(key).findByIdAndDelete(id)
  return { ok: true }
})
