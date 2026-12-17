// ใส่ข้อมูลตั้งต้นจาก scripts/seed-data.local.json ลง MongoDB
//   npm run seed                 เติมเฉพาะหมวดที่ยังว่าง
//   npm run seed -- --replace    ลบข้อมูลเดิมในหมวดที่มีใน seed แล้วใส่ใหม่
import { readFile } from 'node:fs/promises'
import mongoose from 'mongoose'
import { PROFILE_FIELDS, SECTIONS } from '../shared/sections.ts'

const replace = process.argv.includes('--replace')
const data = JSON.parse(await readFile(new URL('./seed-data.local.json', import.meta.url), 'utf8'))

function toDocument(fields, input, label) {
  const unknown = Object.keys(input).filter(key => !fields.some(f => f.key === key))
  if (unknown.length) throw new Error(`${label}: ไม่รู้จักช่อง ${unknown.join(', ')}`)
  return Object.fromEntries(fields.map(f => [f.key, input[f.key] ?? (f.type === 'tags' ? [] : '')]))
}

// ตรวจข้อมูลให้ครบก่อนแตะฐานข้อมูล
const profile = toDocument(PROFILE_FIELDS, data.profile, 'profile')
const sections = Object.entries(data.sections).map(([key, items]) => {
  if (!SECTIONS[key]) throw new Error(`ไม่รู้จักหมวด ${key}`)
  const now = new Date()
  return [key, items.map(({ showInCv = true, ...item }, order) => ({
    ...toDocument(SECTIONS[key].fields, item, key),
    visible: true,
    showInCv,
    order,
    createdAt: now,
    updatedAt: now,
  }))]
})

if (!process.env.CONNECTION_STRING) throw new Error('ไม่พบ CONNECTION_STRING ใน .env')

try {
  await mongoose.connect(process.env.CONNECTION_STRING, {
    dbName: process.env.MONGODB_DB || 'portfolio',
    serverSelectionTimeoutMS: 8000,
  })
  const db = mongoose.connection.db

  for (const [name, docs] of [['profile', [profile]], ...sections]) {
    const collection = db.collection(name)
    if (await collection.findOne({})) {
      if (!replace) {
        console.log(`ข้าม ${name}: มีข้อมูลอยู่แล้ว`)
        continue
      }
      await collection.deleteMany({})
    }
    await collection.insertMany(docs)
    console.log(`ใส่ ${name}: ${docs.length} รายการ`)
  }
}
catch (error) {
  console.error('seed ไม่สำเร็จ:', error.message)
  process.exitCode = 1
}
finally {
  await mongoose.disconnect()
}
