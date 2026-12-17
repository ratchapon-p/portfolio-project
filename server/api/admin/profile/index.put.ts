import { PROFILE_FIELDS } from '../../../../shared/sections'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const data = await readValid(event, objectSchema(PROFILE_FIELDS, requestLang(event)))
  await connectDb()
  await profileModel().findOneAndUpdate({}, data, { upsert: true })
  return getProfile()
})
