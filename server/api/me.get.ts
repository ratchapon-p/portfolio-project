export default defineEventHandler(async (event) => {
  return accountOf(await requireUser(event))
})
