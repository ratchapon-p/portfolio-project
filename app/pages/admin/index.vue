<script setup lang="ts">
import { SECTIONS, SECTION_KEYS, type SectionKey } from '~~/shared/sections'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const { lang, t } = useLang()
const { clear } = useUserSession()

const current = computed<SectionKey | 'profile'>(() => {
  const s = route.query.s as SectionKey
  return SECTION_KEYS.includes(s) ? s : 'profile'
})

const menu = computed(() => [
  { key: 'profile', label: t.value.profile },
  ...SECTION_KEYS.map(key => ({ key, label: SECTIONS[key].label[lang.value] })),
])
const title = computed(() => menu.value.find(m => m.key === current.value)!.label)

async function logout() {
  await clear()
  await navigateTo('/')
}

useHead({ title: () => `${t.value.edit}: ${title.value}` })
</script>

<template>
  <div class="mx-auto max-w-5xl px-6 py-6">
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-(--line) pb-4">
      <h1 class="text-2xl font-bold">{{ t.myContent }}</h1>
      <div class="flex flex-wrap gap-2">
        <UButton to="/" color="neutral" variant="ghost">{{ t.viewPortfolio }}</UButton>
        <UButton to="/cv" variant="soft" icon="i-lucide-file-text">{{ t.viewCv }}</UButton>
        <UButton href="/api/admin/export" external color="neutral" variant="ghost" icon="i-lucide-database-backup">{{ t.backup }}</UButton>
        <UButton color="neutral" variant="ghost" @click="logout">{{ t.signOut }}</UButton>
        <SiteControls />
      </div>
    </header>

    <div class="mt-6 grid gap-8 md:grid-cols-[13rem_1fr]">
      <nav :aria-label="t.sectionsNav" class="flex flex-wrap gap-1 self-start md:flex-col">
        <NuxtLink
          v-for="m in menu"
          :key="m.key"
          :to="{ query: { s: m.key } }"
          :aria-current="current === m.key ? 'page' : undefined"
          class="rounded-md px-3 py-2"
          :class="current === m.key ? 'bg-(--chip-bg) font-semibold text-(--chip-text)' : 'hover:bg-(--desk)'"
        >
          {{ m.label }}
        </NuxtLink>
      </nav>

      <main class="min-w-0">
        <h2 class="mb-4 text-xl font-semibold">{{ title }}</h2>
        <Suspense :key="current">
          <ProfileForm v-if="current === 'profile'" />
          <SectionEditor v-else :section="current" />
          <template #fallback>
            <p class="text-(--muted)">{{ t.loading }}</p>
          </template>
        </Suspense>
      </main>
    </div>
  </div>
</template>
