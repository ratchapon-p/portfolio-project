import { z } from 'zod'
import { SECTION_KEYS, type SectionKey } from '../../../shared/sections'
import { CV_TEMPLATES } from '../../../shared/templates'

const body = z.object({
  template: z.enum(CV_TEMPLATES),
  lang: z.enum(['th', 'en']),
  photo: z.boolean(),
  compact: z.boolean(),
  hidden: z.array(z.enum(SECTION_KEYS as [SectionKey, ...SectionKey[]])).max(SECTION_KEYS.length),
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const options = await readValid(event, body)
  const fail = (statusCode: number, th: string, en: string) => createError({ statusCode, statusMessage: 'PDF failed', data: { message: requestLang(event) === 'th' ? th : en } })
  if (!chromePath()) throw fail(503, 'server นี้ยังสร้าง PDF ไม่ได้ ใช้ปุ่มพิมพ์จาก browser แทน', 'This server cannot make PDFs. Use Print from browser instead.')

  const name = useRuntimeConfig(event).session?.name || 'nuxt-auth-session'
  const url = new URL('/cv', renderOrigin(event))
  url.search = new URLSearchParams({
    render: '1',
    template: options.template,
    lang: options.lang,
    photo: options.photo ? '1' : '0',
    compact: options.compact ? '1' : '0',
    hidden: options.hidden.join(','),
  }).toString()

  let pdf: Buffer
  try {
    pdf = await enqueue(user.id, async () => {
      // ปิดหน้าไปแล้วระหว่างรอคิว ไม่ต้องทำ
      if (event.node.res.destroyed) throw new Error('client left')
      return renderPdf(url, { name, value: getCookie(event, name)! })
    })
  }
  catch (error) {
    if (error instanceof QueueRefused) {
      throw error.reason === 'duplicate'
        ? fail(429, 'กำลังสร้าง PDF ของคุณอยู่ รอให้เสร็จก่อน', 'Your PDF is already being made. Wait for it to finish.')
        : fail(429, 'มีคนสร้าง PDF อยู่หลายคน ลองใหม่อีกครั้งในอีกสักครู่', 'Many PDFs are being made right now. Try again shortly.')
    }
    console.error('[pdf] failed:', (error as Error).message)
    throw fail(500, 'สร้าง PDF ไม่สำเร็จ ลองอีกครั้ง หรือใช้ปุ่มพิมพ์จาก browser', 'Couldn’t make the PDF. Try again, or use Print from browser.')
  }

  const owner = (await getProfile(user.id)).name || user.username
  setHeader(event, 'Content-Type', 'application/pdf')
  setHeader(event, 'Content-Disposition', `attachment; filename="cv.pdf"; filename*=UTF-8''${encodeURIComponent(`${owner} - CV.pdf`)}`)
  setHeader(event, 'Cache-Control', 'no-store')
  return pdf
})
