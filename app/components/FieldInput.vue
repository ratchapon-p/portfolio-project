<script setup lang="ts">
import type { Field } from '~~/shared/sections'

defineProps<{ field: Field }>()
const { lang } = useLang()
const value = defineModel<string>({ default: '' })
</script>

<template>
  <UFormField :label="field.label[lang]" :help="field.help?.[lang]" :required="field.required">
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
