<script setup lang="ts">
import type { PortfolioProps } from '~/composables/usePortfolio'

const props = defineProps<PortfolioProps>()
const { links, isEmpty, titles } = usePortfolio(props)
const { t: ui } = useLang()

// ทุกรายการใช้โครงเดียวกัน: คอลัมน์ซ้ายเป็นเวลา/ที่มา คอลัมน์ขวาเป็นเนื้อหา
const row = 'grid gap-x-8 gap-y-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline'
const side = 'text-sm text-(--muted)'
const block = 'border-t-2 border-(--ink) pt-4 pb-12'
const heading = 'mb-6 text-2xl font-light text-(--accent-text)'
</script>

<template>
  <div class="mx-auto max-w-3xl px-6 py-6">
    <PortfolioNav v-if="!embedded" :is-mine="isMine" :logged-in="loggedIn" />

    <header class="flex flex-col-reverse gap-6 pt-12 pb-10 sm:flex-row sm:items-start sm:justify-between">
      <div class="min-w-0">
        <h1 class="text-5xl leading-tight font-light break-words sm:text-6xl">{{ profile.name || 'Portfolio' }}</h1>
        <p v-if="profile.headline" class="mt-2 text-xl text-(--muted)">{{ profile.headline }}</p>
        <ul class="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <li v-if="profile.location">{{ profile.location }}</li>
          <li v-if="profile.email"><a :href="`mailto:${profile.email}`" class="text-(--accent-text) underline underline-offset-4">{{ profile.email }}</a></li>
          <li v-for="key in links" :key="key">
            <a :href="profile[key]" target="_blank" rel="noopener" class="text-(--accent-text) underline underline-offset-4">{{ shortUrl(profile[key]!) }}</a>
          </li>
        </ul>
      </div>
      <img v-if="profile.photoUrl" :src="profile.photoUrl" :alt="profile.name" class="size-28 shrink-0 rounded-md object-cover">
    </header>

    <main>
      <p v-if="isEmpty" class="py-16 text-(--muted)">{{ isMine ? ui.emptyMine : ui.emptySite }}</p>

      <p v-if="profile.summary" class="pb-12 text-xl leading-relaxed font-light whitespace-pre-line">{{ profile.summary }}</p>

      <section v-if="sections.experiences.length" :class="block">
        <h2 :class="heading">{{ titles.experiences }}</h2>
        <article v-for="item in sections.experiences" :key="item.id" class="not-first:mt-9" :class="row">
          <p :class="side">{{ formatPeriod(item.startDate, item.endDate, lang) }}</p>
          <div class="min-w-0">
            <h3 class="text-lg font-semibold">{{ item.role }}</h3>
            <p>{{ [item.company, item.location].filter(Boolean).join(', ') }}</p>
            <ul v-if="item.description" class="mt-2 list-disc space-y-1 pl-5">
              <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
            </ul>
            <p v-if="item.tags?.length" class="mt-2 text-sm text-(--muted)">{{ item.tags.join(', ') }}</p>
          </div>
        </article>
      </section>

      <section v-if="sections.projects.length" :class="block">
        <h2 :class="heading">{{ titles.projects }}</h2>
        <article v-for="item in sections.projects" :key="item.id" class="not-first:mt-9" :class="row">
          <p class="order-last flex gap-4 text-sm sm:order-none sm:flex-col sm:gap-1 sm:self-start sm:pt-1">
            <a v-if="item.url" :href="item.url" target="_blank" rel="noopener" class="text-(--accent-text) underline underline-offset-4">{{ ui.openSite }}</a>
            <a v-if="item.repoUrl" :href="item.repoUrl" target="_blank" rel="noopener" class="text-(--accent-text) underline underline-offset-4">{{ ui.viewCode }}</a>
          </p>
          <div class="min-w-0">
            <h3 class="text-lg font-semibold">{{ item.name }}</h3>
            <p v-if="item.summary">{{ item.summary }}</p>
            <ul v-if="item.description" class="mt-2 list-disc space-y-1 pl-5">
              <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
            </ul>
            <p v-if="item.tags?.length" class="mt-2 text-sm text-(--muted)">{{ item.tags.join(', ') }}</p>
            <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" loading="lazy" class="mt-3 aspect-video w-full rounded-md object-cover">
          </div>
        </article>
      </section>

      <section v-if="sections.skills.length" :class="block">
        <h2 :class="heading">{{ titles.skills }}</h2>
        <dl class="space-y-3">
          <div v-for="item in sections.skills" :key="item.id" :class="row">
            <dt :class="side">{{ item.category }}</dt>
            <dd>{{ item.items.join(', ') }}</dd>
          </div>
        </dl>
      </section>

      <section v-if="sections.educations.length" :class="block">
        <h2 :class="heading">{{ titles.educations }}</h2>
        <article v-for="item in sections.educations" :key="item.id" class="not-first:mt-8" :class="row">
          <p :class="side">{{ formatPeriod(item.startDate, item.endDate, lang) }}</p>
          <div class="min-w-0">
            <h3 class="text-lg font-semibold">{{ item.school }}</h3>
            <p>{{ [item.degree, item.gpa && `GPA ${item.gpa}`].filter(Boolean).join(', ') }}</p>
            <p v-if="item.description" class="mt-2 whitespace-pre-line">{{ item.description }}</p>
          </div>
        </article>
      </section>

      <section v-if="sections.certificates.length" :class="block">
        <h2 :class="heading">{{ titles.certificates }}</h2>
        <article v-for="item in sections.certificates" :key="item.id" class="not-first:mt-4" :class="row">
          <p :class="side">{{ formatMonth(item.date, lang) }}</p>
          <p class="min-w-0">
            <a v-if="item.url" :href="item.url" target="_blank" rel="noopener" class="font-semibold underline underline-offset-4">{{ item.name }}</a>
            <span v-else class="font-semibold">{{ item.name }}</span>
            <span v-if="item.issuer">, {{ item.issuer }}</span>
          </p>
        </article>
      </section>

      <section v-if="sections.awards.length" :class="block">
        <h2 :class="heading">{{ titles.awards }}</h2>
        <article v-for="item in sections.awards" :key="item.id" class="not-first:mt-6" :class="row">
          <p :class="side">{{ formatMonth(item.date, lang) }}</p>
          <div class="min-w-0">
            <h3 class="font-semibold">{{ item.name }}</h3>
            <p v-if="item.organizer">{{ item.organizer }}</p>
            <p v-if="item.description" class="mt-1 whitespace-pre-line">{{ item.description }}</p>
          </div>
        </article>
      </section>

      <section v-if="sections.languages.length" :class="block">
        <h2 :class="heading">{{ titles.languages }}</h2>
        <ul class="space-y-2">
          <li v-for="item in sections.languages" :key="item.id" :class="row">
            <span :class="side">{{ item.level }}</span>
            <span class="order-first font-semibold sm:order-none">{{ item.name }}</span>
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>
