<script setup lang="ts">
// สิทธิในข้อมูลของตัวเอง: ดาวน์โหลด และลบบัญชี
const props = defineProps<{ username: string, isOwner: boolean }>()

const { t } = useLang()
const notify = useNotify()
const { fetch: refreshSession } = useUserSession()

const open = ref(false)
const typed = ref('')
const deleting = ref(false)
const matches = computed(() => typed.value.trim().toLowerCase() === props.username)
watch(open, () => { typed.value = '' })

async function remove() {
  if (!matches.value) return
  deleting.value = true
  try {
    await $fetch('/api/me', { method: 'DELETE', body: { confirm: typed.value } })
    notify.success(t.value.accountDeleted)
    // ล้างสถานะ login ในหน้าเว็บก่อน หน้าแรกจะได้แสดงแบบยังไม่เข้าระบบ
    await refreshSession()
    await navigateTo('/')
  }
  catch (e) {
    notify.fail(e, t.value.deleteFailed)
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="space-y-6 border-t border-(--line) pt-6">
    <div class="space-y-3">
      <h3 class="font-semibold">{{ t.yourData }}</h3>
      <p class="text-sm text-(--muted)">{{ t.downloadHint }}</p>
      <div class="flex flex-wrap items-center gap-4">
        <UButton href="/api/admin/export" external color="neutral" variant="outline" icon="i-lucide-download">{{ t.downloadData }}</UButton>
        <NuxtLink to="/privacy" class="text-sm underline underline-offset-4">{{ t.privacy }}</NuxtLink>
      </div>
    </div>

    <div class="space-y-3">
      <h3 class="font-semibold">{{ t.deleteAccount }}</h3>
      <p v-if="isOwner" class="text-sm text-(--muted)">{{ t.ownerCannotDelete }}</p>
      <template v-else>
        <p class="text-sm text-(--muted)">{{ t.deleteAccountBody }}</p>
        <UButton color="error" variant="outline" icon="i-lucide-trash-2" @click="open = true">{{ t.deleteAccount }}</UButton>
      </template>
    </div>

    <UModal v-model:open="open" :title="t.deleteAccountTitle" :description="t.deleteAccountBody">
      <template #body>
        <form id="delete-account" @submit.prevent="remove">
          <UFormField :label="`${t.typeToConfirm} ${username}`">
            <UInput v-model="typed" autocomplete="off" autocapitalize="none" spellcheck="false" class="w-full" />
          </UFormField>
        </form>
      </template>
      <template #footer>
        <UButton type="submit" form="delete-account" color="error" :disabled="!matches" :loading="deleting">{{ t.deleteAccount }}</UButton>
        <UButton color="neutral" variant="outline" @click="open = false">{{ t.cancel }}</UButton>
      </template>
    </UModal>
  </div>
</template>
