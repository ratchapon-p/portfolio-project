export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const key = sectionParam(event)
  await connectDb()
  return listItems(key)
})
