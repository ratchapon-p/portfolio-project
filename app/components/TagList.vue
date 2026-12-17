<script setup lang="ts">
defineProps<{ tags?: string[] }>()
</script>

<template>
  <ul v-if="tags?.length" class="mt-3 flex flex-wrap gap-2">
    <li v-for="tag in tags" :key="tag" class="rounded-sm bg-(--chip-bg) px-2 py-0.5 text-sm text-(--chip-text)">
      {{ tag }}
    </li>
  </ul>
</template>
