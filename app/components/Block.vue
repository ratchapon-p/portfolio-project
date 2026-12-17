<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <section class="grid gap-4 border-t border-(--line) py-10 md:grid-cols-[12rem_1fr] md:gap-10">
    <h2 class="text-xl font-semibold text-(--accent-text)">
      {{ title }}
    </h2>
    <div class="min-w-0">
      <slot />
    </div>
  </section>
</template>
