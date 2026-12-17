// รูปที่อัปโหลดเก็บในฐานข้อมูล จึงต้องจำกัดทั้งขนาดและจำนวน
export const MAX_IMAGE_BYTES = 500 * 1024
export const MAX_IMAGES = 30
export const IMAGE_PATH = /^\/api\/images\/([a-f0-9]{24})$/
