<script setup lang="ts">
import type { CvProps } from '~/composables/useCvData'

const props = defineProps<CvProps>()
const emit = defineEmits<{ overflow: [over: boolean] }>()
const { t, p, contacts, links, noName, list } = useCvData(props)
const after = ['educations', 'certificates', 'awards'] as const

const PX_PER_MM = 96 / 25.4
const MARGIN_MM = 9
const MAX_PT = 10.5
const MIN_PT = 8
const body = ref<HTMLElement>()

// ลดขนาดตัวอักษรทีละขั้นจนเนื้อหาพอดีหนึ่งหน้า (ทุกระยะในแบบนี้ใช้หน่วย em จึงย่อตามกัน)
function fit() {
  const el = body.value
  if (!el) return
  const paper = el.closest<HTMLElement>('.cv-paper')
  const zoom = paper?.style.zoom ?? ''
  if (paper) paper.style.zoom = '1'
  const room = (297 - MARGIN_MM * 2) * PX_PER_MM - 4
  let size = MAX_PT
  el.style.fontSize = `${size}pt`
  while (el.offsetHeight > room && size > MIN_PT) {
    size -= 0.25
    el.style.fontSize = `${size}pt`
  }
  const over = el.offsetHeight > room
  if (paper) paper.style.zoom = zoom
  emit('overflow', over)
}

watch(() => [props.resume, props.lang, props.showPhoto, props.hidden], () => nextTick(fit), { deep: true })
onMounted(async () => {
  fit()
  // ฟอนต์ไทยโหลดเมื่อมีตัวอักษรใช้ จึงวัดใหม่หลังโหลดเสร็จ
  document.fonts.addEventListener('loadingdone', fit)
  await document.fonts.ready
  fit()
})
onBeforeUnmount(() => {
  document.fonts.removeEventListener('loadingdone', fit)
  emit('overflow', false)
})
</script>

<template>
  <CvPaper>
    <table class="cv-sheet cv-onepage">
      <thead><tr><td><div class="cv-margin" /></td></tr></thead>
      <tfoot><tr><td><div class="cv-margin" /></td></tr></tfoot>
      <tbody>
        <tr>
          <td class="cv-body">
            <div ref="body" class="cv-fit">
              <header class="cv-head">
                <img v-if="showPhoto && p.photoUrl" :src="p.photoUrl" alt="" class="cv-photo">
                <div class="cv-who">
                  <h1>{{ p.name || noName }}</h1>
                  <p v-if="p.headline" class="cv-headline">{{ p.headline }}</p>
                </div>
                <div class="cv-contacts">
                  <p v-for="c in contacts" :key="c">{{ c }}</p>
                  <p v-for="link in links" :key="link"><a :href="link">{{ shortUrl(link) }}</a></p>
                </div>
              </header>

              <section v-if="p.summary">
                <h2>{{ t.summary }}</h2>
                <div><p class="cv-pre">{{ p.summary }}</p></div>
              </section>

              <section v-if="list('experiences').length">
                <h2>{{ t.experiences }}</h2>
                <div><CvEntries section="experiences" :items="list('experiences')" :lang="lang" compact /></div>
              </section>

              <section v-if="list('projects').length">
                <h2>{{ t.projects }}</h2>
                <div><CvEntries section="projects" :items="list('projects')" :lang="lang" compact /></div>
              </section>

              <section v-if="list('skills').length">
                <h2>{{ t.skills }}</h2>
                <div>
                  <p v-for="item in list('skills')" :key="item.id">
                    <strong>{{ item.category }}:</strong> {{ item.items.join(', ') }}
                  </p>
                </div>
              </section>

              <template v-for="key in after" :key="key">
                <section v-if="list(key).length">
                  <h2>{{ t[key] }}</h2>
                  <div><CvEntries :section="key" :items="list(key)" :lang="lang" compact /></div>
                </section>
              </template>

              <section v-if="list('languages').length">
                <h2>{{ t.languages }}</h2>
                <div>
                  <p>
                    <span v-for="(item, i) in list('languages')" :key="item.id">
                      {{ i ? ', ' : '' }}{{ item.name }}<template v-if="item.level"> ({{ item.level }})</template>
                    </span>
                  </p>
                </div>
              </section>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </CvPaper>
</template>
