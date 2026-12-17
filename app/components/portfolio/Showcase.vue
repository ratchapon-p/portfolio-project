<script setup lang="ts">
import type { PortfolioProps } from '~/composables/usePortfolio'

const props = defineProps<PortfolioProps>()
const { links, isEmpty, titles } = usePortfolio(props)
const { t: ui } = useLang()

const heading = 'mb-5 text-2xl font-semibold'
</script>

<template>
  <div class="lg:grid lg:grid-cols-[20rem_minmax(0,1fr)]">
    <aside class="bg-(--band) text-white">
      <div class="px-6 py-6 lg:sticky lg:top-0 lg:max-h-screen lg:overflow-y-auto lg:px-8">
        <PortfolioNav v-if="!embedded" class="!justify-start" :is-mine="isMine" :logged-in="loggedIn" on-band />

        <img v-if="profile.photoUrl" :src="profile.photoUrl" :alt="profile.name" class="mt-8 size-32 rounded-full object-cover">
        <h1 class="mt-6 text-4xl leading-tight font-bold break-words">{{ profile.name || 'Portfolio' }}</h1>
        <p v-if="profile.headline" class="mt-2 text-lg font-light text-pen-100">{{ profile.headline }}</p>

        <ul class="mt-6 space-y-1 text-sm break-words">
          <li v-if="profile.location">{{ profile.location }}</li>
          <li v-if="profile.email"><a :href="`mailto:${profile.email}`" class="underline underline-offset-4">{{ profile.email }}</a></li>
          <li v-for="key in links" :key="key">
            <a :href="profile[key]" target="_blank" rel="noopener" class="underline underline-offset-4">{{ shortUrl(profile[key]!) }}</a>
          </li>
        </ul>

        <section v-if="sections.skills.length" class="mt-8">
          <h2 class="mb-3 text-lg font-semibold">{{ titles.skills }}</h2>
          <dl class="space-y-3 text-sm">
            <div v-for="item in sections.skills" :key="item.id">
              <dt class="text-pen-200">{{ item.category }}</dt>
              <dd>{{ item.items.join(', ') }}</dd>
            </div>
          </dl>
        </section>

        <section v-if="sections.languages.length" class="mt-8">
          <h2 class="mb-3 text-lg font-semibold">{{ titles.languages }}</h2>
          <ul class="space-y-1 text-sm">
            <li v-for="item in sections.languages" :key="item.id">{{ item.name }}<span v-if="item.level" class="text-pen-200">: {{ item.level }}</span></li>
          </ul>
        </section>
      </div>
    </aside>

    <main class="min-w-0 px-6 py-10 lg:px-10">
      <div class="mx-auto max-w-4xl space-y-14">
        <p v-if="isEmpty" class="py-16 text-(--muted)">{{ isMine ? ui.emptyMine : ui.emptySite }}</p>

        <p v-if="profile.summary" class="max-w-3xl text-2xl leading-relaxed font-light whitespace-pre-line">{{ profile.summary }}</p>

        <section v-if="sections.projects.length">
          <h2 :class="heading">{{ titles.projects }}</h2>
          <div class="grid gap-6 sm:grid-cols-2">
            <article
              v-for="(item, i) in sections.projects"
              :key="item.id"
              class="overflow-hidden rounded-xl border border-(--line)"
              :class="i === 0 ? 'sm:col-span-2' : ''"
            >
              <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" loading="lazy" class="w-full object-cover" :class="i === 0 ? 'aspect-[21/9]' : 'aspect-video'">
              <div v-else class="h-2 bg-(--band)" />
              <div class="p-5">
                <h3 class="font-semibold" :class="i === 0 ? 'text-2xl' : 'text-lg'">{{ item.name }}</h3>
                <p v-if="item.summary" class="mt-1">{{ item.summary }}</p>
                <ul v-if="item.description" class="mt-3 list-disc space-y-1 pl-5 text-sm">
                  <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
                </ul>
                <TagList :tags="item.tags" />
                <p v-if="item.url || item.repoUrl" class="mt-4 flex gap-4 text-sm font-semibold text-(--accent-text)">
                  <a v-if="item.url" :href="item.url" target="_blank" rel="noopener" class="underline underline-offset-4">{{ ui.openSite }}</a>
                  <a v-if="item.repoUrl" :href="item.repoUrl" target="_blank" rel="noopener" class="underline underline-offset-4">{{ ui.viewCode }}</a>
                </p>
              </div>
            </article>
          </div>
        </section>

        <section v-if="sections.experiences.length">
          <h2 :class="heading">{{ titles.experiences }}</h2>
          <article v-for="item in sections.experiences" :key="item.id" class="border-t border-(--line) py-5">
            <div class="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 class="text-lg font-semibold">{{ item.role }}</h3>
              <p class="text-sm text-(--muted)">{{ formatPeriod(item.startDate, item.endDate, lang) }}</p>
            </div>
            <p>{{ [item.company, item.location].filter(Boolean).join(', ') }}</p>
            <ul v-if="item.description" class="mt-2 list-disc space-y-1 pl-5">
              <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
            </ul>
            <TagList :tags="item.tags" />
          </article>
        </section>

        <section v-if="sections.educations.length">
          <h2 :class="heading">{{ titles.educations }}</h2>
          <article v-for="item in sections.educations" :key="item.id" class="border-t border-(--line) py-5">
            <div class="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 class="text-lg font-semibold">{{ item.school }}</h3>
              <p class="text-sm text-(--muted)">{{ formatPeriod(item.startDate, item.endDate, lang) }}</p>
            </div>
            <p>{{ [item.degree, item.gpa && `GPA ${item.gpa}`].filter(Boolean).join(', ') }}</p>
            <p v-if="item.description" class="mt-2 whitespace-pre-line">{{ item.description }}</p>
          </article>
        </section>

        <section v-if="sections.certificates.length || sections.awards.length" class="grid gap-10 sm:grid-cols-2">
          <div v-if="sections.certificates.length">
            <h2 :class="heading">{{ titles.certificates }}</h2>
            <article v-for="item in sections.certificates" :key="item.id" class="not-first:mt-4">
              <h3 class="font-semibold">
                <a v-if="item.url" :href="item.url" target="_blank" rel="noopener" class="underline underline-offset-4">{{ item.name }}</a>
                <template v-else>{{ item.name }}</template>
              </h3>
              <p class="text-sm text-(--muted)">{{ [item.issuer, formatMonth(item.date, lang)].filter(Boolean).join(', ') }}</p>
            </article>
          </div>
          <div v-if="sections.awards.length">
            <h2 :class="heading">{{ titles.awards }}</h2>
            <article v-for="item in sections.awards" :key="item.id" class="not-first:mt-4">
              <h3 class="font-semibold">{{ item.name }}</h3>
              <p class="text-sm text-(--muted)">{{ [item.organizer, formatMonth(item.date, lang)].filter(Boolean).join(', ') }}</p>
              <p v-if="item.description" class="mt-1 text-sm whitespace-pre-line">{{ item.description }}</p>
            </article>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
