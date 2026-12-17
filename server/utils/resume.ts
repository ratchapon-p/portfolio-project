import { PROFILE_FIELDS, SECTION_KEYS, SECTIONS, type Item, type Profile, type Resume, type SectionKey } from '../../shared/sections'

export function toItem(doc: any): Item {
  const { _id, __v, createdAt, updatedAt, order, ...rest } = doc
  return { ...rest, id: String(_id) } as Item
}

export async function listItems(key: SectionKey, filter: Record<string, unknown> = {}) {
  const docs = await sectionModel(key).find(filter).sort({ order: 1, createdAt: -1 }).lean()
  return docs.map(toItem)
}

export async function getProfile(): Promise<Profile> {
  const doc: any = await profileModel().findOne().lean()
  return Object.fromEntries(PROFILE_FIELDS.map(f => [f.key, doc?.[f.key] ?? '']))
}

export async function getResume(filter: Record<string, unknown> = {}): Promise<Resume> {
  await connectDb()
  const [profile, ...lists] = await Promise.all([
    getProfile(),
    ...SECTION_KEYS.map(key => listItems(key, filter)),
  ])
  const sections = Object.fromEntries(Object.keys(SECTIONS).map((key, i) => [key, lists[i]])) as Resume['sections']
  return { profile, sections }
}
