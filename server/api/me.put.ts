import { z } from 'zod'
import { isValidUsername } from '../../shared/users'

// ส่งมาเฉพาะค่าที่ต้องการเปลี่ยนก็ได้
const body = z.object({
  username: z.string().trim().toLowerCase().max(100).optional(),
  isPublic: z.boolean().optional(),
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const say = (th: string, en: string) => ({ message: requestLang(event) === 'th' ? th : en })
  const { username, isPublic } = await readValid(event, body)
  if (username !== undefined && !isValidUsername(username)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid username', data: say('ใช้ a-z, 0-9 และ - ยาว 3 ถึง 30 ตัว ห้ามขึ้นต้นหรือลงท้ายด้วย - และบางคำถูกสงวนไว้', 'Use 3 to 30 characters: a-z, 0-9 and -, not starting or ending with -. Some words are reserved.') })
  }
  const taken = () => createError({ statusCode: 409, statusMessage: 'Username taken', data: say('ชื่อนี้มีคนใช้แล้ว', 'That name is taken') })
  if (username) {
    const other: any = await userModel().findOne({ username }).lean()
    if (other && String(other._id) !== user.id) throw taken()
  }
  const changes = { ...(username && { username }), ...(isPublic !== undefined && { isPublic }) }
  try {
    if (Object.keys(changes).length) await userModel().updateOne({ _id: user.id }, { $set: changes })
  }
  catch (error) {
    if ((error as { code?: number }).code === 11000) throw taken()
    throw error
  }
  const next = { ...user, ...changes }
  if (username) await signIn(event, next)
  return accountOf(next)
})
