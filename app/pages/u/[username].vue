<script setup lang="ts">
import { PortfolioClassic, PortfolioPlain, PortfolioShowcase } from '#components'
import { localize, PROFILE_FIELDS, SECTIONS, SECTION_KEYS, type Resume } from '~~/shared/sections'
import { findTemplate, PORTFOLIO_INFO, PORTFOLIO_TEMPLATES, type PortfolioTemplate } from '~~/shared/templates'

const route = useRoute()
const username = computed(() => String(route.params.username).toLowerCase())
const { data, error } = await useFetch<Resume & { template: PortfolioTemplate, isPublic: boolean }>(() => `/api/u/${encodeURIComponent(username.value)}`)
const { loggedIn, user } = useUserSession()
const isMine = computed(() => user.value?.username === username.value)
const missing = computed(() => error.value?.statusCode === 404)
if (import.meta.server && missing.value) setResponseStatus(useRequestEvent()!, 404)

const { lang, t: ui } = useLang()
const notify = useNotify()

// ลองดูรูปแบบอื่นด้วย ?template= ได้เฉพาะเจ้าของหน้า
const tried = computed(() => isMine.value ? findTemplate(PORTFOLIO_TEMPLATES, route.query.template) : undefined)
const template = computed(() => tried.value ?? data.value?.template ?? 'classic')
const embedded = computed(() => isMine.value && route.query.preview === '1')

async function use(value: PortfolioTemplate) {
  try {
    await $fetch('/api/me/templates', { method: 'PUT', body: { portfolio: value } })
    if (data.value) data.value = { ...data.value, template: value }
    await navigateTo({ query: {} }, { replace: true })
  }
  catch (e) {
    notify.fail(e)
  }
}

async function open() {
  try {
    await $fetch('/api/me', { method: 'PUT', body: { isPublic: true } })
    if (data.value) data.value = { ...data.value, isPublic: true }
    notify.success(ui.value.publicSaved)
  }
  catch (e) {
    notify.fail(e)
  }
}

const profile = computed(() => localize(data.value?.profile ?? {} as Record<string, string>, PROFILE_FIELDS, lang.value))
const sections = computed(() => {
  const all = data.value?.sections
  if (!all) return undefined
  return Object.fromEntries(SECTION_KEYS.map(key => [
    key,
    all[key].map(item => localize(item, SECTIONS[key].fields, lang.value)),
  ])) as Resume['sections']
})

useSeoMeta({
  title: () => profile.value.name ? `${profile.value.name} | Portfolio` : 'Portfolio',
  description: () => profile.value.headline || profile.value.summary || '',
})
</script>

<template>
  <main v-if="missing" class="mx-auto max-w-xl px-6 py-24">
    <h1 class="text-2xl font-semibold">{{ ui.noSuchPageTitle }}</h1>
    <p class="mt-3 text-(--muted)">{{ ui.noSuchPageBody }}</p>
    <NuxtLink to="/" class="mt-6 inline-block underline underline-offset-4">{{ ui.goHome }}</NuxtLink>
  </main>

  <main v-else-if="error || !sections" class="mx-auto max-w-xl px-6 py-24">
    <h1 class="text-2xl font-semibold">{{ ui.loadFailedTitle }}</h1>
    <p class="mt-3 text-(--muted)">
      {{ ui.loadFailedBody }}
    </p>
  </main>

  <div v-else>
    <!-- เจ้าของเท่านั้นที่เปิดหน้านี้ได้ตอนปิดอยู่ -->
    <div v-if="isMine && data && !data.isPublic && !embedded" role="status" class="flex flex-wrap items-center justify-center gap-3 bg-(--chip-bg) px-6 py-3 text-sm text-(--chip-text)">
      <span>{{ ui.pageIsPrivate }}</span>
      <UButton size="xs" @click="open">{{ ui.makePublic }}</UButton>
    </div>

    <component
      :is="template === 'plain' ? PortfolioPlain : template === 'showcase' ? PortfolioShowcase : PortfolioClassic"
      :profile="profile"
      :sections="sections"
      :lang="lang"
      :is-mine="isMine"
      :logged-in="loggedIn"
      :embedded="embedded"
    />

    <!-- แถบยืนยันตอนลองดูรูปแบบอื่นแบบเต็มจอ -->
    <div v-if="tried && !embedded" class="sticky bottom-0 z-10 border-t border-(--line) bg-(--paper) px-6 py-3">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <p class="font-semibold">{{ ui.previewing }}: {{ PORTFOLIO_INFO[tried].name[lang] }}</p>
        <div class="flex gap-2">
          <UButton to="/admin?s=design" color="neutral" variant="ghost">{{ ui.backToTemplates }}</UButton>
          <UButton icon="i-lucide-check" @click="use(tried)">{{ ui.useTemplate }}</UButton>
        </div>
      </div>
    </div>
  </div>
</template>
