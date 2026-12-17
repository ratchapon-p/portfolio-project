// ใช้กับ healthcheck ของ Docker (ไม่แตะฐานข้อมูล)
export default defineEventHandler(() => ({ ok: true }))
