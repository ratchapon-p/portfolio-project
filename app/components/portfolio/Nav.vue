<script setup lang="ts">
defineProps<{ isMine: boolean, loggedIn: boolean, onBand?: boolean }>()
const { t: ui } = useLang()
</script>

<template>
  <nav class="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-sm">
    <template v-if="isMine">
      <NuxtLink to="/cv" class="underline-offset-4 hover:underline">{{ ui.viewCv }}</NuxtLink>
      <NuxtLink to="/admin?s=profile" class="underline-offset-4 hover:underline">{{ ui.editContent }}</NuxtLink>
    </template>
    <NuxtLink v-else-if="loggedIn" to="/admin" class="underline-offset-4 hover:underline">{{ ui.myContent }}</NuxtLink>
    <NuxtLink v-else to="/" class="underline-offset-4 hover:underline">{{ ui.makeYours }}</NuxtLink>
    <SiteControls :on-band="onBand" />
  </nav>
</template>
