<script setup lang="ts">
import { PROFILE_FIELDS, SECTIONS, SECTION_KEYS, type Field, type Item, type Profile, type SectionKey } from '~~/shared/sections'

const MAX_FILE = 10 * 1024 * 1024

const notify = useNotify()
const { lang, t } = useLang()

interface Row { key: string, selected: boolean, open: boolean, duplicate: boolean, values: Record<string, string> }
interface Group { section: SectionKey, rows: Row[] }
interface ProfileRow { field: Field, selected: boolean, value: string, current: string }

const input = ref<HTMLInputElement>()
const pasted = ref('')
const raw = ref('')
const busy = ref(false)
const reviewing = ref(false)
const profileRows = ref<ProfileRow[]>([])
const groups = ref<Group[]>([])

const field = (section: SectionKey, key: string) => SECTIONS[section].fields.find(f => f.key === key)!
const fieldsOf = (section: SectionKey) => SECTIONS[section].fields.filter((f: Field) => f.type !== 'image')
const missing = (section: SectionKey, row: Row) => fieldsOf(section).some((f: Field) => f.required && !row.values[f.key]?.trim())
const same = (value: unknown) => String(value ?? '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '')
const identity = (section: SectionKey, values: Record<string, unknown>) =>
  same(values[SECTIONS[section].titleKey]) + (section === 'experiences' || section === 'educations' ? `|${same(values[SECTIONS[section].subtitleKey])}` : '')

const selectedCount = computed(() => profileRows.value.filter(r => r.selected).length
  + groups.value.reduce((sum, g) => sum + g.rows.filter(r => r.selected).length, 0))
const incomplete = computed(() => groups.value.some(g => g.rows.some(r => r.selected && missing(g.section, r))))

async function review(lines: CvLine[]) {
  raw.value = lines.map(l => l.text).join('\n')
  const parsed = parseCv(lines)
  const profile = await $fetch<Profile>('/api/admin/profile')

  profileRows.value = PROFILE_FIELDS.filter(f => parsed.profile[f.key]).map(f => ({
    field: f,
    value: parsed.profile[f.key]!,
    current: profile[f.key] ?? '',
    // ค่าที่กรอกไว้แล้วไม่เขียนทับ เว้นแต่ผู้ใช้เลือกเอง
    selected: !profile[f.key],
  }))

  const found = SECTION_KEYS.filter(key => parsed.sections[key].length)
  groups.value = await Promise.all(found.map(async (section): Promise<Group> => {
    const existing = new Set((await $fetch<Item[]>(`/api/admin/${section}`)).map(item => identity(section, item)))
    return {
      section,
      rows: parsed.sections[section].map((values, i) => {
        const duplicate = existing.has(identity(section, values))
        const row: Row = { key: `${section}-${i}`, selected: !duplicate, open: false, duplicate, values: { ...values } }
        row.open = !duplicate && missing(section, row)
        return row
      }),
    }
  }))
  reviewing.value = true
}

async function run(read: () => Promise<CvLine[]>) {
  busy.value = true
  try {
    const lines = await read()
    if (!lines.length) notify.fail({ message: t.value.noText }, t.value.importFailed)
    else await review(lines)
  }
  catch (e) {
    notify.fail(e, t.value.importFailed)
  }
  finally {
    busy.value = false
    if (input.value) input.value.value = ''
  }
}

function pickFile() {
  const file = input.value?.files?.[0]
  if (!file) return
  if (file.size > MAX_FILE) return notify.fail({ message: t.value.fileTooBig }, t.value.importFailed)
  return run(() => readCvPdf(file))
}

const readPasted = () => run(async () => pasted.value.split('\n').map(text => ({ text })).filter(l => l.text.trim()))

function reset() {
  reviewing.value = false
  groups.value = []
  profileRows.value = []
  raw.value = ''
}

async function save() {
  busy.value = true
  try {
    const profile = Object.fromEntries(profileRows.value.filter(r => r.selected && r.value.trim()).map(r => [r.field.key, r.value]))
    const sections = Object.fromEntries(groups.value.map(g => [g.section, g.rows.filter(r => r.selected).map(row =>
      Object.fromEntries(fieldsOf(g.section).map((f: Field) => [f.key, f.type === 'tags'
        ? (row.values[f.key] ?? '').split(',').map(v => v.trim()).filter(Boolean)
        : row.values[f.key] ?? ''])),
    )]))
    await $fetch('/api/import', { method: 'POST', body: { profile, sections } })
    notify.success(t.value.imported)
    pasted.value = ''
    const first = groups.value.find(g => g.rows.some(r => r.selected))?.section
    reset()
    await navigateTo({ query: { s: first ?? 'profile' } })
  }
  catch (e) {
    notify.fail(e, t.value.importFailed)
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <div v-if="!reviewing" class="space-y-6">
    <p class="text-(--muted)">{{ t.importHint }}</p>
    <div>
      <input ref="input" type="file" accept="application/pdf,.pdf" class="hidden" @change="pickFile">
      <UButton icon="i-lucide-file-up" :loading="busy" @click="input?.click()">{{ t.chooseFile }}</UButton>
    </div>
    <form class="space-y-3" @submit.prevent="readPasted">
      <UFormField :label="t.pasteText">
        <UTextarea v-model="pasted" :rows="8" class="w-full" />
      </UFormField>
      <UButton type="submit" color="neutral" variant="outline" :disabled="!pasted.trim()">{{ t.readText }}</UButton>
    </form>
  </div>

  <div v-else class="space-y-8">
    <p class="text-sm text-(--muted)">{{ t.reviewHint }}</p>
    <p v-if="!profileRows.length && !groups.length">{{ t.nothingFound }}</p>

    <section v-if="profileRows.length" class="space-y-4">
      <h3 class="font-semibold">{{ t.addAsType }}</h3>
      <div v-for="row in profileRows" :key="row.field.key" class="flex gap-3">
        <UCheckbox v-model="row.selected" :aria-label="row.field.label[lang]" class="mt-7" />
        <div class="min-w-0 flex-1">
          <FieldInput v-model="row.value" :field="{ ...row.field, help: undefined, required: false }" />
          <p v-if="row.current" class="mt-1 text-sm break-words text-(--muted)">{{ t.overwriteProfile }}: {{ row.current }}</p>
        </div>
      </div>
    </section>

    <section v-for="group in groups" :key="group.section">
      <h3 class="mb-2 font-semibold">{{ SECTIONS[group.section].label[lang] }} ({{ group.rows.length }})</h3>
      <ul class="divide-y divide-(--line) border-y border-(--line)">
        <li v-for="row in group.rows" :key="row.key" class="py-3">
          <div class="flex items-start gap-3">
            <UCheckbox v-model="row.selected" :aria-label="row.values[SECTIONS[group.section].titleKey]" class="mt-1" />
            <div class="min-w-0 flex-1">
              <p class="font-semibold break-words">{{ row.values[SECTIONS[group.section].titleKey] || '—' }}</p>
              <p class="text-sm break-words text-(--muted)">{{ row.values[SECTIONS[group.section].subtitleKey] }}</p>
              <p v-if="row.duplicate" class="text-sm text-warning">{{ t.alreadyExists }}</p>
              <p v-if="row.selected && missing(group.section, row)" class="text-sm text-error">{{ t.fillRequired }}</p>
            </div>
            <UButton color="neutral" variant="ghost" icon="i-lucide-pencil" :aria-label="t.edit" :aria-expanded="row.open" @click="row.open = !row.open" />
          </div>
          <div v-if="row.open" class="mt-3 space-y-3 pl-7">
            <FieldInput v-for="f in fieldsOf(group.section)" :key="f.key" v-model="row.values[f.key]" :field="field(group.section, f.key)" />
          </div>
        </li>
      </ul>
    </section>

    <details class="text-sm">
      <summary class="cursor-pointer">{{ t.rawText }}</summary>
      <pre class="mt-2 max-h-72 overflow-auto rounded-md bg-(--desk) p-3 whitespace-pre-wrap">{{ raw }}</pre>
    </details>

    <div class="flex flex-wrap items-center gap-3">
      <UButton icon="i-lucide-check" :loading="busy" :disabled="!selectedCount || incomplete" @click="save">{{ t.importSelected }} ({{ selectedCount }})</UButton>
      <UButton color="neutral" variant="outline" @click="reset">{{ t.startOver }}</UButton>
      <p v-if="incomplete" class="text-sm text-error">{{ t.fillRequired }}</p>
    </div>
  </div>
</template>
