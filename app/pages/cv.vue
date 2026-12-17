<script setup lang="ts">
import { SECTION_KEYS, type Lang, type Resume, type SectionKey } from '~~/shared/sections'

definePageMeta({ middleware: 'auth' })

const { data, error } = await useFetch<Resume>('/api/cv')

const { lang: siteLang, t } = useLang()
// ภาษาใน CV ตามภาษาเว็บ จนกว่าจะเลือกเอง
const chosen = ref<Lang | null>(null)
const lang = computed(() => chosen.value ?? siteLang.value)
const showPhoto = ref(true)
const compact = ref(true)
const hidden = ref<SectionKey[]>([])

// จำตัวเลือกไว้ใน browser นี้
const STORE = 'cv-options'
onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}')
    if (saved.lang === 'th' || saved.lang === 'en') chosen.value = saved.lang
    if (typeof saved.showPhoto === 'boolean') showPhoto.value = saved.showPhoto
    if (Array.isArray(saved.hidden)) hidden.value = saved.hidden
    if (typeof saved.compact === 'boolean') compact.value = saved.compact
  }
  catch {}
  watch([chosen, showPhoto, hidden, compact], () => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ lang: chosen.value, showPhoto: showPhoto.value, hidden: hidden.value, compact: compact.value }))
    }
    catch {}
  })
})

function toggle(key: SectionKey, show: boolean) {
  hidden.value = show ? hidden.value.filter(k => k !== key) : [...hidden.value, key]
}

const print = () => window.print()

// ชื่อหน้าเป็นชื่อไฟล์ตั้งต้นตอน Save as PDF
useHead({ title: () => data.value?.profile.name ? `${data.value.profile.name} - CV` : 'CV' })
</script>

<template>
  <div class="cv-desk min-h-screen bg-(--desk) px-3 py-6">
    <div class="no-print mx-auto mb-6 max-w-[210mm] space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <UButton to="/admin?s=profile" color="neutral" variant="ghost" icon="i-lucide-arrow-left">{{ t.editData }}</UButton>
        <div class="flex items-center gap-2">
          <SiteControls />
          <UButton icon="i-lucide-download" size="lg" @click="print">{{ t.savePdf }}</UButton>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <div class="flex items-center gap-2">
          <span>{{ t.cvLanguage }}</span>
          <UButton size="xs" :variant="lang === 'en' ? 'solid' : 'outline'" :aria-pressed="lang === 'en'" @click="chosen = 'en'">English</UButton>
          <UButton size="xs" :variant="lang === 'th' ? 'solid' : 'outline'" :aria-pressed="lang === 'th'" @click="chosen = 'th'">ไทย</UButton>
        </div>
        <USwitch v-model="showPhoto" :label="t.photo" />
        <USwitch v-model="compact" :label="t.compact" />
        <UCheckbox
          v-for="key in SECTION_KEYS"
          :key="key"
          :label="TITLES[lang][key]"
          :model-value="!hidden.includes(key)"
          @update:model-value="toggle(key, $event === true)"
        />
      </div>
      <p class="text-sm text-(--muted)">{{ t.printHint }}</p>
    </div>

    <p v-if="error" class="no-print mx-auto max-w-[210mm]">{{ t.loadFailed }}</p>
    <CvDocument v-else-if="data" :resume="data" :lang="lang" :show-photo="showPhoto" :compact="compact" :hidden="hidden" />
  </div>
</template>
