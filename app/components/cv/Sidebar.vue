<script setup lang="ts">
import type { CvProps } from '~/composables/useCvData'

const props = defineProps<CvProps>()
const { t, p, contacts, links, noName, list } = useCvData(props)
const main = ['experiences', 'projects', 'educations', 'awards'] as const
</script>

<template>
  <CvPaper>
    <!-- พื้นแถบข้างตอนพิมพ์ ให้ยาวเต็มทุกหน้า -->
    <div class="cv-side-fill" aria-hidden="true" />
    <table class="cv-sheet cv-sidebar" :class="{ 'cv-compact': compact }">
      <colgroup><col class="cv-side-col"><col></colgroup>
      <thead><tr><td class="cv-side"><div class="cv-margin" /></td><td><div class="cv-margin" /></td></tr></thead>
      <tfoot><tr><td class="cv-side"><div class="cv-margin" /></td><td><div class="cv-margin" /></td></tr></tfoot>
      <tbody>
        <tr>
          <td class="cv-side">
            <img v-if="showPhoto && p.photoUrl" :src="p.photoUrl" alt="" class="cv-photo">

            <div v-if="contacts.length || links.length" class="cv-contacts">
              <p v-for="c in contacts" :key="c">{{ c }}</p>
              <p v-for="link in links" :key="link"><a :href="link">{{ shortUrl(link) }}</a></p>
            </div>

            <section v-if="list('skills').length">
              <h2>{{ t.skills }}</h2>
              <p v-for="item in list('skills')" :key="item.id" class="cv-group">
                <strong>{{ item.category }}</strong><br>{{ item.items.join(', ') }}
              </p>
            </section>

            <section v-if="list('languages').length">
              <h2>{{ t.languages }}</h2>
              <p v-for="item in list('languages')" :key="item.id">
                {{ item.name }}<template v-if="item.level"> ({{ item.level }})</template>
              </p>
            </section>

            <section v-if="list('certificates').length">
              <h2>{{ t.certificates }}</h2>
              <CvEntries section="certificates" :items="list('certificates')" :lang="lang" :compact="compact" />
            </section>
          </td>

          <td class="cv-main">
            <h1>{{ p.name || noName }}</h1>
            <p v-if="p.headline" class="cv-headline">{{ p.headline }}</p>

            <section v-if="p.summary">
              <h2>{{ t.summary }}</h2>
              <p class="cv-pre">{{ p.summary }}</p>
            </section>

            <template v-for="key in main" :key="key">
              <section v-if="list(key).length">
                <h2>{{ t[key] }}</h2>
                <CvEntries :section="key" :items="list(key)" :lang="lang" :compact="compact" />
              </section>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </CvPaper>
</template>
