// ข้อมูลสาธารณะสำหรับหน้าแรกและหน้า login
export default defineEventHandler(async (event) => {
  const { clientId, clientSecret } = useRuntimeConfig(event).oauth?.google ?? {}
  let example: string | null = null
  try {
    await connectDb()
    const owner: any = await userModel().findOne({ isOwner: true }).lean()
    example = owner && !owner.deletedAt && owner.isPublic !== false ? owner.username : null
  }
  catch {
    // หน้าแรกต้องเปิดได้แม้ฐานข้อมูลล่ม แค่ไม่มีลิงก์ตัวอย่าง
  }
  return {
    example,
    google: Boolean(clientId && clientSecret),
    password: Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD),
    signupOpen: signupOpen(),
    controller: controllerName(),
    contact: contactEmail(),
  }
})
