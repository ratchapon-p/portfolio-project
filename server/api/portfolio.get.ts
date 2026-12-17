// ข้อมูลสาธารณะ: เฉพาะรายการที่เปิดให้แสดง และไม่ส่งเบอร์โทรออกไป
export default defineEventHandler(async () => {
  const resume = await getResume({ visible: true })
  const { phone, ...profile } = resume.profile
  return { ...resume, profile }
})
