<script setup lang="ts">
import { SECTIONS, type SectionKey } from '~~/shared/sections'
import type { TrashEntry } from '~~/shared/retention'

const notify = useNotify()
const { lang, t } = useLang()
const { data: entries, error, refresh } = await useFetch<TrashEntry[]>('/api/trash', { default: () => [] })
const busy = ref('')

const label = (key: string) => SECTIONS[key as SectionKey].label[lang.value]
const date = (value: string) => new Intl.DateTimeFormat(lang.value === 'th' ? 'th-TH' : 'en-GB', { dateStyle: 'medium', timeZone: 'Asia/Bangkok' }).format(new Date(value))

async function restore(entry: TrashEntry) {
  busy.value = entry.id
  try {
    await $fetch('/api/trash/restore', { method: 'POST', body: { section: entry.section, id: entry.id } })
    notify.success(t.value.restoredItem)
    await refresh()
  }
  catch (e) {
    notify.fail(e, t.value.restoreFailed)
  }
  finally {
    busy.value = ''
  }
}
</script>

<template>
  <div>
    <p class="text-sm text-(--muted)">{{ t.trashHint }}</p>
    <p v-if="error" role="alert" class="mt-6">{{ t.loadFailed }}</p>
    <p v-else-if="!entries.length" class="mt-6 text-(--muted)">{{ t.trashEmpty }}</p>
    <ul v-else class="mt-6 divide-y divide-(--line) border-y border-(--line)">
      <li v-for="entry in entries" :key="entry.id" class="flex flex-wrap items-center gap-3 py-3">
        <div class="min-w-0 flex-1 basis-48">
          <p class="truncate font-semibold">{{ entry.title[lang] }}</p>
          <p class="text-sm text-(--muted)">{{ label(entry.section) }}</p>
          <p class="text-sm text-(--muted)">{{ t.deletedOn }} {{ date(entry.deletedAt) }}, {{ t.purgeOn }} {{ date(entry.purgeAt) }}</p>
        </div>
        <UButton color="neutral" variant="outline" icon="i-lucide-rotate-ccw" :loading="busy === entry.id" @click="restore(entry)">{{ t.restore }}</UButton>
      </li>
    </ul>
  </div>
</template>
