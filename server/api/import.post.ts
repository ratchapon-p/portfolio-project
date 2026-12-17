import { z } from 'zod'
import { PROFILE_FIELDS, SECTION_KEYS, SECTIONS } from '../../shared/sections'

const body = z.object({
  profile: z.record(z.string(), z.unknown()).default({}),
  sections: z.partialRecord(z.enum(SECTION_KEYS as [string, ...string[]]), z.array(z.record(z.string(), z.unknown())).max(MAX_ITEMS)).default({}),
})

// บันทึกข้อมูลที่ผู้ใช้ตรวจแล้วจากการอ่าน CV (ตัวไฟล์ไม่ถูกส่งมาที่นี่)
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lang = requestLang(event)
  const input = await readValid(event, body)
  const fail = (message: string) => createError({ statusCode: 400, statusMessage: 'Invalid data', data: { message } })

  function check(label: string, schema: z.ZodType, value: unknown) {
    const result = schema.safeParse(value)
    if (!result.success) throw fail(`${label}: ${result.error.issues[0]?.message}`)
    return result.data as Record<string, any>
  }

  // ตรวจทุกอย่างให้ผ่านก่อนเขียน จะได้ไม่มีข้อมูลเข้าไปครึ่งเดียว
  const fields = PROFILE_FIELDS.filter(f => f.key in input.profile && f.type !== 'image')
  const profile = fields.length ? check(lang === 'th' ? 'โปรไฟล์' : 'Profile', objectSchema(fields, lang), input.profile) : null

  const additions = []
  for (const key of SECTION_KEYS) {
    const items = input.sections[key]
    if (!items?.length) continue
    const label = SECTIONS[key].label[lang]
    const schema = objectSchema(SECTIONS[key].fields.filter(f => f.type !== 'image'), lang)
    const data = items.map((item, i) => check(`${label} ${i + 1}`, schema, item))
    if (await sectionModel(key).countDocuments({ userId: user.id, deletedAt: null }) + data.length > MAX_ITEMS) {
      throw fail(lang === 'th' ? `${label}: ใส่ได้สูงสุด ${MAX_ITEMS} รายการ` : `${label}: up to ${MAX_ITEMS} items`)
    }
    additions.push({ key, data })
  }

  if (profile) await profileModel().findOneAndUpdate({ userId: user.id }, profile, { upsert: true })
  let added = 0
  for (const { key, data } of additions) {
    // ต่อท้ายรายการเดิม โดยคงลำดับตาม CV
    const last: any = await sectionModel(key).findOne({ userId: user.id }).sort({ order: -1 }).lean()
    const start = (last?.order ?? -1) + 1
    await sectionModel(key).create(data.map((item, i) => ({ ...item, userId: user.id, order: start + i, visible: true, showInCv: true })))
    added += data.length
  }
  return { added, profile: fields.length }
})
