<script setup lang="ts">
import { localize, PROFILE_FIELDS, SECTIONS, SECTION_KEYS, type Resume } from '~~/shared/sections'

const route = useRoute()
const username = computed(() => String(route.params.username).toLowerCase())
const { data, error } = await useFetch<Resume>(() => `/api/u/${encodeURIComponent(username.value)}`)
const { loggedIn, user } = useUserSession()
const isMine = computed(() => user.value?.username === username.value)
const missing = computed(() => error.value?.statusCode === 404)
if (import.meta.server && missing.value) setResponseStatus(useRequestEvent()!, 404)

const { lang, t: ui } = useLang()

const profile = computed(() => localize(data.value?.profile ?? {} as Record<string, string>, PROFILE_FIELDS, lang.value))
const s = computed(() => {
  const sections = data.value?.sections
  if (!sections) return undefined
  return Object.fromEntries(SECTION_KEYS.map(key => [
    key,
    sections[key].map(item => localize(item, SECTIONS[key].fields, lang.value)),
  ])) as Resume['sections']
})
const isEmpty = computed(() => !profile.value.name && Object.values(s.value ?? {}).every(list => list.length === 0))
const links = computed(() => (['website', 'github', 'linkedin'] as const).filter(k => profile.value[k]))
const t = computed(() => TITLES[lang.value])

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

  <main v-else-if="error" class="mx-auto max-w-xl px-6 py-24">
    <h1 class="text-2xl font-semibold">{{ ui.loadFailedTitle }}</h1>
    <p class="mt-3 text-(--muted)">
      {{ ui.loadFailedBody }}
    </p>
  </main>

  <div v-else>
    <header class="bg-(--band) text-white">
      <div class="mx-auto max-w-5xl px-6 pt-6 pb-14">
        <nav class="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-sm">
          <template v-if="isMine">
            <NuxtLink to="/cv" class="underline-offset-4 hover:underline">{{ ui.viewCv }}</NuxtLink>
            <NuxtLink to="/admin?s=profile" class="underline-offset-4 hover:underline">{{ ui.editContent }}</NuxtLink>
          </template>
          <NuxtLink v-else-if="loggedIn" to="/admin" class="underline-offset-4 hover:underline">{{ ui.myContent }}</NuxtLink>
          <NuxtLink v-else to="/" class="underline-offset-4 hover:underline">{{ ui.makeYours }}</NuxtLink>
          <SiteControls on-band />
        </nav>

        <div class="mt-12 flex flex-col-reverse gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div class="min-w-0">
            <h1 class="text-5xl leading-tight font-bold break-words sm:text-7xl">
              {{ profile.name || 'Portfolio' }}
            </h1>
            <p v-if="profile.headline" class="mt-3 text-xl font-light text-pen-100 sm:text-2xl">
              {{ profile.headline }}
            </p>
            <ul class="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <li v-if="profile.location">{{ profile.location }}</li>
              <li v-if="profile.email">
                <a :href="`mailto:${profile.email}`" class="underline underline-offset-4">{{ profile.email }}</a>
              </li>
              <li v-for="key in links" :key="key">
                <a :href="profile[key]" target="_blank" rel="noopener" class="underline underline-offset-4">{{ shortUrl(profile[key]!) }}</a>
              </li>
            </ul>
          </div>
          <img v-if="profile.photoUrl" :src="profile.photoUrl" :alt="profile.name" class="size-36 shrink-0 rounded-full object-cover sm:size-44">
        </div>
      </div>
    </header>

    <main v-if="s" class="mx-auto max-w-5xl px-6 pb-16">
      <p v-if="isEmpty" class="py-16 text-(--muted)">
        {{ isMine ? ui.emptyMine : ui.emptySite }}
      </p>

      <Block v-if="profile.summary" :title="t.summary" class="border-t-0">
        <p class="max-w-2xl text-lg leading-relaxed whitespace-pre-line">{{ profile.summary }}</p>
      </Block>

      <Block v-if="s.experiences.length" :title="t.experiences">
        <article v-for="item in s.experiences" :key="item.id" class="not-first:mt-10">
          <h3 class="text-lg font-semibold">{{ item.role }}</h3>
          <p>{{ item.company }}<span v-if="item.location">, {{ item.location }}</span></p>
          <p class="text-sm text-(--muted)">{{ formatPeriod(item.startDate, item.endDate, lang) }}</p>
          <ul v-if="item.description" class="mt-3 max-w-2xl list-disc space-y-1 pl-5">
            <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
          </ul>
          <TagList :tags="item.tags" />
        </article>
      </Block>

      <Block v-if="s.projects.length" :title="t.projects">
        <div class="grid gap-x-8 gap-y-10 sm:grid-cols-2">
          <article v-for="item in s.projects" :key="item.id">
            <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" loading="lazy" class="mb-3 aspect-video w-full rounded-md border border-(--line) object-cover">
            <h3 class="text-lg font-semibold">{{ item.name }}</h3>
            <p v-if="item.summary">{{ item.summary }}</p>
            <ul v-if="item.description" class="mt-2 list-disc space-y-1 pl-5 text-sm">
              <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
            </ul>
            <TagList :tags="item.tags" />
            <p v-if="item.url || item.repoUrl" class="mt-3 flex gap-4 text-sm font-semibold text-(--accent-text)">
              <a v-if="item.url" :href="item.url" target="_blank" rel="noopener" class="underline underline-offset-4">{{ ui.openSite }}</a>
              <a v-if="item.repoUrl" :href="item.repoUrl" target="_blank" rel="noopener" class="underline underline-offset-4">{{ ui.viewCode }}</a>
            </p>
          </article>
        </div>
      </Block>

      <Block v-if="s.skills.length" :title="t.skills">
        <dl class="space-y-4">
          <div v-for="item in s.skills" :key="item.id" class="grid gap-1 sm:grid-cols-[10rem_1fr]">
            <dt class="font-semibold">{{ item.category }}</dt>
            <dd>{{ item.items.join(', ') }}</dd>
          </div>
        </dl>
      </Block>

      <Block v-if="s.educations.length" :title="t.educations">
        <article v-for="item in s.educations" :key="item.id" class="not-first:mt-8">
          <h3 class="text-lg font-semibold">{{ item.school }}</h3>
          <p v-if="item.degree">{{ item.degree }}</p>
          <p class="text-sm text-(--muted)">
            {{ formatPeriod(item.startDate, item.endDate, lang) }}<span v-if="item.gpa">, GPA {{ item.gpa }}</span>
          </p>
          <p v-if="item.description" class="mt-2 max-w-2xl whitespace-pre-line">{{ item.description }}</p>
        </article>
      </Block>

      <Block v-if="s.certificates.length" :title="t.certificates">
        <article v-for="item in s.certificates" :key="item.id" class="not-first:mt-5">
          <h3 class="font-semibold">
            <a v-if="item.url" :href="item.url" target="_blank" rel="noopener" class="underline underline-offset-4">{{ item.name }}</a>
            <template v-else>{{ item.name }}</template>
          </h3>
          <p class="text-sm text-(--muted)">{{ [item.issuer, formatMonth(item.date, lang)].filter(Boolean).join(', ') }}</p>
        </article>
      </Block>

      <Block v-if="s.awards.length" :title="t.awards">
        <article v-for="item in s.awards" :key="item.id" class="not-first:mt-6">
          <h3 class="font-semibold">{{ item.name }}</h3>
          <p class="text-sm text-(--muted)">{{ [item.organizer, formatMonth(item.date, lang)].filter(Boolean).join(', ') }}</p>
          <p v-if="item.description" class="mt-1 max-w-2xl whitespace-pre-line">{{ item.description }}</p>
        </article>
      </Block>

      <Block v-if="s.languages.length" :title="t.languages">
        <ul class="space-y-1">
          <li v-for="item in s.languages" :key="item.id">
            <span class="font-semibold">{{ item.name }}</span><span v-if="item.level">: {{ item.level }}</span>
          </li>
        </ul>
      </Block>
    </main>
  </div>
</template>
