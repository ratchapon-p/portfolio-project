// รูปแบบหน้า portfolio และ CV ใช้ทั้งฝั่งหน้าเว็บและ server
import type { Text } from './sections'

export const PORTFOLIO_TEMPLATES = ['classic', 'plain', 'showcase'] as const
export const CV_TEMPLATES = ['classic', 'sidebar', 'onepage'] as const

export type PortfolioTemplate = typeof PORTFOLIO_TEMPLATES[number]
export type CvTemplate = typeof CV_TEMPLATES[number]

export interface Templates {
  portfolio: PortfolioTemplate
  cv: CvTemplate
}

export const PORTFOLIO_INFO: Record<PortfolioTemplate, { name: Text, about: Text }> = {
  classic: {
    name: { th: 'แถบน้ำเงิน', en: 'Blue band' },
    about: { th: 'หัวหน้าเว็บสีน้ำเงิน แบ่งหมวดชัดเจน เหมาะกับข้อมูลครบทุกด้าน', en: 'Blue header with clearly divided sections, for a complete profile' },
  },
  plain: {
    name: { th: 'เรียบ', en: 'Plain' },
    about: { th: 'เน้นตัวหนังสือ วันที่อยู่ริมซ้าย อ่านไล่ตามเวลาได้ง่าย', en: 'Text first, with dates in the margin for easy reading in order' },
  },
  showcase: {
    name: { th: 'เน้นผลงาน', en: 'Showcase' },
    about: { th: 'ผลงานขึ้นก่อนเป็นการ์ดใหญ่ ข้อมูลส่วนตัวอยู่แถบข้าง', en: 'Projects lead as large cards, with your details in a side panel' },
  },
}

export const CV_INFO: Record<CvTemplate, { name: Text, about: Text }> = {
  classic: {
    name: { th: 'คอลัมน์เดียว (ATS)', en: 'Single column (ATS)' },
    about: { th: 'โครงเรียบที่ระบบคัดใบสมัครอ่านง่าย ยาวกี่หน้าก็ได้', en: 'Simple structure that screening systems read well, any length' },
  },
  sidebar: {
    name: { th: 'แถบข้าง', en: 'Sidebar' },
    about: { th: 'ช่องทางติดต่อและทักษะอยู่แถบซ้าย ประสบการณ์อยู่ฝั่งขวา', en: 'Contacts and skills on the left, experience on the right' },
  },
  onepage: {
    name: { th: 'หน้าเดียว', en: 'One page' },
    about: { th: 'ย่อตัวอักษรให้พอดีกระดาษหนึ่งแผ่นโดยอัตโนมัติ', en: 'Shrinks the type automatically to fit a single sheet' },
  },
}

/** คืนค่าที่อยู่ในรายการ ไม่อย่างนั้นคืน undefined */
export function findTemplate<T extends string>(list: readonly T[], value: unknown): T | undefined {
  return list.find(item => item === value)
}

/** บัญชีเก่ายังไม่มีค่านี้ จึงใช้แบบแรกเป็นค่าตั้งต้น */
export function templatesOf(user: { portfolioTemplate?: unknown, cvTemplate?: unknown } | null | undefined): Templates {
  return {
    portfolio: findTemplate(PORTFOLIO_TEMPLATES, user?.portfolioTemplate) ?? 'classic',
    cv: findTemplate(CV_TEMPLATES, user?.cvTemplate) ?? 'classic',
  }
}
