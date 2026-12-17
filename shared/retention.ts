// ของที่ลบจะถูกเก็บไว้กี่วันก่อนลบถาวร ใช้ทั้ง server, หน้าถังขยะ และนโยบายความเป็นส่วนตัว
export const TRASH_DAYS = 30

export const purgeDate = (deletedAt: Date | string) => new Date(new Date(deletedAt).getTime() + TRASH_DAYS * 86_400_000)

export interface TrashEntry {
  section: string
  id: string
  title: Record<'en' | 'th', string>
  deletedAt: string
  purgeAt: string
}
