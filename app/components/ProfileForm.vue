<script setup lang="ts">
import { PROFILE_FIELDS } from '~~/shared/sections'

const notify = useNotify()
const { t } = useLang()
const { data, error } = await useFetch('/api/admin/profile')
const form = reactive<Record<string, string>>({})
watchEffect(() => Object.assign(form, data.value))
const saving = ref(false)

async function save() {
  saving.value = true
  try {
    data.value = await $fetch('/api/admin/profile', { method: 'PUT', body: form })
    notify.success(t.value.profileSaved)
  }
  catch (e) {
    notify.fail(e, t.value.profileSaveFailed)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <p v-if="error" role="alert">{{ t.loadFailed }}</p>
  <form v-else class="space-y-4" @submit.prevent="save">
    <FieldInput v-for="field in PROFILE_FIELDS" :key="field.key" v-model="form[field.key]" :field="field" />
    <UButton type="submit" :loading="saving">{{ t.saveProfile }}</UButton>
  </form>
</template>
