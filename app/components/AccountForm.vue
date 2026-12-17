<script setup lang="ts">
import type { Account } from '~~/shared/users'

const notify = useNotify()
const { t } = useLang()
const { fetch: refreshSession } = useUserSession()
const { data, error } = await useFetch<Account>('/api/me')
const username = ref(data.value?.username ?? '')
const saving = ref(false)

const origin = useRequestURL().origin
const link = computed(() => `${origin}/u/${data.value?.username ?? ''}`)

async function save() {
  saving.value = true
  try {
    data.value = await $fetch<Account>('/api/me', { method: 'PUT', body: { username: username.value } })
    username.value = data.value!.username
    await refreshSession()
    notify.success(t.value.usernameSaved)
  }
  catch (e) {
    notify.fail(e, t.value.saveFailed)
  }
  finally {
    saving.value = false
  }
}

async function setPublic(value: boolean) {
  try {
    data.value = await $fetch<Account>('/api/me', { method: 'PUT', body: { isPublic: value } })
    notify.success(t.value.publicSaved)
  }
  catch (e) {
    notify.fail(e, t.value.saveFailed)
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(link.value)
    notify.success(t.value.linkCopied)
  }
  catch {
    // บาง browser ไม่ให้เขียน clipboard ผู้ใช้ยังเลือกคัดลอกจากข้อความได้
  }
}
</script>

<template>
  <p v-if="error" role="alert">{{ t.loadFailed }}</p>
  <div v-else class="space-y-8">
    <p>{{ t.accountEmail }} <span class="font-semibold break-all">{{ data?.email }}</span></p>

    <USwitch
      :model-value="data?.isPublic"
      :label="t.publicPage"
      :description="data?.isPublic ? t.publicOn : t.publicOff"
      @update:model-value="setPublic"
    />

    <div class="flex flex-wrap items-center gap-3">
      <NuxtLink :to="`/u/${data?.username}`" class="break-all underline underline-offset-4">{{ link }}</NuxtLink>
      <UButton size="sm" color="neutral" variant="outline" icon="i-lucide-copy" @click="copy">{{ t.copyLink }}</UButton>
    </div>

    <form class="space-y-4" @submit.prevent="save">
      <UFormField :label="t.username" :help="t.usernameHelp">
        <UInput v-model="username" required minlength="3" maxlength="30" autocapitalize="none" spellcheck="false" class="w-full max-w-sm">
          <template #leading><span class="text-(--muted)">/u/</span></template>
        </UInput>
      </UFormField>
      <UButton type="submit" :loading="saving">{{ t.saveUsername }}</UButton>
    </form>

    <AccountData v-if="data" :username="data.username" :is-owner="data.isOwner" />
  </div>
</template>
