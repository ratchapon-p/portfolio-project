<script setup lang="ts">
// แสดงหน้าเว็บจริงแบบย่อส่วน จอแคบจะแสดงหน้าตาแบบมือถือแทนการย่อหน้าจอใหญ่จนอ่านไม่ออก
const props = defineProps<{ src: string, title: string, wide: number, narrow: number }>()
const HEIGHT = 560

const box = ref<HTMLElement>()
const boxWidth = ref(0)
const width = computed(() => boxWidth.value < 500 ? props.narrow : props.wide)
const scale = computed(() => Math.min(1, boxWidth.value / width.value))
let observer: ResizeObserver | undefined

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    boxWidth.value = entry!.contentRect.width
  })
  observer.observe(box.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="box" class="overflow-hidden rounded-lg border border-(--line)" :style="{ height: `${HEIGHT}px` }">
    <iframe
      v-if="boxWidth"
      :key="src"
      :src="src"
      :title="title"
      class="origin-top-left border-0"
      :style="{ width: `${width}px`, height: `${HEIGHT / scale}px`, transform: `scale(${scale})` }"
    />
  </div>
</template>
