// ลบถาวรของที่ครบกำหนด ตอน server เริ่มทำงานและทุก 6 ชั่วโมง
const EVERY_MS = 6 * 60 * 60 * 1000

export default defineNitroPlugin((nitro) => {
  if (!process.env.CONNECTION_STRING) return
  const run = async () => {
    try {
      const accounts = await purgeExpired()
      if (accounts) console.info(`[purge] removed ${accounts} expired account(s)`)
    }
    catch (error) {
      console.error('[purge] failed:', (error as Error).message)
    }
  }
  // รอให้ server พร้อมก่อน จะได้ไม่ถ่วงการเริ่มทำงาน
  const first = setTimeout(run, 30_000)
  const timer = setInterval(run, EVERY_MS)
  first.unref()
  timer.unref()
  nitro.hooks.hook('close', () => {
    clearTimeout(first)
    clearInterval(timer)
  })
})
