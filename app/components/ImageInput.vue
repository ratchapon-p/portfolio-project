<script setup lang="ts">
import { IMAGE_PATH } from '~~/shared/images'

// อัปโหลดรูปจากเครื่อง หรือวางลิงก์รูปจากที่อื่น
const props = defineProps<{ maxEdge: number }>()
const value = defineModel<string>({ default: '' })

const { t } = useLang()
const notify = useNotify()
const input = ref<HTMLInputElement>()
const busy = ref(false)
const uploaded = computed(() => IMAGE_PATH.test(value.value))

async function pick() {
  const file = input.value?.files?.[0]
  if (!file) return
  busy.value = true
  try {
    const blob = await resizeImage(file, props.maxEdge)
    if (!blob) {
      notify.fail({ message: t.value.imageUnreadable }, t.value.uploadFailed)
      return
    }
    const { url } = await $fetch<{ url: string }>('/api/images', { method: 'POST', body: blob, headers: { 'content-type': blob.type } })
    value.value = url
  }
  catch (e) {
    notify.fail(e, t.value.uploadFailed)
  }
  finally {
    busy.value = false
    // เลือกไฟล์เดิมซ้ำได้
    if (input.value) input.value.value = ''
  }
}
</script>

<template>
  <div class="space-y-2">
    <img v-if="value" :src="value" alt="" class="max-h-32 max-w-full rounded-md border border-(--line)">
    <div class="flex flex-wrap items-center gap-2">
      <input ref="input" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="pick">
      <UButton color="neutral" variant="outline" icon="i-lucide-upload" :loading="busy" @click="input?.click()">{{ value ? t.changeImage : t.uploadImage }}</UButton>
      <UButton v-if="value" color="neutral" variant="ghost" icon="i-lucide-x" @click="value = ''">{{ t.removeImage }}</UButton>
    </div>
    <UInput v-if="!uploaded" v-model="value" type="url" placeholder="https://" :aria-label="t.imageLink" class="w-full" />
    <p class="text-sm text-(--muted)">{{ uploaded ? t.imageSaveHint : t.imageLinkHint }}</p>
  </div>
</template>
