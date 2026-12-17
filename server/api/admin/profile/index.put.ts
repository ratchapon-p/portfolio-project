import { PROFILE_FIELDS } from '../../../../shared/sections'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const data = await readValid(event, objectSchema(PROFILE_FIELDS, requestLang(event)))
  await profileModel().findOneAndUpdate({ userId: user.id }, data, { upsert: true })
  return getProfile(user.id)
})
