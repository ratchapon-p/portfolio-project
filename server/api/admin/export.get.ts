// สำรองข้อมูลของตัวเองเป็นไฟล์ JSON
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const resume = await getResume(user.id)
  setHeader(event, 'Content-Disposition', 'attachment; filename="portfolio-backup.json"')
  return resume
})
