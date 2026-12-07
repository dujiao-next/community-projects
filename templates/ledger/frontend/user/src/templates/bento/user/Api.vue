<template>
  <div class="bento-panel p-5 sm:p-6 space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-sm font-extrabold">{{ $t('ledger.apiTitle') }}</h2>
      <span v-if="statusLabel" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">{{ statusLabel }}</span>
    </div>
    <p v-if="error" role="alert" class="text-xs text-rose-500">{{ error }}</p>
    <p v-if="loading" role="status" class="text-xs text-[#64748B]">{{ $t('common.loading') }}</p>
    <button v-else-if="!credential" type="button" class="px-3.5 py-2 rounded-xl border border-[#E6E8EC] text-xs" @click="load">{{ $t('resellerConsole.common.retry') }}</button>
    <div v-else-if="canApply" class="space-y-3 text-xs">
      <p class="text-[#64748B]">{{ $t(credential.status === 'rejected' ? 'personalCenter.apiPanel.rejectedTitle' : 'personalCenter.apiPanel.noCredential') }}</p>
      <p v-if="credential.reject_reason">{{ $t('personalCenter.apiPanel.rejectReason', { reason: credential.reject_reason }) }}</p>
      <button type="button" :disabled="busy" :aria-busy="busy" class="px-4 py-2 rounded-xl bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-semibold disabled:opacity-60" @click="apply">
        {{ busy ? $t('personalCenter.apiPanel.applying') : credential.status === 'rejected' ? $t('personalCenter.apiPanel.reapply') : t('requestApiCredential') }}
      </button>
    </div>
    <p v-else-if="credential.status === 'pending_review'" role="status" class="text-xs text-[#64748B]">{{ $t('personalCenter.apiPanel.pendingDesc') }}</p>
    <div v-else-if="credential.status === 'approved'" class="space-y-3 text-xs">
      <div>
        <label class="block text-[#64748B] mb-1">App ID</label>
        <div class="flex gap-2">
          <input type="text" readonly :value="credential.api_key || '—'" class="flex-1 px-3 py-2 font-mono rounded-xl border border-[#E6E8EC]" />
          <button type="button" :disabled="!credential.api_key" class="px-3.5 py-2 rounded-xl border border-[#E6E8EC]" @click="copyText(credential.api_key || '')">{{ $t('personalCenter.apiPanel.copy') }}</button>
        </div>
      </div>
      <div>
        <label for="ledger-api-secret" class="block text-[#64748B] mb-1">Secret Key</label>
        <div class="flex gap-2">
          <div class="relative min-w-0 flex-1">
            <input id="ledger-api-secret" type="text" readonly :value="showSecret ? secret : maskedSecret" aria-describedby="ledger-secret-feedback" class="w-full min-w-0 pl-3 pr-10 py-2 font-mono rounded-xl border border-[#E6E8EC]" />
            <button type="button" :aria-label="t(showSecret ? 'hideSecretKey' : 'showSecretKey')" :title="t(showSecret ? 'hideSecretKey' : 'showSecretKey')" :aria-pressed="showSecret" aria-controls="ledger-api-secret" :disabled="!secret" class="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-[#64748B] hover:text-[#FF4F17] disabled:opacity-50" @click="showSecret = !showSecret">
              <component :is="showSecret ? EyeOff : Eye" :size="16" aria-hidden="true" />
            </button>
          </div>
          <button type="button" :disabled="busy" class="shrink-0 px-3.5 py-2 rounded-xl border border-[#E6E8EC]" @click="copySecret">{{ $t('personalCenter.apiPanel.copy') }}</button>
        </div>
        <p id="ledger-secret-feedback" role="status" aria-live="polite" class="mt-1.5 text-[11px] text-[#64748B]">{{ $t(secretNotice || (secret ? 'personalCenter.apiPanel.newSecretWarning' : 'personalCenter.apiPanel.secretHint')) }}</p>
        <button v-if="!secret && credential.is_active" type="button" :disabled="busy" class="mt-2 px-3.5 py-2 rounded-xl border border-[#E6E8EC]" @click="generateSecret">{{ busy ? $t('personalCenter.apiPanel.regenerating') : t('generateApiSecret') }}</button>
      </div>
      <div>
        <label class="block text-[#64748B] mb-1">{{ $t('ledger.webhook') }}</label>
        <div class="flex gap-2">
          <input id="apiWebhook" type="url" readonly class="flex-1 px-3 py-2 font-mono rounded-xl border border-[#E6E8EC]" />
          <button type="button" class="px-4 py-2 rounded-xl bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-semibold" @click="toast.info(t('webhookUnavailable'))">{{ $t('ledger.save') }}</button>
        </div>
      </div>
    </div>
    <p v-else role="status" class="text-xs text-[#64748B]">{{ $t('personalCenter.apiPanel.statusDisabled') }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'
import { apiCredentialAPI } from '../../../api'
import { useLedger } from '../ledgerContext'

interface Credential {
  status: string
  api_key?: string
  api_secret_tail?: string
  is_active?: boolean
  reject_reason?: string
}

const { toast, t, translate, copyText } = useLedger()
const credential = ref<Credential>()
const loading = ref(true)
const busy = ref(false)
const error = ref('')
const secret = ref('')
const showSecret = ref(false)
const secretNotice = ref('')
const maskedSecret = computed(() => '••••••••' + (secret.value.slice(-4) || credential.value?.api_secret_tail || ''))
const canApply = computed(() => credential.value?.status === 'none' || credential.value?.status === 'rejected')
const statusLabel = computed(() => {
  if (!credential.value) return ''
  if (credential.value.status === 'pending_review') return translate('personalCenter.apiPanel.pendingTitle')
  if (credential.value.status === 'rejected') return translate('personalCenter.reseller.managementStatus.rejected')
  return t(credential.value.is_active ? 'apiAuthorized' : 'apiUnauthorized')
})
async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await apiCredentialAPI.getMy()
    credential.value = data.data ?? { status: 'none' }
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('requestFailed')
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function apply() {
  if (!canApply.value || busy.value) return
  busy.value = true
  error.value = ''
  try {
    const { data } = await apiCredentialAPI.apply()
    credential.value = data.data
    toast.success(translate('personalCenter.apiPanel.applySuccess'))
  } catch (err) {
    error.value = err instanceof Error ? err.message : translate('personalCenter.apiPanel.applyFailed')
  } finally {
    busy.value = false
  }
}
async function generateSecret() {
  if (busy.value || secret.value || !credential.value?.is_active) return
  if (!window.confirm(t('confirmApiRotation'))) return
  busy.value = true
  error.value = ''
  secretNotice.value = ''
  try {
    const { data } = await apiCredentialAPI.regenerate()
    if (!data.data?.api_secret) throw new Error(translate('personalCenter.apiPanel.regenerateFailed'))
    secret.value = data.data.api_secret
    showSecret.value = true
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('requestFailed')
  } finally {
    busy.value = false
  }
}
async function copySecret() {
  if (!secret.value) {
    secretNotice.value = credential.value?.is_active ? 'ledger.copySecretNeedsGeneration' : 'personalCenter.apiPanel.statusDisabled'
    return
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(secret.value)
    } else {
      // Supply the full value to the clipboard even when the input displays only the suffix.
      let written = false
      const onCopy = (event: ClipboardEvent) => {
        if (!event.clipboardData) return
        event.clipboardData.setData('text/plain', secret.value)
        event.preventDefault()
        written = true
      }
      document.addEventListener('copy', onCopy, { once: true })
      try {
        if (!document.execCommand('copy') || !written) throw new Error('Clipboard unavailable')
      } finally {
        document.removeEventListener('copy', onCopy)
      }
    }
    secretNotice.value = 'personalCenter.apiPanel.copied'
  } catch {
    secretNotice.value = 'personalCenter.apiPanel.copyFailed'
  }
}
</script>

<style>
</style>
