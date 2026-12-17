<script setup lang="ts">
// มาถึงหน้านี้หลังเข้าด้วย Google ด้วยบัญชีที่ลบไปแล้ว ต้องกดยืนยันก่อนจึงจะกู้คืน
const { lang, t } = useLang()
const notify = useNotify()
const { fetch: refreshSession, clear } = useUserSession()
const { data, error } = await useFetch('/api/account/restore')
const busy = ref(false)

const until = computed(() => data.value
  ? new Intl.DateTimeFormat(lang.value === 'th' ? 'th-TH' : 'en-GB', { dateStyle: 'long', timeZone: 'Asia/Bangkok' }).format(new Date(data.value.purgeAt))
  : '')

async function restore() {
  busy.value = true
  try {
    await $fetch('/api/account/restore', { method: 'POST' })
    await refreshSession()
    await navigateTo('/admin?s=account')
  }
  catch (e) {
    notify.fail(e, t.value.restoreFailed)
    busy.value = false
  }
}

async function keep() {
  await clear()
  await navigateTo('/')
}

useHead({ title: () => t.value.restoreTitle })
</script>

<template>
  <main class="mx-auto max-w-md px-6 py-20">
    <template v-if="error || !data">
      <p>{{ t.nothingToRestore }}</p>
      <NuxtLink to="/" class="mt-6 inline-block underline underline-offset-4">{{ t.goHome }}</NuxtLink>
    </template>
    <template v-else>
      <h1 class="text-2xl font-bold">{{ t.restoreTitle }}</h1>
      <p class="mt-3 font-semibold break-all">{{ data.email }}</p>
      <p class="mt-3">{{ t.restoreBody }} {{ until }}</p>
      <p class="mt-2 text-sm text-(--muted)">{{ t.restoreNote }}</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <UButton icon="i-lucide-rotate-ccw" :loading="busy" @click="restore">{{ t.restoreAccount }}</UButton>
        <UButton color="neutral" variant="outline" @click="keep">{{ t.keepDeleted }}</UButton>
      </div>
    </template>
  </main>
</template>
