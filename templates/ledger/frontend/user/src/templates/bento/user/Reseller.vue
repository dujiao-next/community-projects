<template>
<div class="bento-panel p-5 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-sm font-extrabold">{{ $t('personalCenter.tabs.reseller') }}</h2>
              <button v-if="active" @click="router.push('/reseller/orders')" type="button" class="text-[11px] px-3 py-1 rounded-full border border-[#E6E8EC] dark:border-white/15 text-[#64748B]">{{ t('resellerOpen') }}</button>
            </div>
            <p v-if="error" role="alert" class="text-xs text-rose-500">{{ error }}</p>
            <p v-if="loading" role="status" class="text-xs text-[#64748B]">{{ $t('common.loading') }}</p>
            <button v-else-if="!snapshot && app.canAccessResellerConsole" type="button" class="text-xs px-3 py-1 rounded-full border border-[#E6E8EC]" @click="load">{{ $t('resellerConsole.common.retry') }}</button>
            <template v-else-if="active">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="p-4 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><div class="text-[11px] text-[#64748B]">{{ $t('ledger.resellerTier') }}</div><div class="text-base font-extrabold mt-1">{{ currentUser.level }}</div></div>
                <div class="p-4 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><div class="text-[11px] text-[#64748B]">{{ $t('ledger.resellerDiscount') }}</div><div class="text-base font-extrabold text-[#FF4F17] font-mono mt-1">—</div></div>
                <div class="p-4 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><div class="text-[11px] text-[#64748B]">{{ $t('ledger.resellerMonth') }}</div><div class="text-base font-extrabold font-mono mt-1">—</div></div>
              </div>
              <p class="text-xs text-[#64748B]">{{ $t('ledger.resellerEnabled') }}</p>
            </template><template v-else>
              <div class="py-8 text-center space-y-3">
                <div class="text-3xl"><LockKeyhole :size="30" class="inline-block align-middle" aria-hidden="true" /></div>
                <div class="text-sm font-bold" role="status">{{ statusText }}</div>
                <p v-if="snapshot?.profile?.reject_reason" class="text-xs text-[#64748B]">{{ $t('personalCenter.reseller.rejectReason', { reason: snapshot.profile.reject_reason }) }}</p>
                <template v-if="canApply">
                  <p class="text-xs text-[#64748B]">{{ $t(snapshot?.profile?.status === 'rejected' ? 'personalCenter.reseller.reapplyNotice' : 'personalCenter.reseller.applyNotice') }}</p>
                  <input v-model="reason" maxlength="500" :disabled="submitting" :aria-label="$t('personalCenter.reseller.applyReasonPlaceholder')" :placeholder="$t('personalCenter.reseller.applyReasonPlaceholder')" class="block mx-auto w-full max-w-sm px-3 py-2 text-xs rounded-xl border border-[#E6E8EC]" />
                  <button @click="applyReseller" :disabled="submitting" :aria-busy="submitting" type="button" class="px-5 py-2 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold disabled:opacity-60">
                    {{ submitting ? $t('personalCenter.reseller.applying') : snapshot?.profile?.status === 'rejected' ? $t('personalCenter.reseller.reapplyTitle') : t('applyReseller') }}
                  </button>
                </template>
                <p v-else class="text-xs text-[#64748B]">{{ unavailableHint }}</p>
              </div>
            </template>
          </div>
</template>

<script setup lang="ts">
import { LockKeyhole } from 'lucide-vue-next'
import { computed, onMounted, ref } from 'vue'
import { resellerAPI, type ResellerManagementSnapshotData } from '../../../api'
import { getResellerManagementState } from '../../../utils/resellerManagement'
import { useLedgerAccount } from './useLedgerAccount'
const { currentUser, app, router, toast, t, translate } = useLedgerAccount()
const snapshot = ref<ResellerManagementSnapshotData>()
const loading = ref(true)
const submitting = ref(false)
const reason = ref('')
const error = ref('')
const state = computed(() => getResellerManagementState(snapshot.value))
const active = computed(() => app.canAccessResellerConsole && state.value.canSubmitDomain)
const canApply = computed(() => app.canAccessResellerConsole && state.value.canApply)
const statusText = computed(() => snapshot.value
  ? translate('personalCenter.reseller.managementStatus.' + state.value.statusKey)
  : t('resellerDenied'))
const unavailableHint = computed(() => {
  if (snapshot.value?.profile?.status === 'pending_review') return translate('personalCenter.reseller.applySuccess')
  if (snapshot.value && (!snapshot.value.opened || snapshot.value.profile?.status === 'rejected')) return t('resellerApplicationsClosed')
  return translate('personalCenter.reseller.applyUnavailable')
})
async function load() {
  loading.value = true
  error.value = ''
  try {
    if (app.canAccessResellerConsole) {
      const { data } = await resellerAPI.managementProfile()
      snapshot.value = data.data
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('requestFailed')
  } finally {
    loading.value = false
  }
}
onMounted(load)
async function applyReseller() {
  if (!canApply.value || submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    const { data } = await resellerAPI.apply({ reason: reason.value.trim() })
    snapshot.value = { opened: true, can_apply: false, profile: data.data, domains: snapshot.value?.domains ?? [] }
    toast.success(t('resellerApplicationSubmitted'))
  } catch (err) {
    error.value = err instanceof Error ? err.message : translate('personalCenter.reseller.errors.applyFailed')
  } finally {
    submitting.value = false
  }
}
</script>

<style>
</style>
