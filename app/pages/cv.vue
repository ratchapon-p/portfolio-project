<script setup lang="ts">
import '~/assets/css/cv.css'
import { SECTION_KEYS, type Lang, type Resume, type SectionKey } from '~~/shared/sections'
import { CV_INFO, CV_TEMPLATES, findTemplate, type CvTemplate } from '~~/shared/templates'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const { data, error } = await useFetch<Resume & { template: CvTemplate, pdf: boolean }>('/api/cv')

const { lang: siteLang, t } = useLang()
const notify = useNotify()

// รูปแบบที่บันทึกไว้ในบัญชี และรูปแบบที่กำลังดู (?template= คือดูตัวอย่าง ยังไม่บันทึก)
const saved = ref<CvTemplate>(data.value?.template ?? 'classic')
const tried = computed(() => findTemplate(CV_TEMPLATES, route.query.template))
const template = computed(() => tried.value ?? saved.value)
// อยู่ในกรอบตัวอย่างของหน้าเลือกรูปแบบ จึงไม่แสดงแถบเครื่องมือ
// ?render=1 คือ Chrome บน server เปิดหน้านี้เพื่อสร้าง PDF ตัวเลือกจึงมาจาก query
const rendering = route.query.render === '1'
const embedded = computed(() => rendering || route.query.preview === '1')
const overflow = ref(false)

async function use(value: CvTemplate) {
  try {
    await $fetch('/api/me/templates', { method: 'PUT', body: { cv: value } })
    saved.value = value
    await navigateTo({ query: {} }, { replace: true })
  }
  catch (e) {
    notify.fail(e)
  }
}

// ภาษาใน CV ตามภาษาเว็บ จนกว่าจะเลือกเอง
const queryLang = route.query.lang === 'th' || route.query.lang === 'en' ? route.query.lang : null
const chosen = ref<Lang | null>(rendering ? queryLang : null)
const lang = computed(() => chosen.value ?? siteLang.value)
const showPhoto = ref(!(rendering && route.query.photo === '0'))
const compact = ref(!(rendering && route.query.compact === '0'))
const hidden = ref<SectionKey[]>(rendering ? SECTION_KEYS.filter(key => String(route.query.hidden ?? '').split(',').includes(key)) : [])

// จำตัวเลือกไว้ใน browser นี้
const STORE = 'cv-options'
/** บอก server ว่าหน้าพร้อมพิมพ์: ฟอนต์โหลดครบ รูปถอดรหัสแล้ว และจัดหน้าเสร็จ */
async function markReady() {
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
  await nextTick()
  await frame()
  await document.fonts.ready
  await Promise.all(Array.from(document.images, image => image.decode().catch(() => {})))
  await frame()
  await frame()
  document.documentElement.dataset.cvReady = '1'
}

onMounted(() => {
  if (rendering) {
    void markReady()
    return
  }
  try {
    const stored = JSON.parse(localStorage.getItem(STORE) || '{}')
    if (stored.lang === 'th' || stored.lang === 'en') chosen.value = stored.lang
    if (typeof stored.showPhoto === 'boolean') showPhoto.value = stored.showPhoto
    if (Array.isArray(stored.hidden)) hidden.value = stored.hidden
    if (typeof stored.compact === 'boolean') compact.value = stored.compact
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

const making = ref(false)
async function download() {
  making.value = true
  try {
    const file = await $fetch<Blob>('/api/cv/pdf', {
      method: 'POST',
      body: { template: template.value, lang: lang.value, photo: showPhoto.value, compact: compact.value, hidden: hidden.value },
      responseType: 'blob',
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = `${data.value?.profile.name || 'CV'} - CV.pdf`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  }
  catch (e: any) {
    // ขอเป็นไฟล์ ข้อความผิดพลาดจึงมาเป็นไฟล์ด้วย ต้องแปลงกลับก่อน
    if (e?.data instanceof Blob) e.data = await e.data.text().then(JSON.parse).catch(() => undefined)
    notify.fail(e, t.value.pdfFailed)
  }
  finally {
    making.value = false
  }
}

// ชื่อหน้าเป็นชื่อไฟล์ตั้งต้นตอน Save as PDF
useHead({ title: () => data.value?.profile.name ? `${data.value.profile.name} - CV` : 'CV' })
</script>

<template>
  <div class="cv-desk min-h-screen bg-(--desk) px-3 py-6">
    <div v-if="!embedded" class="no-print mx-auto mb-6 max-w-[210mm] space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <UButton to="/admin?s=profile" color="neutral" variant="ghost" icon="i-lucide-arrow-left">{{ t.editData }}</UButton>
        <div class="flex items-center gap-2">
          <SiteControls />
          <template v-if="data?.pdf">
            <UButton color="neutral" variant="ghost" icon="i-lucide-printer" @click="print">{{ t.printFromBrowser }}</UButton>
            <UButton icon="i-lucide-download" size="lg" :loading="making" @click="download">{{ t.downloadPdf }}</UButton>
          </template>
          <UButton v-else icon="i-lucide-download" size="lg" @click="print">{{ t.savePdf }}</UButton>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-sm">
        <span>{{ t.template }}</span>
        <UButton
          v-for="key in CV_TEMPLATES"
          :key="key"
          size="xs"
          :variant="template === key ? 'solid' : 'outline'"
          :aria-pressed="template === key"
          @click="use(key)"
        >
          {{ CV_INFO[key].name[siteLang] }}
        </UButton>
        <UButton v-if="template !== saved" size="xs" variant="soft" icon="i-lucide-check" @click="use(template)">{{ t.useTemplate }}</UButton>
      </div>
      <div class="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <div class="flex items-center gap-2">
          <span>{{ t.cvLanguage }}</span>
          <UButton size="xs" :variant="lang === 'en' ? 'solid' : 'outline'" :aria-pressed="lang === 'en'" @click="chosen = 'en'">English</UButton>
          <UButton size="xs" :variant="lang === 'th' ? 'solid' : 'outline'" :aria-pressed="lang === 'th'" @click="chosen = 'th'">ไทย</UButton>
        </div>
        <USwitch v-model="showPhoto" :label="t.photo" />
        <USwitch v-if="template !== 'onepage'" v-model="compact" :label="t.compact" />
        <UCheckbox
          v-for="key in SECTION_KEYS"
          :key="key"
          :label="TITLES[lang][key]"
          :model-value="!hidden.includes(key)"
          @update:model-value="toggle(key, $event === true)"
        />
      </div>
      <p v-if="data?.pdf" class="text-sm text-(--muted)">{{ t.printHint }}</p>
    </div>

    <p v-if="template === 'onepage' && overflow" role="status" class="no-print mx-auto mb-4 max-w-[210mm] rounded-md bg-(--chip-bg) px-4 py-3 text-sm text-(--chip-text)">
      {{ t.overOnePage }}
    </p>

    <p v-if="error" class="no-print mx-auto max-w-[210mm]">{{ t.loadFailed }}</p>
    <template v-else-if="data">
      <CvSidebar v-if="template === 'sidebar'" :resume="data" :lang="lang" :show-photo="showPhoto" :compact="compact" :hidden="hidden" />
      <CvOnePage v-else-if="template === 'onepage'" :resume="data" :lang="lang" :show-photo="showPhoto" :compact="compact" :hidden="hidden" @overflow="overflow = $event" />
      <CvClassic v-else :resume="data" :lang="lang" :show-photo="showPhoto" :compact="compact" :hidden="hidden" />
    </template>
  </div>
</template>
