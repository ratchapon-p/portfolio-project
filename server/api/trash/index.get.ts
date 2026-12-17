import { SECTIONS, SECTION_KEYS } from '../../../shared/sections'
import { purgeDate, type TrashEntry } from '../../../shared/retention'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lists = await Promise.all(SECTION_KEYS.map(async (key) => {
    const docs: any[] = await sectionModel(key).find({ userId: user.id, deletedAt: { $ne: null } }).lean()
    const field = SECTIONS[key].titleKey
    return docs.map((doc): TrashEntry => ({
      section: key,
      id: String(doc._id),
      title: { en: String(doc[field] ?? ''), th: String(doc[`${field}Th`] || doc[field] || '') },
      deletedAt: new Date(doc.deletedAt).toISOString(),
      purgeAt: purgeDate(doc.deletedAt).toISOString(),
    }))
  }))
  return lists.flat().sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
})
