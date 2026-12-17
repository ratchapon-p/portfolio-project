import type { Lang, Profile, Resume } from '~~/shared/sections'

export interface PortfolioProps {
  profile: Profile
  sections: Resume['sections']
  lang: Lang
  isMine: boolean
  loggedIn: boolean
  /** อยู่ในกรอบตัวอย่าง ไม่ต้องแสดงเมนู */
  embedded: boolean
}

export function usePortfolio(props: PortfolioProps) {
  const links = computed(() => (['website', 'github', 'linkedin'] as const).filter(key => props.profile[key]))
  const isEmpty = computed(() => !props.profile.name && Object.values(props.sections).every(list => list.length === 0))
  const titles = computed(() => TITLES[props.lang])
  return { links, isEmpty, titles }
}
