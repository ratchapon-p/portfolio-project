// กติกาชื่อในลิงก์ /u/<ชื่อ> ใช้ทั้งฝั่งหน้าเว็บและ server
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/

export const RESERVED_USERNAMES = ['about', 'account', 'admin', 'api', 'auth', 'cv', 'help', 'login', 'owner', 'portfolio', 'privacy', 'root', 'settings', 'support', 'terms', 'www']

export const isValidUsername = (value: string) => USERNAME_PATTERN.test(value) && !RESERVED_USERNAMES.includes(value)

export interface Account {
  username: string
  email: string
  isOwner: boolean
  isPublic: boolean
}

export interface SessionUser {
  id: string
  email: string
  name: string
  username: string
}
