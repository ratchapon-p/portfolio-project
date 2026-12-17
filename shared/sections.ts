/**
 * นิยามหมวดข้อมูลทั้งหมดที่เดียว
 * ฟอร์มหน้า admin, การตรวจข้อมูล และ schema ของ MongoDB สร้างจากไฟล์นี้
 *
 * ช่องที่มี i18n: true จะได้ช่องภาษาไทยเพิ่มอีกช่องอัตโนมัติ (ชื่อช่องลงท้าย Th)
 * ช่องหลักใช้แสดงในโหมดภาษาอังกฤษ และเป็นค่าสำรองเมื่อยังไม่ได้กรอกภาษาไทย
 */
export type Lang = 'en' | 'th'
export type Text = Record<Lang, string>
export type FieldType = 'text' | 'textarea' | 'month' | 'url' | 'tags' | 'boolean'

export interface Field {
  key: string
  label: Text
  type: FieldType
  required?: boolean
  i18n?: boolean
  placeholder?: string
  help?: Text
}

export interface Section {
  label: Text
  titleKey: string
  subtitleKey: string
  fields: Field[]
}

export function pickLang(saved?: string | null, acceptLanguage?: string | null): Lang {
  if (saved === 'th' || saved === 'en') return saved
  return acceptLanguage?.trim().toLowerCase().startsWith('th') ? 'th' : 'en'
}

function withThai(fields: Field[]): Field[] {
  return fields.flatMap(field => field.i18n
    ? [field, {
        ...field,
        key: `${field.key}Th`,
        i18n: false,
        required: false,
        placeholder: undefined,
        label: { th: `${field.label.th} (ภาษาไทย)`, en: `${field.label.en} (Thai)` },
        help: { th: 'เว้นว่างเพื่อใช้ข้อความจากช่องด้านบน', en: 'Leave empty to use the text above' },
      }]
    : [field])
}

/** คืนสำเนาที่แทนช่องหลักด้วยข้อความภาษาไทย (ถ้ามี) */
export function localize<T extends Record<string, any>>(record: T, fields: Field[], lang: Lang): T {
  if (lang !== 'th') return record
  const out: Record<string, any> = { ...record }
  for (const field of fields) {
    if (field.i18n && record[`${field.key}Th`]) out[field.key] = record[`${field.key}Th`]
  }
  return out as T
}

const onePerLine: Text = { th: 'บรรทัดละหนึ่งข้อ', en: 'One point per line' }
const commaSeparated: Text = { th: 'คั่นด้วยจุลภาค', en: 'Separate with commas' }
const technologies: Text = { th: 'เทคโนโลยีที่ใช้', en: 'Technologies' }
const location: Text = { th: 'สถานที่', en: 'Location' }

const period: Field[] = [
  { key: 'startDate', label: { th: 'เริ่ม', en: 'Start' }, type: 'month', placeholder: '2024-05', help: { th: 'ปี-เดือน หรือปีอย่างเดียว', en: 'Year-month, or year only' } },
  { key: 'endDate', label: { th: 'สิ้นสุด', en: 'End' }, type: 'month', placeholder: '2026-03', help: { th: 'เว้นว่างถ้ายังทำอยู่', en: 'Leave empty if ongoing' } },
]

