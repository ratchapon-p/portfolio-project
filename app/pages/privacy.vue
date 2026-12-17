<script setup lang="ts">
const { lang, t } = useLang()
const { data: site } = await useFetch('/api/site')

const sections = computed(() => PRIVACY[lang.value])
const updated = computed(() => new Intl.DateTimeFormat(lang.value === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' })
  .format(new Date(PRIVACY_UPDATED)))

useSeoMeta({ title: () => t.value.privacy })
</script>

<template>
  <main class="mx-auto max-w-2xl px-6 py-6">
    <div class="flex items-center justify-between gap-3">
      <NuxtLink to="/" class="text-sm underline underline-offset-4">{{ t.goHome }}</NuxtLink>
      <SiteControls />
    </div>

    <h1 class="mt-10 text-3xl font-bold">{{ t.privacy }}</h1>
    <p class="mt-2 text-sm text-(--muted)">{{ t.updatedOn }} {{ updated }}</p>

    <section class="mt-8 rounded-lg bg-(--desk) px-5 py-4">
      <h2 class="font-semibold">{{ t.dataController }}</h2>
      <p class="mt-1">{{ site?.controller || t.notSpecified }}</p>
      <p class="break-all">
        <a v-if="site?.contact" :href="`mailto:${site.contact}`" class="text-(--accent-text) underline underline-offset-4">{{ site.contact }}</a>
        <span v-else>{{ t.notSpecified }}</span>
      </p>
    </section>

    <section v-for="section in sections" :key="section.title" class="mt-10">
      <h2 class="text-xl font-semibold text-(--accent-text)">{{ section.title }}</h2>
      <ul v-if="section.items" class="mt-3 list-disc space-y-2 pl-5">
        <li v-for="item in section.items" :key="item">{{ item }}</li>
      </ul>
      <p v-for="line in section.text" :key="line" class="mt-3">{{ line }}</p>
    </section>
  </main>
</template>
