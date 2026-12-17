<script setup lang="ts">
// กระดาษกว้าง A4 คงที่ บนจอแคบย่อลงทั้งแผ่น การตัดบรรทัดจึงตรงกับตอนพิมพ์
const A4_PX = 794
const frame = ref<HTMLElement>()
const zoom = ref(1)
let observer: ResizeObserver | undefined

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    zoom.value = Math.min(1, entry!.contentRect.width / A4_PX)
  })
  observer.observe(frame.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="frame" class="cv-frame">
    <div class="cv-paper" :style="{ zoom }">
      <slot />
    </div>
  </div>
</template>
