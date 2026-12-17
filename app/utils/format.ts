import type { Lang } from '../../shared/sections'

export function formatMonth(value: string, lang: Lang = 'en') {
  if (!value) return ''
  const [year, month] = value.split('-')
  if (!month) return year!
  // ใช้ปี ค.ศ. ให้ตรงกับที่กรอก
  return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(Number(year), Number(month) - 1, 1)))
}

export function formatPeriod(start: string, end: string, lang: Lang = 'en') {
  if (!start) return formatMonth(end, lang)
  // เริ่มและจบเดือนหรือปีเดียวกัน แสดงครั้งเดียว ไม่เขียนเป็น "2023 – 2023"
  if (start === end) return formatMonth(start, lang)
  const until = end ? formatMonth(end, lang) : (lang === 'th' ? 'ปัจจุบัน' : 'Present')
  return `${formatMonth(start, lang)} – ${until}`
}

export function toLines(text: string) {
  return (text || '').split('\n').map(l => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean)
}

export function shortUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

export const TITLES = {
  en: {
    summary: 'Summary', experiences: 'Experience', projects: 'Projects', skills: 'Skills',
    educations: 'Education', certificates: 'Certificates', awards: 'Awards & Activities', languages: 'Languages',
  },
  th: {
    summary: 'แนะนำตัว', experiences: 'ประสบการณ์', projects: 'ผลงาน', skills: 'ทักษะ',
    educations: 'การศึกษา', certificates: 'ใบรับรอง', awards: 'รางวัลและกิจกรรม', languages: 'ภาษา',
  },
} as const
