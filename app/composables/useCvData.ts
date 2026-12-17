import { localize, PROFILE_FIELDS, SECTIONS, type Lang, type Resume, type SectionKey } from '~~/shared/sections'

export interface CvProps {
  resume: Resume
  lang: Lang
  showPhoto: boolean
  compact: boolean
  hidden: SectionKey[]
}

/** ข้อมูลที่ CV ทุกรูปแบบใช้ร่วมกัน: แปลภาษาแล้วและตัดหมวดที่ซ่อนออก */
export function useCvData(props: CvProps) {
  const t = computed(() => TITLES[props.lang])
  const p = computed(() => localize(props.resume.profile, PROFILE_FIELDS, props.lang))
  const contacts = computed(() => [p.value.email, p.value.phone, p.value.location].filter(Boolean))
  const links = computed(() => [p.value.website, p.value.github, p.value.linkedin].filter((v): v is string => !!v))
  const noName = computed(() => MESSAGES[props.lang].noName)
  const list = (key: SectionKey) => props.hidden.includes(key)
    ? []
    : props.resume.sections[key].map(item => localize(item, SECTIONS[key].fields, props.lang))
  return { t, p, contacts, links, noName, list }
}
