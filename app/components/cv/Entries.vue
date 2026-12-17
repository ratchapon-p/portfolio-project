<script setup lang="ts">
import type { Item, Lang } from '~~/shared/sections'

// รายการในหมวดที่ทุกรูปแบบแสดงเหมือนกัน ต่างกันที่ CSS ของรูปแบบนั้น
defineProps<{
  section: 'experiences' | 'projects' | 'educations' | 'certificates' | 'awards'
  items: Item[]
  lang: Lang
  compact: boolean
}>()
</script>

<template>
  <template v-if="section === 'experiences'">
    <article v-for="item in items" :key="item.id">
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
  </template>

  <template v-else-if="section === 'projects'">
    <article v-for="item in items" :key="item.id">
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
  </template>

  <template v-else-if="section === 'educations'">
    <article v-for="item in items" :key="item.id">
      <div class="cv-row">
        <h3>{{ item.school }}</h3>
        <span>{{ formatPeriod(item.startDate, item.endDate, lang) }}</span>
      </div>
      <p>{{ [item.degree, item.gpa && `GPA ${item.gpa}`].filter(Boolean).join(', ') }}</p>
      <p v-if="item.description" class="cv-pre">{{ item.description }}</p>
    </article>
  </template>

  <template v-else-if="section === 'certificates'">
    <article v-for="item in items" :key="item.id">
      <div class="cv-row">
        <p><strong>{{ item.name }}</strong><template v-if="item.issuer">, {{ item.issuer }}</template></p>
        <span>{{ formatMonth(item.date, lang) }}</span>
      </div>
    </article>
  </template>

  <template v-else>
    <article v-for="item in items" :key="item.id">
      <div class="cv-row">
        <p><strong>{{ item.name }}</strong><template v-if="item.organizer">, {{ item.organizer }}</template></p>
        <span>{{ formatMonth(item.date, lang) }}</span>
      </div>
      <p v-if="item.description" class="cv-pre">{{ item.description }}</p>
    </article>
  </template>
</template>
