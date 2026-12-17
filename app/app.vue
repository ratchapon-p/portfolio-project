<script setup lang="ts">
import { en, th } from '@nuxt/ui/locale'

const { lang } = useLang()
useHead({ htmlAttrs: { lang: () => lang.value } })
</script>

<template>
  <UApp :locale="lang === 'th' ? th : en">
    <NuxtPage />
  </UApp>
</template>
