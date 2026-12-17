import type { SessionUser } from '../users'

declare module '#auth-utils' {
  interface User extends SessionUser {}
  interface UserSession {
    /** id ของบัญชีที่ลบแล้วและกำลังรอเจ้าของยืนยันกู้คืน */
    restore?: string
  }
}

export {}
