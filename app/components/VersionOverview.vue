<script setup lang="ts">
import type { ChangeType } from '~/utils/changelog'

const { lang, t } = useLang()

const badges: Record<ChangeType, 'success' | 'warning' | 'primary'> = { new: 'success', fix: 'warning', improve: 'primary' }
const labels = computed<Record<ChangeType, string>>(() => ({ new: t.value.changeNew, fix: t.value.changeFix, improve: t.value.changeImprove }))

// ตรึงเขตเวลาไว้ ให้ server กับเบราว์เซอร์แสดงวันที่ตรงกัน
const formatDate = (date: string) =>
  new Intl.DateTimeFormat(lang.value === 'th' ? 'th-TH' : 'en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))
</script>

<template>
  <div class="space-y-8">
    <div class="rounded-lg bg-(--chip-bg) px-5 py-4 text-(--chip-text)">
      <p class="text-sm">{{ t.currentVersion }}</p>
      <p class="text-3xl font-bold tabular-nums">{{ APP_VERSION }}</p>
    </div>

    <ol class="space-y-6">
      <li v-for="release in RELEASES" :key="release.version" class="border-b border-(--line) pb-6 last:border-0">
        <h3 class="flex flex-wrap items-baseline gap-x-3 font-semibold">
          <span class="tabular-nums">{{ t.version }} {{ release.version }}</span>
          <span v-if="release.date" class="text-sm font-normal text-(--muted)">{{ formatDate(release.date) }}</span>
          <span v-else-if="release.unreleased" class="text-sm font-normal text-(--muted)">{{ t.unreleased }}</span>
        </h3>
        <ul class="mt-3 space-y-2">
          <li v-for="change in release.changes" :key="change.text.en" class="flex items-start gap-3">
            <UBadge :color="badges[change.type]" variant="subtle" class="w-20 shrink-0 justify-center">{{ labels[change.type] }}</UBadge>
            <span>{{ change.text[lang] }}</span>
          </li>
        </ul>
      </li>
    </ol>
  </div>
</template>
