<script setup lang="ts">
// ภาพโครงร่างย่อของแต่ละรูปแบบ ใช้ให้แยกออกตั้งแต่ก่อนกดดูตัวอย่าง
defineProps<{ name: 'portfolio-classic' | 'portfolio-plain' | 'portfolio-showcase' | 'cv-classic' | 'cv-sidebar' | 'cv-onepage' }>()

type Box = [x: number, y: number, w: number, h: number, tone?: 'accent' | 'soft']
const rows = (x: number, y: number, w: number, count: number, gap = 6): Box[] =>
  Array.from({ length: count }, (_, i) => [x, y + i * gap, i % 3 === 2 ? w * 0.7 : w, 2])

const SKETCHES: Record<string, Box[]> = {
  'portfolio-classic': [[0, 0, 120, 30, 'accent'], [8, 40, 20, 4, 'soft'], ...rows(38, 40, 72, 3), [8, 62, 20, 4, 'soft'], ...rows(38, 62, 72, 3)],
  'portfolio-plain': [[22, 8, 46, 7], [22, 19, 30, 3], [22, 30, 76, 1.5, 'accent'], ...rows(22, 36, 14, 3, 7), ...rows(42, 36, 56, 3, 7), [22, 60, 76, 1.5, 'accent'], ...rows(22, 66, 14, 2, 7), ...rows(42, 66, 56, 2, 7)],
  'portfolio-showcase': [[0, 0, 36, 84, 'accent'], [44, 8, 68, 30, 'soft'], [44, 42, 32, 22, 'soft'], [80, 42, 32, 22, 'soft'], ...rows(44, 70, 68, 2)],
  'cv-classic': [[36, 8, 30, 5], [36, 17, 48, 1.5, 'accent'], ...rows(36, 22, 48, 4), [36, 49, 48, 1.5, 'accent'], ...rows(36, 54, 48, 4)],
  'cv-sidebar': [[30, 2, 20, 80, 'soft'], [35, 8, 10, 10, 'accent'], ...rows(34, 24, 12, 7), [56, 8, 26, 5], ...rows(56, 18, 34, 4), [56, 45, 34, 1.5, 'accent'], ...rows(56, 50, 34, 5)],
  'cv-onepage': [[36, 8, 24, 5], ...rows(72, 8, 12, 2, 4), [36, 18, 48, 1.5, 'accent'], ...[24, 40, 56, 72].flatMap(y => [[36, y, 10, 2.5, 'accent'] as Box, ...rows(50, y, 34, 2, 5)])],
}
</script>

<template>
  <svg viewBox="0 0 120 84" class="w-full rounded-md border border-(--line)" aria-hidden="true">
    <rect v-if="name.startsWith('cv-')" x="30" y="2" width="60" height="80" class="fill-white stroke-(--line)" />
    <rect
      v-for="([x, y, w, h, tone], i) in SKETCHES[name]"
      :key="i"
      :x="x" :y="y" :width="w" :height="h" rx="1"
      :class="tone === 'accent' ? 'fill-pen-600' : tone === 'soft' ? 'fill-pen-200' : 'fill-zinc-400'"
    />
  </svg>
</template>
