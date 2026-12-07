<template>
  <div class="max-w-[420px] mx-auto px-4 py-10">
    <div class="bento-panel p-6 sm:p-7 space-y-5">
      <div>
        <h1 class="text-xl font-extrabold text-[#0B0D12] dark:text-white">{{ $t('ledger.loginTitle') }}</h1>
      </div>

      <form class="space-y-3 text-xs" @submit.prevent="submit">
        <template v-if="step === 'password'">
          <div>
            <label for="authEmail" class="block font-semibold mb-1">{{ $t('ledger.emailAddress') }}</label>
            <input id="authEmail" v-model="email" type="email" autocomplete="username" required class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
          </div>
          <div>
            <label for="authPwd" class="block font-semibold mb-1">{{ $t('auth.login.passwordLabel') }}</label>
            <LedgerPasswordInput id="authPwd" v-model="password" autocomplete="current-password" required class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
          </div>
          <div v-if="loginCaptchaEnabled">
            <p class="block font-semibold mb-1">{{ $t(captchaProvider === 'turnstile' ? 'ledger.turnstileLabel' : 'auth.common.captchaLabel') }}</p>
            <TurnstileCaptcha v-if="captchaProvider === 'turnstile'" ref="turnstileRef" v-model="turnstileToken" :site-key="turnstileSiteKey" />
            <ImageCaptcha v-else-if="captchaProvider === 'image'" ref="imageCaptchaRef" v-model="captchaPayload" @config-stale="handleCaptchaConfigStale" />
          </div>
        </template>
        <div v-else>
          <label for="authTotp" class="block font-semibold mb-1">{{ $t('auth.login.totp.codeLabel') }}</label>
          <input id="authTotp" v-model="totpCode" type="text" autocomplete="one-time-code" inputmode="numeric" required class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] font-mono" />
        </div>
        <p v-if="error || formValidation.getError('email') || formValidation.getError('password')" role="alert" class="text-xs text-red-600 dark:text-red-400">
          {{ error || formValidation.getError('email') || formValidation.getError('password') }}
        </p>
        <button type="submit" :disabled="pending || (step === 'password' && loginCaptchaEnabled && captchaProvider === 'turnstile' && !turnstileToken)" class="w-full py-3 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50">
          {{ $t(step === 'totp' ? 'auth.login.totp.submit' : 'ledger.loginAction') }}
        </button>
      </form>

      <div v-if="(step === 'password' && emailVerificationEnabled) || registrationEnabled" class="flex items-center justify-between gap-3 text-xs">
        <RouterLink v-if="step === 'password' && emailVerificationEnabled" :to="{ name: 'user-forgot' }" class="inline-flex min-h-6 items-center text-[#64748B] dark:text-slate-400 hover:underline">{{ $t('auth.login.forgot') }}</RouterLink>
        <RouterLink v-if="registrationEnabled" :to="registerLink" class="ml-auto inline-flex min-h-6 items-center text-[#FF4F17] font-semibold hover:underline">{{ $t('ledger.registerAction') }}</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import LedgerPasswordInput from './components/LedgerPasswordInput.vue'
import { ref } from 'vue'
import ImageCaptcha from '../../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../../components/captcha/TurnstileCaptcha.vue'
import { useLogin } from '../../composables/useLogin'

const { email, password, step, totpCode, loginCaptchaEnabled, captchaProvider, captchaPayload,
  turnstileToken, turnstileSiteKey, imageCaptchaRef, turnstileRef, handleCaptchaConfigStale,
  handleLogin, handleVerify2FA, formValidation, error, registrationEnabled, emailVerificationEnabled, registerLink } = useLogin()
// Vue assigns these template refs so the auth composable can reset failed challenges.
void imageCaptchaRef
void turnstileRef
const pending = ref(false)

async function submit() {
  if (pending.value) return
  pending.value = true
  try {
    if (step.value === 'totp') await handleVerify2FA()
    else await handleLogin()
  } finally {
    pending.value = false
  }
}
</script>

<style>
</style>
