<script setup lang="ts">
// onBand = วางบนแถบสีน้ำเงินของหน้า portfolio
defineProps<{ onBand?: boolean }>()
const { lang, t, setLang } = useLang()
const bandClass = 'text-white hover:text-white hover:bg-white/15 active:bg-white/15'
</script>

<template>
  <div class="flex items-center gap-1">
    <!-- <UButton
      color="neutral"
      variant="ghost"
      icon="i-lucide-languages"
      :class="onBand ? bandClass : ''"
      :aria-label="t.switchLanguage"
      :title="t.switchLanguage"
      @click="setLang(lang === 'th' ? 'en' : 'th')"
    >
      {{ lang === 'th' ? 'EN' : 'ไทย' }}
    </UButton> -->
    <UColorModeButton :class="onBand ? bandClass : ''" />
  </div>
</template>
