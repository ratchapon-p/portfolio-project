export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  await connectDb()
  return getProfile()
})
