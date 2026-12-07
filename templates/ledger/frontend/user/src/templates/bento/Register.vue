<template>
  <div class="max-w-[420px] mx-auto px-4 py-10">
    <div class="bento-panel p-6 sm:p-7 space-y-5">
      <div>
        <h1 class="text-xl font-extrabold text-[#0B0D12] dark:text-white">{{ storefrontName ? $t('ledger.registerTitle', { siteName: storefrontName }) : $t('auth.register.title') }}</h1>
        <p v-if="!registrationEnabled" class="text-xs text-[#64748B] mt-1">{{ $t('auth.register.registrationDisabled') }}</p>
      </div>

      <form v-if="registrationEnabled" class="space-y-3 text-xs" @submit.prevent="register">
        <div>
          <label for="authEmail" class="block font-semibold mb-1">{{ $t('ledger.emailAddress') }}</label>
          <div v-if="emailDomainSelectionRequired" class="flex gap-2">
            <input id="authEmail" v-model="emailLocalPart" type="text" autocomplete="username" required class="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
            <select v-model="selectedEmailDomain" :aria-label="$t('auth.register.emailDomainSelectHint')" class="max-w-[55%] px-2 py-2.5 rounded-xl border border-[#E6E8EC]">
              <option v-for="domain in allowedEmailDomains" :key="domain" :value="domain">@{{ domain }}</option>
            </select>
          </div>
          <input v-else id="authEmail" v-model="email" type="email" required autocomplete="username" class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
        </div>
        <div>
          <label for="authPwd" class="block font-semibold mb-1">{{ $t('auth.login.passwordLabel') }}</label>
          <LedgerPasswordInput id="authPwd" v-model="password" required autocomplete="new-password" class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
        </div>
        <div v-if="inviteOnlyEnabled">
          <label for="authInvite" class="block font-semibold mb-1">{{ $t('auth.invite.codeLabel') }}</label>
          <input id="authInvite" v-model="inviteCode" type="text" required :placeholder="$t('auth.invite.codePlaceholder')" class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
        </div>
        <template v-if="emailVerificationEnabled">
          <div v-if="sendCodeCaptchaEnabled && countdown === 0">
            <p class="block font-semibold mb-1">{{ $t(captchaProvider === 'turnstile' ? 'ledger.turnstileLabel' : 'auth.common.captchaLabel') }}</p>
            <TurnstileCaptcha v-if="captchaProvider === 'turnstile'" ref="turnstileRef" v-model="turnstileToken" :site-key="turnstileSiteKey" />
            <ImageCaptcha v-else-if="captchaProvider === 'image'" ref="imageCaptchaRef" v-model="captchaPayload" @config-stale="handleCaptchaConfigStale" />
          </div>
          <div>
            <label for="authEmailCode" class="block font-semibold mb-1">{{ $t('ledger.emailCode') }}</label>
            <div class="flex items-center gap-2">
              <input id="authEmailCode" v-model="code" type="text" autocomplete="one-time-code" required :placeholder="$t('auth.register.codePlaceholder')" class="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] font-mono" />
              <button type="button" :disabled="pendingSend || countdown > 0 || (sendCodeCaptchaEnabled && captchaProvider === 'turnstile' && !turnstileToken)" class="shrink-0 px-3 py-2.5 rounded-xl border border-[#E6E8EC] font-semibold disabled:opacity-50" @click="sendCode">
                {{ countdown ? $t('auth.common.countdown', { seconds: countdown }) : $t('auth.register.sendCode') }}
              </button>
            </div>
          </div>
        </template>
        <label class="flex items-center gap-2 text-[#64748B]">
          <input v-model="agreed" type="checkbox" required class="accent-[#FF4F17]" />
          <span>{{ $t('ledger.agreeTerms') }}</span>
        </label>
        <p v-if="error || formValidation.getError('email') || formValidation.getError('password')" role="alert" class="text-xs text-red-600 dark:text-red-400">
          {{ error || formValidation.getError('email') || formValidation.getError('password') }}
        </p>
        <button type="submit" :disabled="pendingRegister || pendingSend" class="w-full py-3 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50">{{ $t('ledger.registerAction') }}</button>
      </form>

      <div class="text-center text-xs text-[#64748B]">
        {{ $t('bento.prototype.existingAccount') }}<RouterLink :to="loginLink" class="text-[#FF4F17] font-semibold">{{ $t('auth.telegramCallback.backToLogin') }}</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import LedgerPasswordInput from './components/LedgerPasswordInput.vue'
import { ref } from 'vue'
import ImageCaptcha from '../../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../../components/captcha/TurnstileCaptcha.vue'
import { useRegister } from '../../composables/useRegister'
import { useLedger } from './ledgerContext'

const { storefrontName } = useLedger()
const { email, emailLocalPart, selectedEmailDomain, emailDomainSelectionRequired, allowedEmailDomains,
  password, inviteCode, inviteOnlyEnabled, agreed, code, countdown, registrationEnabled,
  emailVerificationEnabled, sendCodeCaptchaEnabled, captchaProvider, captchaPayload, turnstileToken,
  turnstileSiteKey, turnstileRef, imageCaptchaRef, handleCaptchaConfigStale, formValidation, error,
  loginLink, handleSendCode, handleRegister } = useRegister()
// Vue assigns these template refs so the auth composable can reset failed challenges.
void imageCaptchaRef
void turnstileRef
const pendingSend = ref(false)
const pendingRegister = ref(false)

async function sendCode() {
  if (pendingSend.value || countdown.value > 0) return
  pendingSend.value = true
  try {
    await handleSendCode()
    if (countdown.value > 0) turnstileToken.value = ''
  } finally {
    pendingSend.value = false
  }
}

async function register() {
  if (pendingRegister.value || pendingSend.value) return
  pendingRegister.value = true
  try {
    await handleRegister()
  } finally {
    pendingRegister.value = false
  }
}
</script>

<style>
</style>
