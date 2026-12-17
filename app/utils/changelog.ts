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
      { type: 'new', text: { th: 'เลือกรูปแบบหน้า portfolio และ CV ได้อย่างละ 3 แบบ พร้อมดูตัวอย่างก่อนใช้', en: 'Three portfolio and three CV templates, with a preview before you switch' } },
      { type: 'new', text: { th: 'นโยบายความเป็นส่วนตัว ดาวน์โหลดข้อมูลของตัวเอง และลบบัญชี', en: 'Privacy policy, download of your own data and account deletion' } },
      { type: 'new', text: { th: 'นำเข้าข้อมูลจาก CV เดิม (PDF หรือข้อความ) อ่านในเครื่องของคุณ ไม่ใช้ AI', en: 'Import from an existing CV (PDF or text), read on your own device without AI' } },
      { type: 'new', text: { th: 'ดาวน์โหลด CV เป็น PDF ที่สร้างจาก server', en: 'Download your CV as a PDF made on the server' } },
      { type: 'new', text: { th: 'อัปโหลดรูปโปรไฟล์และรูปผลงาน', en: 'Upload profile and project images' } },
      { type: 'new', text: { th: 'เลือกเปิดหรือปิดหน้า portfolio ต่อคนอื่นได้', en: 'Choose whether others can see your portfolio page' } },
      { type: 'new', text: { th: 'ถังขยะ: กู้คืนรายการหรือบัญชีที่ลบได้ภายใน 30 วัน', en: 'Trash: restore deleted items or your account within 30 days' } },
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