export const SECTIONS = {
  experiences: {
    label: { th: 'ประสบการณ์ทำงาน', en: 'Experience' },
    titleKey: 'role',
    subtitleKey: 'company',
    fields: withThai([
      { key: 'role', label: { th: 'ตำแหน่ง', en: 'Position' }, type: 'text', required: true, i18n: true },
      { key: 'company', label: { th: 'บริษัท / องค์กร', en: 'Company' }, type: 'text', required: true, i18n: true },
      { key: 'location', label: location, type: 'text', i18n: true },
      ...period,
      { key: 'description', label: { th: 'ทำอะไรบ้าง', en: 'What you did' }, type: 'textarea', help: onePerLine, i18n: true },
      { key: 'tags', label: technologies, type: 'tags', help: commaSeparated },
    ]),
  },
  projects: {
    label: { th: 'ผลงาน', en: 'Projects' },
    titleKey: 'name',
    subtitleKey: 'summary',
    fields: withThai([
      { key: 'name', label: { th: 'ชื่อผลงาน', en: 'Project name' }, type: 'text', required: true, i18n: true },
      { key: 'summary', label: { th: 'สรุปสั้น ๆ', en: 'Short summary' }, type: 'text', i18n: true },
      { key: 'description', label: { th: 'รายละเอียด', en: 'Details' }, type: 'textarea', help: onePerLine, i18n: true },
      { key: 'tags', label: technologies, type: 'tags', help: commaSeparated },
      { key: 'url', label: { th: 'ลิงก์เว็บ', en: 'Website link' }, type: 'url', placeholder: 'https://' },
      { key: 'repoUrl', label: { th: 'ลิงก์ซอร์สโค้ด', en: 'Source code link' }, type: 'url', placeholder: 'https://' },
      { key: 'imageUrl', label: { th: 'ลิงก์รูปภาพ', en: 'Image link' }, type: 'url', placeholder: 'https://' },
    ]),
  },
  skills: {
    label: { th: 'ทักษะ', en: 'Skills' },
    titleKey: 'category',
    subtitleKey: 'items',
    fields: withThai([
      { key: 'category', label: { th: 'กลุ่ม', en: 'Group' }, type: 'text', required: true, placeholder: 'Frontend', i18n: true },
      { key: 'items', label: { th: 'ทักษะในกลุ่ม', en: 'Skills in this group' }, type: 'tags', required: true, help: commaSeparated },
    ]),
  },
  educations: {
    label: { th: 'การศึกษา', en: 'Education' },
    titleKey: 'school',
    subtitleKey: 'degree',
    fields: withThai([
      { key: 'school', label: { th: 'สถาบัน', en: 'School' }, type: 'text', required: true, i18n: true },
      { key: 'degree', label: { th: 'วุฒิ / สาขา', en: 'Degree' }, type: 'text', i18n: true },
      ...period,
      { key: 'gpa', label: { th: 'เกรดเฉลี่ย', en: 'GPA' }, type: 'text' },
      { key: 'description', label: { th: 'รายละเอียดเพิ่มเติม', en: 'More details' }, type: 'textarea', i18n: true },
    ]),
  },
  certificates: {
    label: { th: 'ใบรับรอง', en: 'Certificates' },
    titleKey: 'name',
    subtitleKey: 'issuer',
    fields: [
      { key: 'name', label: { th: 'ชื่อใบรับรอง', en: 'Certificate name' }, type: 'text', required: true },
      { key: 'issuer', label: { th: 'ออกโดย', en: 'Issued by' }, type: 'text' },
      { key: 'date', label: { th: 'ได้รับเมื่อ', en: 'Date' }, type: 'month', placeholder: '2025-08' },
      { key: 'url', label: { th: 'ลิงก์ตรวจสอบ', en: 'Verification link' }, type: 'url', placeholder: 'https://' },
    ],
  },
  awards: {
    label: { th: 'รางวัลและกิจกรรม', en: 'Awards & Activities' },
    titleKey: 'name',
    subtitleKey: 'organizer',
    fields: withThai([
      { key: 'name', label: { th: 'ชื่อรางวัล / กิจกรรม', en: 'Award or activity' }, type: 'text', required: true, i18n: true },
      { key: 'organizer', label: { th: 'ผู้จัด', en: 'Organizer' }, type: 'text', i18n: true },
      { key: 'date', label: { th: 'เมื่อ', en: 'Date' }, type: 'month', placeholder: '2025-11' },
      { key: 'description', label: { th: 'รายละเอียด', en: 'Details' }, type: 'textarea', i18n: true },
    ]),
  },
  languages: {
    label: { th: 'ภาษา', en: 'Languages' },
    titleKey: 'name',
    subtitleKey: 'level',
    fields: withThai([
      { key: 'name', label: { th: 'ภาษา', en: 'Language' }, type: 'text', required: true, i18n: true },
      { key: 'level', label: { th: 'ระดับ', en: 'Level' }, type: 'text', placeholder: 'Native / IELTS 6.0', i18n: true },
    ]),
  },
} satisfies Record<string, Section>

export type SectionKey = keyof typeof SECTIONS
export const SECTION_KEYS = Object.keys(SECTIONS) as SectionKey[]

export const PROFILE_FIELDS: Field[] = withThai([
  { key: 'name', label: { th: 'ชื่อ-นามสกุล', en: 'Full name' }, type: 'text', required: true, i18n: true },
  { key: 'headline', label: { th: 'คำแนะนำตัวหนึ่งบรรทัด', en: 'Headline' }, type: 'text', placeholder: 'Full-stack Developer', i18n: true },
  { key: 'summary', label: { th: 'เกี่ยวกับตัวเรา', en: 'About you' }, type: 'textarea', i18n: true },
  { key: 'email', label: { th: 'อีเมล', en: 'Email' }, type: 'text' },
  { key: 'phone', label: { th: 'เบอร์โทร', en: 'Phone' }, type: 'text', help: { th: 'แสดงเฉพาะใน CV ไม่ขึ้นหน้า portfolio', en: 'Shown on the CV only, never on the portfolio' } },
  { key: 'location', label: { th: 'ที่อยู่ (จังหวัด / ประเทศ)', en: 'Location' }, type: 'text', i18n: true },
  { key: 'website', label: { th: 'เว็บไซต์', en: 'Website' }, type: 'url', placeholder: 'https://' },
  { key: 'github', label: { th: 'GitHub', en: 'GitHub' }, type: 'url', placeholder: 'https://github.com/' },
  { key: 'linkedin', label: { th: 'LinkedIn', en: 'LinkedIn' }, type: 'url', placeholder: 'https://linkedin.com/in/' },
  { key: 'photoUrl', label: { th: 'ลิงก์รูปโปรไฟล์', en: 'Profile photo link' }, type: 'url', placeholder: 'https://' },
])

export interface Item {
  id: string
  visible: boolean
  showInCv: boolean
  [key: string]: any
}

export type Profile = Record<string, string>

export interface Resume {
  profile: Profile
  sections: Record<SectionKey, Item[]>
}
