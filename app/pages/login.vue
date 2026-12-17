<script setup lang="ts">
const { user, fetch: refreshSession } = useUserSession()
if (user.value?.id) await navigateTo('/admin')

const { t } = useLang()
const route = useRoute()
const { data: site } = await useFetch('/api/site')

const form = reactive({ email: '', password: '' })
const message = ref('')
const loading = ref(false)

// server ส่งกลับมาเป็นรหัสสั้น ๆ จึงไม่แสดงข้อความจาก URL ตรง ๆ
const redirected = computed(() => {
  const errors: Record<string, string> = {
    google: t.value.errGoogle, unverified: t.value.errUnverified, closed: t.value.errClosed,
    mismatch: t.value.errMismatch, server: t.value.errServer,
  }
  const code = String(route.query.error ?? '')
  return Object.hasOwn(errors, code) ? errors[code] : ''
})

async function login() {
  loading.value = true
  message.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: form })
    await refreshSession()
    await navigateTo('/admin')
  }
  catch (error: any) {
    message.value = error?.data?.data?.message || t.value.signInFailed
  }
  finally {
    loading.value = false
  }
}

useHead({ title: () => t.value.signIn })
</script>

<template>
  <main class="mx-auto max-w-sm px-6 py-16">
    <SiteControls class="mb-8 justify-end" />
    <h1 class="text-3xl font-bold">{{ t.signIn }}</h1>
    <p v-if="redirected" role="alert" class="mt-4 text-sm text-error">{{ redirected }}</p>

    <template v-if="site?.google">
      <UButton href="/auth/google" external block size="lg" class="mt-8">{{ t.googleSignIn }}</UButton>
      <p class="mt-3 text-sm text-(--muted)">
        {{ site.signupOpen ? t.privacyNote : t.signupClosed }}
        <NuxtLink to="/privacy" class="underline underline-offset-4">{{ t.privacy }}</NuxtLink>
      </p>
    </template>
    <p v-else class="mt-6 text-sm text-(--muted)">{{ t.googleOff }}</p>

    <details v-if="site?.password" class="mt-10 border-t border-(--line) pt-4" :open="!site.google">
      <summary class="cursor-pointer text-sm">{{ t.ownerSignIn }}</summary>
      <form class="mt-4 space-y-4" @submit.prevent="login">
        <UFormField :label="t.email">
          <UInput v-model="form.email" type="email" autocomplete="username" required class="w-full" />
        </UFormField>
        <UFormField :label="t.password">
          <UInput v-model="form.password" type="password" autocomplete="current-password" required class="w-full" />
        </UFormField>
        <p v-if="message" role="alert" class="text-sm text-error">{{ message }}</p>
        <UButton type="submit" block color="neutral" variant="outline" :loading="loading">{{ t.signIn }}</UButton>
      </form>
    </details>

    <NuxtLink to="/" class="mt-6 inline-block text-sm underline underline-offset-4">{{ t.goHome }}</NuxtLink>
  </main>
</template>
