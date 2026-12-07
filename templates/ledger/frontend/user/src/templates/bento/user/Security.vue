<template>
<div class="space-y-4">
            <div class="bento-panel p-5 space-y-3">
              <h2 class="text-sm font-extrabold">{{ $t('personalCenter.security.passwordTitle') }}</h2>
              <form @submit.prevent="savePassword()" class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <LedgerPasswordInput v-model="oldPassword" required autocomplete="current-password" :placeholder="$t('personalCenter.security.currentPasswordLabel')" class="px-3 py-2 text-xs rounded-xl border border-[#E6E8EC]" />
                <LedgerPasswordInput v-model="newPassword" required autocomplete="new-password" :placeholder="$t('personalCenter.security.newPasswordLabel')" class="px-3 py-2 text-xs rounded-xl border border-[#E6E8EC]" />
                <button type="submit" class="px-4 py-2 rounded-xl bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold">{{ $t('ledger.updatePassword') }}</button>
              </form>
            </div>
            <div class="bento-panel p-5 flex items-center justify-between gap-4">
              <div>
                <h3 class="text-sm font-bold">{{ $t('ledger.totp') }}</h3>
                <p class="text-xs text-[#64748B] mt-0.5">{{ $t('ledger.totpHint') }}</p>
              </div>
              <button @click="toggleTwoFactor()" type="button"  :class="'px-4 py-2 rounded-full text-xs font-bold ' + (currentUser.twoFactorEnabled ? 'bg-emerald-500 text-white' : 'border border-[#E6E8EC] text-[#64748B]')">
                {{ currentUser.twoFactorEnabled ? $t('ledger.enabled') : $t('ledger.disabled') }}
              </button>
            </div>
          </div>
</template>

<script setup lang="ts">
import LedgerPasswordInput from '../components/LedgerPasswordInput.vue'
import { computed, onMounted, ref } from 'vue'
import { userProfileAPI } from '../../../api'
import { userTotpAPI } from '../../../api/auth'
import { useLedger } from '../ledgerContext'
const { toast, t } = useLedger()
const oldPassword = ref('')
const newPassword = ref('')
const enabled = ref(false)
const enrollment = ref('')
const currentUser = computed(() => ({ twoFactorEnabled: enabled.value }))
async function status() {
  try { const {data}=await userTotpAPI.status(); enabled.value=Boolean(data.data?.enabled) }
  catch (error) { toast.error(error instanceof Error ? error.message : t('requestFailed')) }
}
onMounted(status)
async function savePassword() {
  try {
    await userProfileAPI.changePassword({ old_password:oldPassword.value, new_password:newPassword.value })
    oldPassword.value=''; newPassword.value=''
    toast.success(t('passwordUpdated'))
  } catch (error) { toast.error(error instanceof Error ? error.message : t('requestFailed')) }
}
async function toggleTwoFactor() {
  try {
    if (!enabled.value && !enrollment.value) {
      const {data}=await userTotpAPI.setup()
      enrollment.value=String(data.data?.secret || '')
      if (!enrollment.value) return
    }
    const code=window.prompt(enrollment.value ? t('totpSetup') + '\n' + enrollment.value : t('totpCode'))?.trim()
    if (!code) return
    if (enabled.value) await userTotpAPI.disable({ code })
    else {
      const {data}=await userTotpAPI.enable({ code })
      if (Array.isArray(data.data?.recovery_codes)) window.alert(t('recoveryCodes')+'\n'+data.data.recovery_codes.join('\n'))
    }
    enrollment.value=''
    await status()
  } catch (error) { toast.error(error instanceof Error ? error.message : t('requestFailed')) }
}
</script>

<style>
</style>
