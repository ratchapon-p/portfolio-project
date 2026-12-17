<script setup lang="ts">
import type { CvProps } from '~/composables/useCvData'

const props = defineProps<CvProps>()
const { t, p, contacts, links, noName, list } = useCvData(props)
const after = ['educations', 'certificates', 'awards'] as const
</script>

<template>
  <!-- thead/tfoot ถูกพิมพ์ซ้ำทุกหน้า จึงได้ขอบบน-ล่างครบโดยไม่มีหัวกระดาษของ browser -->
  <table class="cv-sheet cv-classic" :class="{ 'cv-compact': compact }">
    <thead><tr><td><div class="cv-margin" /></td></tr></thead>
    <tfoot><tr><td><div class="cv-margin" /></td></tr></tfoot>
    <tbody>
      <tr>
        <td class="cv-body">
          <header class="cv-head">
            <div>
              <h1>{{ p.name || noName }}</h1>
              <p v-if="p.headline" class="cv-headline">{{ p.headline }}</p>
              <p v-if="contacts.length" class="cv-contacts">
                <span v-for="c in contacts" :key="c">{{ c }}</span>
              </p>
              <p v-if="links.length" class="cv-contacts">
                <a v-for="link in links" :key="link" :href="link">{{ shortUrl(link) }}</a>
              </p>
            </div>
            <img v-if="showPhoto && p.photoUrl" :src="p.photoUrl" alt="" class="cv-photo">
          </header>

          <section v-if="p.summary">
            <h2>{{ t.summary }}</h2>
            <p class="cv-pre">{{ p.summary }}</p>
          </section>

          <section v-if="list('experiences').length">
            <h2>{{ t.experiences }}</h2>
            <CvEntries section="experiences" :items="list('experiences')" :lang="lang" :compact="compact" />
          </section>

          <section v-if="list('projects').length">
            <h2>{{ t.projects }}</h2>
            <CvEntries section="projects" :items="list('projects')" :lang="lang" :compact="compact" />
          </section>

          <section v-if="list('skills').length">
            <h2>{{ t.skills }}</h2>
            <p v-for="item in list('skills')" :key="item.id">
              <strong>{{ item.category }}:</strong> {{ item.items.join(', ') }}
            </p>
          </section>

          <template v-for="key in after" :key="key">
            <section v-if="list(key).length">
              <h2>{{ t[key] }}</h2>
              <CvEntries :section="key" :items="list(key)" :lang="lang" :compact="compact" />
            </section>
          </template>

          <section v-if="list('languages').length">
            <h2>{{ t.languages }}</h2>
            <p>
              <span v-for="(item, i) in list('languages')" :key="item.id">
                {{ i ? ', ' : '' }}{{ item.name }}<template v-if="item.level"> ({{ item.level }})</template>
              </span>
            </p>
          </section>
        </td>
      </tr>
    </tbody>
  </table>
</template>
