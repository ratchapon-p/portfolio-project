import { z } from 'zod'
import { CV_TEMPLATES, PORTFOLIO_TEMPLATES, templatesOf } from '../../../shared/templates'

// ส่งมาเฉพาะค่าที่ต้องการเปลี่ยนก็ได้
const body = z.object({
  portfolio: z.enum(PORTFOLIO_TEMPLATES).optional(),
  cv: z.enum(CV_TEMPLATES).optional(),
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { portfolio, cv } = await readValid(event, body)
  const changes = { ...(portfolio && { portfolioTemplate: portfolio }), ...(cv && { cvTemplate: cv }) }
  if (Object.keys(changes).length) await userModel().updateOne({ _id: user.id }, { $set: changes })
  return templatesOf(await userModel().findOne({ _id: user.id }).lean() as any)
})
