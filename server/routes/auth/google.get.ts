import type { H3Event } from 'h3'

// Google ส่งกลับมาที่ /auth/google นี้ state กัน login ปลอม (CSRF) ให้โดย nuxt-auth-utils
export default defineOAuthGoogleEventHandler({
  // ให้เลือกบัญชีทุกครั้ง ไม่อย่างนั้น Google อาจเข้าบัญชีเดิมให้เองและสลับบัญชีไม่ได้
  config: { authorizationParams: { prompt: 'select_account' } },
  async onSuccess(request, { user }) {
    // nuxt-auth-utils ประกาศชนิดของ event คนละแบบกับ h3 แต่เป็น object ตัวเดียวกัน
    const event = request as unknown as H3Event
    let result
    try {
      await connectDb()
      result = await userFromGoogle(user)
    }
    catch (error) {
      console.error('[auth] google sign-in failed:', (error as Error).message)
      return sendRedirect(event, '/login?error=server')
    }
    if ('error' in result) return sendRedirect(event, `/login?error=${result.error}`)
    if ('restore' in result) {
      await askRestore(event, result.restore)
      return sendRedirect(event, '/restore')
    }
    await signIn(event, result.user)
    return sendRedirect(event, '/admin')
  },
  onError(request, error) {
    console.error('[auth] google sign-in failed:', error.message)
    return sendRedirect(request as unknown as H3Event, '/login?error=google')
  },
})
