<script setup lang="ts">
import type { Field } from '~~/shared/sections'

defineProps<{ field: Field }>()
const { lang } = useLang()
const value = defineModel<string>({ default: '' })
</script>

<template>
  <!-- ช่องรูปมีปุ่มหลายอัน จึงไม่ครอบด้วย label ของ UFormField -->
  <div v-if="field.type === 'image'" role="group" :aria-label="field.label[lang]" class="space-y-1">
    <p class="text-sm font-medium">{{ field.label[lang] }}</p>
    <ImageInput v-model="value" :max-edge="field.key === 'photoUrl' ? 600 : 1400" />
  </div>
  <UFormField v-else :label="field.label[lang]" :help="field.help?.[lang]" :required="field.required">
    <UTextarea v-if="field.type === 'textarea'" v-model="value" :rows="5" autoresize class="w-full" />
    <UInput
      v-else
      v-model="value"
      :type="field.type === 'url' ? 'url' : 'text'"
      :placeholder="field.placeholder"
      :required="field.required"
      class="w-full"
    />
  </UFormField>
</template>
