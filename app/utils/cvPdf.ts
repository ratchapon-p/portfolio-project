import type { CvLine, PdfPiece } from './cvParse'

const MAX_PAGES = 10

/** อ่านข้อความจาก PDF ใน browser ของผู้ใช้เอง ไฟล์ไม่ถูกส่งไปที่ server */
export async function readCvPdf(file: File): Promise<CvLine[]> {
  // โหลดเมื่อใช้เท่านั้น ใช้ build แบบ legacy เพื่อรองรับ browser ที่ไม่ใหม่มาก
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const worker = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  try {
    const document = await task.promise
    const lines: CvLine[] = []
    for (let number = 1; number <= Math.min(document.numPages, MAX_PAGES); number++) {
      const page = await document.getPage(number)
      const { items } = await page.getTextContent()
      const pieces = items.flatMap((item): PdfPiece[] => 'str' in item && item.str.trim()
        ? [{ text: item.str, x: item.transform[4], y: item.transform[5], width: item.width, size: Math.hypot(item.transform[2], item.transform[3]) || item.height }]
        : [])
      lines.push(...pageToLines(pieces, page.getViewport({ scale: 1 }).width, number))
    }
    return lines
  }
  finally {
    await task.destroy()
  }
}
