// สำรองข้อมูลทั้งหมดเป็นไฟล์ JSON
export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const resume = await getResume()
  setHeader(event, 'Content-Disposition', 'attachment; filename="portfolio-backup.json"')
  return resume
})
