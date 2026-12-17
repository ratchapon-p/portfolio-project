import { templatesOf } from '../../shared/templates'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const resume = await getResume(user.id, { showInCv: true })
  const saved: any = await userModel().findOne({ _id: user.id }).lean()
  return { ...resume, template: templatesOf(saved).cv, pdf: Boolean(chromePath()) }
})
