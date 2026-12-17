export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  return getResume({ showInCv: true })
})
