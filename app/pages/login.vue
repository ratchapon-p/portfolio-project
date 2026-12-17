<script setup lang="ts">
const { loggedIn, fetch: refreshSession } = useUserSession()
if (loggedIn.value) await navigateTo('/admin')

const { t } = useLang()
const form = reactive({ email: '', password: '' })
const message = ref('')
const loading = ref(false)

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
    <form class="mt-8 space-y-4" @submit.prevent="login">
      <UFormField :label="t.email">
        <UInput v-model="form.email" type="email" autocomplete="username" required class="w-full" />
      </UFormField>
      <UFormField :label="t.password">
        <UInput v-model="form.password" type="password" autocomplete="current-password" required class="w-full" />
      </UFormField>
      <p v-if="message" role="alert" class="text-sm text-error">{{ message }}</p>
      <UButton type="submit" block :loading="loading">{{ t.signIn }}</UButton>
    </form>
    <NuxtLink to="/" class="mt-6 inline-block text-sm underline underline-offset-4">{{ t.backToPortfolio }}</NuxtLink>
  </main>
</template>
