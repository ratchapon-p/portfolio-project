export default defineEventHandler(async (event) => {
  const user = await pendingRestore(event)
  await restoreAccount(String(user._id))
  await signIn(event, user)
  return { ok: true }
})
