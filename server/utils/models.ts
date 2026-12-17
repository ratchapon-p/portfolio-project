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

export function sectionModel(key: SectionKey) {
  return model(key, new Schema({
    ...toDefinition(SECTIONS[key].fields),
    visible: { type: Boolean, default: true },
    showInCv: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  }, { timestamps: true, collection: key }))
}

export function profileModel() {
  return model('profile', new Schema(toDefinition(PROFILE_FIELDS), { timestamps: true, collection: 'profile' }))
}
