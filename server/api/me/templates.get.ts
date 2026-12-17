import { templatesOf } from '../../../shared/templates'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  return templatesOf(await userModel().findOne({ _id: user.id }).lean() as any)
})
