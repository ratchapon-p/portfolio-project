<script setup lang="ts">
import { localize, PROFILE_FIELDS, SECTIONS, type Lang, type Resume, type SectionKey } from '~~/shared/sections'

const props = defineProps<{
  resume: Resume
  lang: Lang
  showPhoto: boolean
  compact: boolean
  hidden: SectionKey[]
}>()

const t = computed(() => TITLES[props.lang])
const p = computed(() => localize(props.resume.profile, PROFILE_FIELDS, props.lang))
const contacts = computed(() => [p.value.email, p.value.phone, p.value.location].filter(Boolean))
const links = computed(() => [p.value.website, p.value.github, p.value.linkedin].filter((v): v is string => !!v))
const list = (key: SectionKey) => props.hidden.includes(key)
  ? []
  : props.resume.sections[key].map(item => localize(item, SECTIONS[key].fields, props.lang))
</script>

<template>
  <!-- thead/tfoot ถูกพิมพ์ซ้ำทุกหน้า จึงได้ขอบบน-ล่างครบโดยไม่มีหัวกระดาษของ browser -->
  <table class="cv-sheet" :class="{ 'cv-compact': compact }">
    <thead><tr><td><div class="cv-margin" /></td></tr></thead>
    <tfoot><tr><td><div class="cv-margin" /></td></tr></tfoot>
    <tbody>
      <tr>
        <td class="cv-body">
          <header class="cv-head">
            <div>
              <h1>{{ p.name || MESSAGES[lang].noName }}</h1>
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
            <article v-for="item in list('experiences')" :key="item.id">
              <div class="cv-row">
                <h3>{{ item.role }}</h3>
                <span>{{ formatPeriod(item.startDate, item.endDate, lang) }}</span>
              </div>
              <p>{{ [item.company, item.location].filter(Boolean).join(', ') }}</p>
              <ul v-if="item.description">
                <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
              </ul>
              <p v-if="!compact && item.tags.length" class="cv-muted">{{ item.tags.join(', ') }}</p>
            </article>
          </section>

          <section v-if="list('projects').length">
            <h2>{{ t.projects }}</h2>
            <article v-for="item in list('projects')" :key="item.id">
              <div class="cv-row">
                <h3>{{ item.name }}</h3>
                <a v-if="item.url || item.repoUrl" :href="item.url || item.repoUrl">{{ shortUrl(item.url || item.repoUrl) }}</a>
              </div>
              <p v-if="item.summary">{{ item.summary }}</p>
              <ul v-if="item.description">
                <li v-for="line in toLines(item.description)" :key="line">{{ line }}</li>
              </ul>
              <p v-if="!compact && item.tags.length" class="cv-muted">{{ item.tags.join(', ') }}</p>
            </article>
          </section>

          <section v-if="list('skills').length">
            <h2>{{ t.skills }}</h2>
            <p v-for="item in list('skills')" :key="item.id">
              <strong>{{ item.category }}:</strong> {{ item.items.join(', ') }}
            </p>
          </section>

          <section v-if="list('educations').length">
            <h2>{{ t.educations }}</h2>
            <article v-for="item in list('educations')" :key="item.id">
              <div class="cv-row">
                <h3>{{ item.school }}</h3>
                <span>{{ formatPeriod(item.startDate, item.endDate, lang) }}</span>
              </div>
              <p>{{ [item.degree, item.gpa && `GPA ${item.gpa}`].filter(Boolean).join(', ') }}</p>
              <p v-if="item.description" class="cv-pre">{{ item.description }}</p>
            </article>
          </section>

          <section v-if="list('certificates').length">
            <h2>{{ t.certificates }}</h2>
            <article v-for="item in list('certificates')" :key="item.id">
              <div class="cv-row">
                <p><strong>{{ item.name }}</strong><template v-if="item.issuer">, {{ item.issuer }}</template></p>
                <span>{{ formatMonth(item.date, lang) }}</span>
              </div>
            </article>
          </section>

          <section v-if="list('awards').length">
            <h2>{{ t.awards }}</h2>
            <article v-for="item in list('awards')" :key="item.id">
              <div class="cv-row">
                <p><strong>{{ item.name }}</strong><template v-if="item.organizer">, {{ item.organizer }}</template></p>
                <span>{{ formatMonth(item.date, lang) }}</span>
              </div>
              <p v-if="item.description" class="cv-pre">{{ item.description }}</p>
            </article>
          </section>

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

<style>
.cv-sheet {
  /* กระดาษเป็นสีขาวเสมอ แม้เว็บอยู่ใน dark mode */
  --muted: #56645f;
  color: #15211f;
  color-scheme: light;
  width: 100%;
  max-width: 210mm;
  min-height: 297mm;
  margin: 0 auto;
  border-collapse: collapse;
  background: #fff;
  font-size: 10.5pt;
  line-height: 1.5;
  box-shadow: 0 2px 24px rgb(21 33 31 / 0.14);
}
.cv-margin { height: 14mm; }
.cv-sheet thead td, .cv-sheet tfoot td { height: 14mm; padding: 0; }
.cv-body { padding: 0 clamp(6mm, 5vw, 16mm); vertical-align: top; overflow-wrap: anywhere; }
.cv-head { display: flex; justify-content: space-between; gap: 8mm; }
.cv-sheet h1 { font-size: 24pt; font-weight: 700; line-height: 1.2; color: var(--color-pen-800); }
.cv-headline { font-size: 12.5pt; }
.cv-contacts { display: flex; flex-wrap: wrap; column-gap: 5mm; color: var(--muted); font-size: 9.5pt; }
.cv-photo { width: 28mm; height: 28mm; border-radius: 50%; object-fit: cover; flex: none; }
.cv-sheet section { margin-top: 6mm; }
.cv-sheet h2 {
  margin-bottom: 2.5mm;
  border-bottom: 1.5px solid var(--color-pen-700);
  font-size: 12pt;
  font-weight: 700;
  color: var(--color-pen-700);
  break-after: avoid;
}
.cv-sheet h3 { font-weight: 600; }
.cv-sheet article { break-inside: avoid; }
.cv-sheet article + article { margin-top: 3.5mm; }
.cv-sheet ul { list-style: disc; padding-left: 5mm; }
.cv-row { display: flex; justify-content: space-between; align-items: baseline; gap: 5mm; }
.cv-row > span, .cv-row > a { flex: none; color: var(--muted); font-size: 9.5pt; }
.cv-muted { color: var(--muted); font-size: 9.5pt; }
.cv-pre { white-space: pre-line; }

/* แบบกระชับ: ตัวเล็กลง ระยะห่างน้อยลง และไม่แสดงแท็กเทคโนโลยี */
.cv-compact { font-size: 9.5pt; line-height: 1.38; }
.cv-compact .cv-margin, .cv-compact thead td, .cv-compact tfoot td { height: 10mm; }
.cv-compact h1 { font-size: 20pt; }
.cv-compact .cv-headline { font-size: 11pt; }
.cv-compact section { margin-top: 3.5mm; }
.cv-compact h2 { margin-bottom: 1.5mm; font-size: 11pt; }
.cv-compact article + article { margin-top: 2mm; }

@page { size: A4; margin: 0; }

@media print {
  html, html.dark, html.dark body, body { background: #fff; color-scheme: light; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .no-print { display: none !important; }
  .cv-desk { padding: 0 !important; background: #fff !important; min-height: 0 !important; }
  .cv-sheet { max-width: none; min-height: 0; box-shadow: none; }
  .cv-body { padding: 0 16mm; }
}
</style>
