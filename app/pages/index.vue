<script setup lang="ts">
const { t } = useLang()
const { user } = useUserSession()
const { data: site } = await useFetch('/api/site')

const signedIn = computed(() => Boolean(user.value?.id))
const steps = computed(() => [t.value.step1, t.value.step2, t.value.step3])

useSeoMeta({ title: () => `Portfolio + CV | ${t.value.heroTitle}`, description: () => t.value.heroBody })
</script>

<template>
  <div>
    <header class="overflow-hidden bg-(--band) text-white">
      <div class="mx-auto max-w-5xl px-6 pt-6 pb-16">
        <nav class="flex items-center justify-end gap-x-5 text-sm">
          <NuxtLink :to="signedIn ? '/admin' : '/login'" class="underline-offset-4 hover:underline">
            {{ signedIn ? t.myContent : t.signIn }}
          </NuxtLink>
          <SiteControls on-band />
        </nav>

        <div class="mt-12 grid items-center gap-14 md:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 class="text-4xl leading-tight font-bold text-balance sm:text-5xl">{{ t.heroTitle }}</h1>
            <p class="mt-5 max-w-md text-lg font-light text-pen-100">{{ t.heroBody }}</p>

            <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <UButton v-if="signedIn" to="/admin" size="xl" color="neutral" class="bg-white text-pen-800 hover:bg-pen-50 dark:bg-white dark:text-pen-800">{{ t.goToContent }}</UButton>
              <UButton v-else :href="site?.google ? '/auth/google' : '/login'" external size="xl" color="neutral" class="bg-white text-pen-800 hover:bg-pen-50 dark:bg-white dark:text-pen-800">
                {{ site?.google ? t.googleSignIn : t.signIn }}
              </UButton>
              <NuxtLink v-if="site?.example" :to="`/u/${site.example}`" class="underline underline-offset-4">{{ t.seeExample }}</NuxtLink>
            </div>
            <p v-if="!signedIn" class="mt-4 text-sm text-pen-200">
              {{ site?.signupOpen ? t.privacyNote : t.signupClosed }}
              <NuxtLink to="/privacy" class="underline underline-offset-4">{{ t.privacy }}</NuxtLink>
            </p>
          </div>

          <!-- ข้อมูลชุดเดียวกันในสองรูปแบบ: หน้าเว็บ (หลัง) และ CV ขนาด A4 (หน้า) -->
          <figure class="relative mx-auto w-full max-w-sm pb-10" aria-hidden="true">
            <div class="mr-12 overflow-hidden rounded-lg bg-pen-950 ring-1 ring-white/20">
              <div class="flex gap-1.5 border-b border-white/10 px-3 py-2">
                <span v-for="n in 3" :key="n" class="size-2 rounded-full bg-white/25" />
              </div>
              <div class="px-5 pt-5 pb-24">
                <p class="text-2xl font-bold">{{ t.sampleName }}</p>
                <p class="text-sm text-pen-200">{{ t.sampleRole }}</p>
                <div class="mt-5 h-2 w-3/4 rounded bg-white/20" />
                <div class="mt-2 h-2 w-1/2 rounded bg-white/20" />
              </div>
            </div>
            <div class="absolute right-0 bottom-0 aspect-[210/297] w-40 rotate-3 bg-white p-4 text-[#15211f] shadow-xl">
              <p class="text-sm font-bold">{{ t.sampleName }}</p>
              <p class="text-[10px] text-pen-700">{{ t.sampleRole }}</p>
              <div v-for="block in 3" :key="block" class="mt-3 border-t border-pen-200 pt-2">
                <div class="h-1.5 w-10 rounded bg-pen-700" />
                <div class="mt-1.5 h-1 rounded bg-[#d8dfdc]" />
                <div class="mt-1 h-1 w-4/5 rounded bg-[#d8dfdc]" />
              </div>
            </div>
            <figcaption class="absolute bottom-0 left-0 text-xs text-pen-200">{{ t.sample }}</figcaption>
          </figure>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-6 py-14">
      <ol class="grid gap-8 sm:grid-cols-3">
        <li v-for="(step, index) in steps" :key="index" class="border-t-2 border-(--band) pt-4">
          <span class="text-2xl font-bold text-(--accent-text)">{{ index + 1 }}</span>
          <p class="mt-1 text-lg">{{ step }}</p>
        </li>
      </ol>
    </main>

    <footer class="mx-auto max-w-5xl border-t border-(--line) px-6 py-6 text-sm">
      <NuxtLink to="/privacy" class="underline underline-offset-4">{{ t.privacy }}</NuxtLink>
    </footer>
  </div>
</template>
