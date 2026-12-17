import { existsSync } from 'node:fs'
import type { H3Event } from 'h3'
import puppeteer from 'puppeteer-core'

const CANDIDATES = [
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
]

/** ตำแหน่ง Chrome ในเครื่อง คืนค่าว่างถ้าไม่มี (ยังพิมพ์จาก browser ของผู้ใช้ได้) */
export const chromePath = () => process.env.CHROME_PATH || CANDIDATES.find(path => existsSync(path)) || ''

/** ที่อยู่ของเว็บตัวเองที่ Chrome ในเครื่องจะเปิด ไม่ใช้ Host header ตอนใช้งานจริง เพราะผู้เรียกแก้ได้ */
export function renderOrigin(event: H3Event) {
  if (process.env.RENDER_ORIGIN) return process.env.RENDER_ORIGIN
  if (import.meta.dev) return `http://localhost:${getRequestURL(event).port || 3000}`
  return `http://127.0.0.1:${process.env.NITRO_PORT || process.env.PORT || 3000}`
}

const TIMEOUT_MS = import.meta.dev ? 90_000 : 30_000

export async function renderPdf(url: URL, cookie: { name: string, value: string }) {
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-extensions',
      '--no-first-run',
      // หน้า CV มีลิงก์รูปที่ผู้ใช้ใส่เองได้ ห้าม Chrome บน server ออกไปที่อื่น (กัน SSRF)
      `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE ${url.hostname}`,
    ],
  })
  // งานค้างต้องไม่ทำให้คิวหยุด
  const killer = setTimeout(() => browser.process()?.kill('SIGKILL'), TIMEOUT_MS + 5000)
  try {
    await browser.defaultBrowserContext().setCookie({ ...cookie, domain: url.hostname, path: '/', httpOnly: true })
    const page = await browser.newPage()
    page.setDefaultTimeout(TIMEOUT_MS)
    await page.setViewport({ width: 1000, height: 1400 })
    await page.setRequestInterception(true)
    page.on('request', (request) => {
      const target = new URL(request.url())
      if (target.protocol === 'data:' || target.origin === url.origin) void request.continue()
      else void request.abort()
    })
    const response = await page.goto(url.href, { waitUntil: 'load' })
    if (!response?.ok()) throw new Error(`render page answered ${response?.status()}`)
    // หน้า CV ติดธงเมื่อฟอนต์ รูป และการย่อหน้าเดียวเสร็จแล้ว
    await page.waitForFunction('document.documentElement.dataset.cvReady === "1"')
    return Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true }))
  }
  finally {
    clearTimeout(killer)
    await browser.close().catch(() => {})
  }
}
