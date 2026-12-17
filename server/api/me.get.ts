export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return { username: user.username, email: user.email }
})
