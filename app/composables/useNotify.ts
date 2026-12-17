export function useNotify() {
  const toast = useToast()
  const { t } = useLang()
  return {
    success: (title: string) => toast.add({ title, color: 'success' }),
    fail: (error: any, title = t.value.saveFailed) => toast.add({
      title,
      description: error?.data?.data?.message || error?.data?.statusMessage || error?.message,
      color: 'error',
    }),
  }
}
