export default defineNuxtRouteMiddleware(() => {
  // cookie จากเวอร์ชันเก่าไม่มี id ให้เข้าระบบใหม่
  const { user } = useUserSession()
  if (!user.value?.id) return navigateTo('/login')
})
