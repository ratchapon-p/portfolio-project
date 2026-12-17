import { pickLang, type Lang } from '~~/shared/sections'

export function useLang() {
  const cookie = useCookie<string | null>('lang', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const headers = useRequestHeaders(['accept-language'])
  const lang = useState<Lang>('lang', () => pickLang(cookie.value, headers['accept-language']))
  const t = computed(() => MESSAGES[lang.value])

  function setLang(value: Lang) {
    lang.value = value
    cookie.value = value
  }

  return { lang, t, setLang }
}
