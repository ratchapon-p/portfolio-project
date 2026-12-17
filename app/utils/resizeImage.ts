import { MAX_IMAGE_BYTES } from '~~/shared/images'

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, quality))

/**
 * ย่อรูปใน browser ก่อนอัปโหลด การวาดใหม่ลง canvas ทำให้ข้อมูลแฝงในไฟล์ (เช่น พิกัดที่ถ่าย) หายไปด้วย
 * คืน null ถ้า browser เปิดไฟล์นี้เป็นรูปไม่ได้
 */
export async function resizeImage(file: File, maxEdge: number): Promise<Blob | null> {
  const source = await createImageBitmap(file).catch(() => null)
  if (!source) return null
  const canvas = document.createElement('canvas')
  let edge = Math.min(maxEdge, Math.max(source.width, source.height))

  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = edge / Math.max(source.width, source.height)
    canvas.width = Math.max(1, Math.round(source.width * scale))
    canvas.height = Math.max(1, Math.round(source.height * scale))
    const context = canvas.getContext('2d')!
    context.drawImage(source, 0, 0, canvas.width, canvas.height)
    let blob = await toBlob(canvas, 'image/webp', 0.85)
    // browser ที่เขียน WebP ไม่ได้จะคืน PNG มา ใช้ JPEG แทนและถมพื้นขาวให้ส่วนที่โปร่งใส
    if (blob?.type !== 'image/webp') {
      context.globalCompositeOperation = 'destination-over'
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      blob = await toBlob(canvas, 'image/jpeg', 0.85)
    }
    if (blob && blob.size <= MAX_IMAGE_BYTES) {
      source.close()
      return blob
    }
    edge = Math.round(edge * 0.8)
  }
  source.close()
  return null
}
