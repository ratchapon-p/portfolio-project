import mongoose, { Schema, type Model } from 'mongoose'
import { PROFILE_FIELDS, SECTIONS, type Field, type SectionKey } from '../../shared/sections'

function toDefinition(fields: Field[]) {
  return Object.fromEntries(fields.map((field) => {
    if (field.type === 'tags') return [field.key, { type: [String], default: [] }]
    if (field.type === 'boolean') return [field.key, { type: Boolean, default: false }]
    return [field.key, { type: String, default: '' }]
  }))
}

function model(name: string, schema: Schema): Model<any> {
  return (mongoose.models[name] as Model<any>) || mongoose.model(name, schema)
}

// เจ้าของข้อมูล ทุกคำสั่งอ่านและเขียนต้องกรองด้วยช่องนี้
const owner = { type: Schema.Types.ObjectId, ref: 'users', required: true } as const

export function userModel() {
  const schema = new Schema({
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    googleId: { type: String },
    username: { type: String, required: true, unique: true },
    name: { type: String, default: '' },
    isOwner: { type: Boolean, default: false },
  }, { timestamps: true, collection: 'users' })
  // บัญชีที่ยังไม่เคยเข้าด้วย Google ไม่มี googleId
  schema.index({ googleId: 1 }, { unique: true, partialFilterExpression: { googleId: { $exists: true } } })
  return model('user', schema)
}

export function sectionModel(key: SectionKey) {
  const schema = new Schema({
    userId: owner,
    ...toDefinition(SECTIONS[key].fields),
    visible: { type: Boolean, default: true },
    showInCv: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  }, { timestamps: true, collection: key })
  schema.index({ userId: 1, order: 1 })
  return model(key, schema)
}

export function profileModel() {
  const schema = new Schema({ userId: owner, ...toDefinition(PROFILE_FIELDS) }, { timestamps: true, collection: 'profile' })
  // หนึ่งคนมีโปรไฟล์เดียว ข้อมูลเก่าที่ยังไม่มีเจ้าของไม่ถูกนับ
  schema.index({ userId: 1 }, { unique: true, partialFilterExpression: { userId: { $exists: true } } })
  return model('profile', schema)
}
