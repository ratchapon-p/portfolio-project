<script setup lang="ts">
import { CV_INFO, CV_TEMPLATES, PORTFOLIO_INFO, PORTFOLIO_TEMPLATES, type Templates } from '~~/shared/templates'

const { lang, t } = useLang()
const { user } = useUserSession()
const notify = useNotify()

const { data, error } = await useFetch<Templates>('/api/me/templates')

type Kind = keyof Templates
const kind = ref<Kind>('portfolio')
// แบบที่กำลังดูตัวอย่างของแต่ละประเภท ตั้งต้นที่แบบที่ใช้อยู่
const picked = reactive<Templates>({ portfolio: data.value?.portfolio ?? 'classic', cv: data.value?.cv ?? 'classic' })
const saving = ref(false)

const choices = computed(() => kind.value === 'portfolio'
  ? PORTFOLIO_TEMPLATES.map(id => ({ id, ...PORTFOLIO_INFO[id] }))
  : CV_TEMPLATES.map(id => ({ id, ...CV_INFO[id] })))
const path = computed(() => kind.value === 'portfolio' ? `/u/${user.value?.username}` : '/cv')
const inUse = computed(() => data.value?.[kind.value] === picked[kind.value])

function pick(id: string) {
  picked[kind.value] = id as never
}

async function use() {
  saving.value = true
  try {
    data.value = await $fetch<Templates>('/api/me/templates', { method: 'PUT', body: { [kind.value]: picked[kind.value] } })
    notify.success(t.value.templateSaved)
  }
  catch (e) {
    notify.fail(e)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <p v-if="error">{{ t.loadFailed }}</p>
  <div v-else class="space-y-5">
    <div class="flex gap-2">
      <UButton
        v-for="k in (['portfolio', 'cv'] as const)"
        :key="k"
        :variant="kind === k ? 'solid' : 'outline'"
        :aria-pressed="kind === k"
        @click="kind = k"
      >
        {{ k === 'portfolio' ? t.portfolioPage : 'CV' }}
      </UButton>
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <button
        v-for="choice in choices"
        :key="`${kind}-${choice.id}`"
        type="button"
        class="cursor-pointer rounded-lg border-2 p-3 text-left"
        :class="picked[kind] === choice.id ? 'border-primary' : 'border-(--line) hover:border-pen-300'"
        :aria-pressed="picked[kind] === choice.id"
        @click="pick(choice.id)"
      >
        <TemplateSketch :name="`${kind}-${choice.id}` as never" />
        <span class="mt-2 flex flex-wrap items-center gap-2">
          <span class="font-semibold">{{ choice.name[lang] }}</span>
          <UBadge v-if="data?.[kind] === choice.id" variant="soft">{{ t.inUse }}</UBadge>
        </span>
        <span class="mt-1 block text-sm text-(--muted)">{{ choice.about[lang] }}</span>
      </button>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-(--muted)">{{ t.previewNote }}</p>
      <div class="flex gap-2">
        <UButton :to="`${path}?template=${picked[kind]}`" color="neutral" variant="ghost" icon="i-lucide-maximize-2">{{ t.openFull }}</UButton>
        <UButton icon="i-lucide-check" :disabled="inUse" :loading="saving" @click="use">{{ t.useTemplate }}</UButton>
      </div>
    </div>

    <ClientOnly>
      <ScaledFrame
        :src="`${path}?template=${picked[kind]}&preview=1`"
        :title="t.previewing"
        :wide="kind === 'portfolio' ? 1200 : 850"
        :narrow="kind === 'portfolio' ? 420 : 850"
      />
    </ClientOnly>
  </div>
</template>
