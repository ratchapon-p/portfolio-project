import type { H3Event } from 'h3'
import mongoose from 'mongoose'
import { z } from 'zod'
import { pickLang, SECTION_KEYS, type Field, type Lang, type SectionKey } from '../../shared/sections'
import { IMAGE_PATH } from '../../shared/images'

export function requestLang(event: H3Event): Lang {
  return pickLang(getCookie(event, 'lang'), getHeader(event, 'accept-language'))
}

function fieldSchema(field: Field, lang: Lang): z.ZodType {
  const label = field.label[lang]
  const required = lang === 'th' ? `กรุณากรอก${label}` : `${label} is required`
  if (field.type === 'tags') {
    const tags = z.array(z.string().trim().max(80)).max(60)
      .transform(list => list.filter(Boolean))
    return field.required
      ? tags.refine(list => list.length > 0, required)
      : tags.default([])
  }
  if (field.type === 'boolean') return z.boolean().default(false)

  const text = z.string().trim().max(field.type === 'textarea' ? 5000 : 500)
  if (field.required) return text.min(1, required)

  if (field.type === 'url') {
    // รับเฉพาะ http/https กันลิงก์แบบ javascript:
    return text.refine(v => v === '' || /^https?:\/\/\S+$/i.test(v), lang === 'th' ? `${label} ต้องขึ้นต้นด้วย http:// หรือ https://` : `${label} must start with http:// or https://`).default('')
  }
  if (field.type === 'image') {
    // รูปที่อัปโหลดไว้ หรือลิงก์ http/https จากที่อื่น
    return text.refine(v => v === '' || IMAGE_PATH.test(v) || /^https?:\/\/\S+$/i.test(v), lang === 'th' ? `${label} ไม่ถูกต้อง` : `${label} is not valid`).default('')
  }
  if (field.type === 'month') {
    return text.refine(v => v === '' || /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(v), lang === 'th' ? `${label} ใช้รูปแบบ 2024-05 หรือ 2024` : `${label} must look like 2024-05 or 2024`).default('')
  }
  return text.default('')
}

export function objectSchema(fields: Field[], lang: Lang) {
  return z.object(Object.fromEntries(fields.map(f => [f.key, fieldSchema(f, lang)])))
}

export async function readValid<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.infer<T>> {
  const result = schema.safeParse(await readBody(event))
  if (!result.success) {
    const message = result.error.issues[0]?.message || (requestLang(event) === 'th' ? 'ข้อมูลไม่ถูกต้อง' : 'Invalid data')
    throw createError({ statusCode: 400, statusMessage: 'Invalid data', data: { message } })
  }
  return result.data
}

export function sectionParam(event: H3Event): SectionKey {
  const key = getRouterParam(event, 'section') as SectionKey
  if (!SECTION_KEYS.includes(key)) throw createError({ statusCode: 404, statusMessage: 'Unknown section' })
  return key
}

export function idParam(event: H3Event): string {
  const id = getRouterParam(event, 'id') || ''
  if (!mongoose.isValidObjectId(id)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return id
}
