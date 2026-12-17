<script setup lang="ts">
import { localize, SECTIONS, type Item, type SectionKey } from '~~/shared/sections'

const props = defineProps<{ section: SectionKey }>()
const config = SECTIONS[props.section]
const url = `/api/admin/${props.section}`

const notify = useNotify()
const { lang, t } = useLang()
const { data: items, error, refresh } = await useFetch<Item[]>(url, { default: () => [] })

const open = ref(false)
const saving = ref(false)
const editingId = ref<string | null>(null)
const removing = ref<Item | null>(null)
const form = reactive<Record<string, any>>({})

const text = (value: unknown) => Array.isArray(value) ? value.join(', ') : String(value ?? '')

function edit(item?: Item) {
  editingId.value = item?.id ?? null
  for (const field of config.fields) form[field.key] = text(item?.[field.key])
  form.visible = item?.visible ?? true
  form.showInCv = item?.showInCv ?? true
  open.value = true
}

function body() {
  const out: Record<string, unknown> = { visible: form.visible, showInCv: form.showInCv }
  for (const field of config.fields) {
    out[field.key] = field.type === 'tags'
      ? String(form[field.key]).split(',').map(v => v.trim()).filter(Boolean)
      : form[field.key]
  }
  return out
}

async function save() {
  saving.value = true
  try {
    await $fetch(editingId.value ? `${url}/${editingId.value}` : url, {
      method: editingId.value ? 'PUT' : 'POST',
      body: body(),
    })
    open.value = false
    await refresh()
    notify.success(t.value.saved)
  }
  catch (e) {
    notify.fail(e, t.value.saveFailed)
  }
  finally {
    saving.value = false
  }
}

async function remove() {
  try {
    await $fetch(`${url}/${removing.value!.id}`, { method: 'DELETE' })
    removing.value = null
    await refresh()
    notify.success(t.value.deleted)
  }
  catch (e) {
    notify.fail(e, t.value.deleteFailed)
  }
}

async function move(index: number, step: -1 | 1) {
  const ids = items.value.map(i => i.id)
  const [id] = ids.splice(index, 1)
  ids.splice(index + step, 0, id!)
  try {
    await $fetch(`${url}/reorder`, { method: 'PUT', body: { ids } })
    await refresh()
  }
  catch (e) {
    notify.fail(e, t.value.reorderFailed)
  }
}
const rows = computed(() => items.value.map(item => ({ item, shown: localize(item, config.fields, lang.value) })))
</script>

<template>
  <div>
    <UButton icon="i-lucide-plus" @click="edit()">{{ t.addItem }}</UButton>

    <p v-if="error" role="alert" class="mt-6">{{ t.loadFailed }}</p>
    <p v-else-if="!items.length" class="mt-6 text-(--muted)">{{ t.emptySection }}</p>

    <ul v-else class="mt-6 divide-y divide-(--line) border-y border-(--line)">
      <li v-for="({ item, shown }, index) in rows" :key="item.id" class="flex flex-wrap items-center gap-3 py-3">
        <div class="min-w-0 flex-1 basis-48">
          <p class="truncate font-semibold">{{ shown[config.titleKey] }}</p>
          <p class="truncate text-sm text-(--muted)">{{ text(shown[config.subtitleKey]) }}</p>
          <p v-if="!item.visible || !item.showInCv" class="text-sm text-warning">
            {{ [!item.visible && t.hiddenFromPortfolio, !item.showInCv && t.notInCv].filter(Boolean).join(', ') }}
          </p>
        </div>
        <div class="flex gap-1">
          <UButton color="neutral" variant="ghost" icon="i-lucide-arrow-up" :aria-label="t.moveUp" :disabled="index === 0" @click="move(index, -1)" />
          <UButton color="neutral" variant="ghost" icon="i-lucide-arrow-down" :aria-label="t.moveDown" :disabled="index === items.length - 1" @click="move(index, 1)" />
          <UButton color="neutral" variant="ghost" icon="i-lucide-pencil" :aria-label="t.edit" @click="edit(item)" />
          <UButton color="error" variant="ghost" icon="i-lucide-trash-2" :aria-label="t.remove" @click="removing = item" />
        </div>
      </li>
    </ul>

    <USlideover v-model:open="open" :title="`${editingId ? t.editItem : t.addItem}: ${config.label[lang]}`" :description="t.requiredHint">
      <template #body>
        <form class="space-y-4" @submit.prevent="save">
          <FieldInput v-for="field in config.fields" :key="field.key" v-model="form[field.key]" :field="field" />
          <USwitch v-model="form.visible" :label="t.showOnPortfolio" />
          <USwitch v-model="form.showInCv" :label="t.includeInCv" />
          <UButton type="submit" :loading="saving">{{ t.save }}</UButton>
        </form>
      </template>
    </USlideover>

    <UModal
      :open="!!removing"
      :title="t.deleteTitle"
      :description="removing ? `${removing[config.titleKey]} ${t.willBeDeleted}` : ''"
      @update:open="(value: boolean) => { if (!value) removing = null }"
    >
      <template #footer>
        <UButton color="error" @click="remove">{{ t.remove }}</UButton>
        <UButton color="neutral" variant="outline" @click="removing = null">{{ t.cancel }}</UButton>
      </template>
    </UModal>
  </div>
</template>
