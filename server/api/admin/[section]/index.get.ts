export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return listItems(user.id, sectionParam(event))
})
