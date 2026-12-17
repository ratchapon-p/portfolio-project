<script setup lang="ts">
import type { PortfolioProps } from '~/composables/usePortfolio'

const props = defineProps<PortfolioProps>()
const { links, isEmpty, titles } = usePortfolio(props)
const { t: ui } = useLang()
</script>

<template>
  <div>
    <header class="bg-(--band) text-white">
      <div class="mx-auto max-w-5xl px-6 pt-6 pb-14">
        <PortfolioNav v-if="!embedded" :is-mine="isMine" :logged-in="loggedIn" on-band />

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

    <main class="mx-auto max-w-5xl px-6 pb-16">
      <p v-if="isEmpty" class="py-16 text-(--muted)">
        {{ isMine ? ui.emptyMine : ui.emptySite }}
      </p>

      <Block v-if="profile.summary" :title="titles.summary" class="border-t-0">
        <p class="max-w-2xl text-lg leading-relaxed whitespace-pre-line">{{ profile.summary }}</p>
      </Block>

      <Block v-if="sections.experiences.length" :title="titles.experiences">
        <article v-for="item in sections.experiences" :key="item.id" class="not-first:mt-10">
          <h3 class="text-lg font-semibold">{{ item.role }}</h3>
          <p>{{ item.company }}<span v-if="item.location">, {{ item.location }}</span></p>
          <p class="text-sm text-(--muted)">{{ formatPeriod(item.startDate, item.endDate, lang) }}</p>
          <ul v-if="item.description" class="mt-3 max-w-2xl list-disc space-y-1 pl-5">
            <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
          </ul>
          <TagList :tags="item.tags" />
        </article>
      </Block>

      <Block v-if="sections.projects.length" :title="titles.projects">
        <div class="grid gap-x-8 gap-y-10 sm:grid-cols-2">
          <article v-for="item in sections.projects" :key="item.id">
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

      <Block v-if="sections.skills.length" :title="titles.skills">
        <dl class="space-y-4">
          <div v-for="item in sections.skills" :key="item.id" class="grid gap-1 sm:grid-cols-[10rem_1fr]">
            <dt class="font-semibold">{{ item.category }}</dt>
            <dd>{{ item.items.join(', ') }}</dd>
          </div>
        </dl>
      </Block>

      <Block v-if="sections.educations.length" :title="titles.educations">
        <article v-for="item in sections.educations" :key="item.id" class="not-first:mt-8">
          <h3 class="text-lg font-semibold">{{ item.school }}</h3>
          <p v-if="item.degree">{{ item.degree }}</p>
          <p class="text-sm text-(--muted)">
            {{ formatPeriod(item.startDate, item.endDate, lang) }}<span v-if="item.gpa">, GPA {{ item.gpa }}</span>
          </p>
          <p v-if="item.description" class="mt-2 max-w-2xl whitespace-pre-line">{{ item.description }}</p>
        </article>
      </Block>

      <Block v-if="sections.certificates.length" :title="titles.certificates">
        <article v-for="item in sections.certificates" :key="item.id" class="not-first:mt-5">
          <h3 class="font-semibold">
            <a v-if="item.url" :href="item.url" target="_blank" rel="noopener" class="underline underline-offset-4">{{ item.name }}</a>
            <template v-else>{{ item.name }}</template>
          </h3>
          <p class="text-sm text-(--muted)">{{ [item.issuer, formatMonth(item.date, lang)].filter(Boolean).join(', ') }}</p>
        </article>
      </Block>

      <Block v-if="sections.awards.length" :title="titles.awards">
        <article v-for="item in sections.awards" :key="item.id" class="not-first:mt-6">
          <h3 class="font-semibold">{{ item.name }}</h3>
          <p class="text-sm text-(--muted)">{{ [item.organizer, formatMonth(item.date, lang)].filter(Boolean).join(', ') }}</p>
          <p v-if="item.description" class="mt-1 max-w-2xl whitespace-pre-line">{{ item.description }}</p>
        </article>
      </Block>

      <Block v-if="sections.languages.length" :title="titles.languages">
        <ul class="space-y-1">
          <li v-for="item in sections.languages" :key="item.id">
            <span class="font-semibold">{{ item.name }}</span><span v-if="item.level">: {{ item.level }}</span>
          </li>
        </ul>
      </Block>
    </main>
  </div>
</template>
