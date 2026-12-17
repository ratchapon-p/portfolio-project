export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/ui', 'nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  // ฟอนต์ติดตั้งจาก @fontsource จึงไม่ต้องดึงจากอินเทอร์เน็ตตอน build
  ui: { fonts: false },
  colorMode: { preference: 'system', fallback: 'light' },
  runtimeConfig: {
    // cookie ของ session ส่งผ่าน HTTPS เท่านั้น
    // ตั้ง NUXT_SESSION_COOKIE_SECURE=false ได้ถ้าจำเป็นต้องทดสอบผ่าน HTTP
    session: { cookie: { secure: true } } as any,
  },
  devtools: { enabled: true },
})
