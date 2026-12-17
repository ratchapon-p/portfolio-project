import type { Lang } from '~~/shared/sections'

export type ChangeType = 'new' | 'fix' | 'improve'

export interface Release {
  version: string
  // วันที่ปล่อยจริง (YYYY-MM-DD) เว้นว่างไว้ถ้ายังพัฒนาอยู่หรือไม่ได้จดไว้
  date?: string
  unreleased?: boolean
  changes: { type: ChangeType, text: Record<Lang, string> }[]
}

// รายการใหม่สุดอยู่บนสุด ตัวบนสุดคือเวอร์ชันของแอป
// ออกเวอร์ชันใหม่: เพิ่มรายการที่นี่ แล้วแก้ version ใน package.json และ tag ใน docker-compose.yml ให้ตรงกัน
export const RELEASES: Release[] = [
  {
    version: '1.0.3',
    unreleased: true,
    changes: [
      { type: 'new', text: { th: 'สมัครและเข้าสู่ระบบด้วย Google ข้อมูลของแต่ละคนแยกจากกัน', en: 'Sign up with Google, with separate content for each member' } },
      { type: 'new', text: { th: 'ลิงก์ portfolio ของแต่ละคนที่ /u/ชื่อ และเปลี่ยนชื่อลิงก์ได้', en: 'A personal portfolio link at /u/name that you can rename' } },
      { type: 'new', text: { th: 'หน้าแรกแนะนำบริการ', en: 'New home page introducing the service' } },
      { type: 'new', text: { th: 'หน้าเวอร์ชันและรายการอัปเดตเป็นหน้าแรกของส่วนแก้ไขข้อมูล', en: 'Version and release notes page as the first admin screen' } },
    ],
  },
  {
    version: '1.0.2',
    changes: [
      { type: 'improve', text: { th: 'รองรับ nginx กลางหน้าเครื่อง พร้อม HTTPS จาก certbot', en: 'Runs behind a shared nginx with HTTPS from certbot' } },
      { type: 'improve', text: { th: 'กำหนดได้ว่าจะอ่าน IP ผู้ใช้จาก header ไหน (CLIENT_IP_HEADER)', en: 'Configurable header for the visitor IP (CLIENT_IP_HEADER)' } },
    ],
  },
  {
    version: '1.0.1',
    changes: [
      { type: 'fix', text: { th: 'จำกัดการ login ผิดตาม IP จริงของแต่ละคน เมื่ออยู่หลัง proxy', en: 'Failed sign-in limit applies per visitor when behind a proxy' } },
    ],
  },
  {
    version: '1.0.0',
    changes: [
      { type: 'new', text: { th: 'หน้า portfolio และหน้าแก้ไขข้อมูล', en: 'Portfolio page and content editor' } },
      { type: 'new', text: { th: 'ส่งออกเป็น CV (PDF)', en: 'CV export to PDF' } },
      { type: 'new', text: { th: 'สองภาษา ไทยและอังกฤษ', en: 'Thai and English' } },
      { type: 'new', text: { th: 'ธีมสว่างและมืด', en: 'Light and dark themes' } },
      { type: 'new', text: { th: 'สำรองข้อมูลเป็นไฟล์', en: 'Data backup download' } },
      { type: 'new', text: { th: 'deploy ด้วย Docker', en: 'Docker deployment' } },
    ],
  },
]

export const APP_VERSION = RELEASES[0]!.version
