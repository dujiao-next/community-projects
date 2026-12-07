<template>
  <div class="max-w-[420px] mx-auto px-4 py-10">
    <div class="bento-panel p-6 sm:p-7 space-y-5">
      <div>
        <h1 class="text-xl font-extrabold text-[#0B0D12] dark:text-white">{{ $t('auth.forgot.title') }}</h1>
        <p class="text-xs text-[#64748B] mt-1">{{ $t(emailVerificationEnabled ? 'auth.forgot.subtitle' : 'auth.forgot.disabled') }}</p>
      </div>

      <form v-if="emailVerificationEnabled" class="space-y-3 text-xs" @submit.prevent="handleReset">
        <div>
          <label for="resetEmail" class="block font-semibold mb-1">{{ $t('auth.forgot.emailLabel') }}</label>
          <input id="resetEmail" ref="emailInput" v-model.trim="email" type="email" autocomplete="username" required class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
        </div>
        <div v-if="sendCodeCaptchaEnabled && countdown === 0">
          <p class="block font-semibold mb-1">{{ $t(captchaProvider === 'turnstile' ? 'ledger.turnstileLabel' : 'auth.common.captchaLabel') }}</p>
          <TurnstileCaptcha v-if="captchaProvider === 'turnstile'" ref="turnstileRef" v-model="turnstileToken" :site-key="turnstileSiteKey" />
          <ImageCaptcha v-else-if="captchaProvider === 'image'" ref="imageCaptchaRef" v-model="captchaPayload" @config-stale="handleCaptchaConfigStale" />
        </div>
        <div>
          <label for="resetCode" class="block font-semibold mb-1">{{ $t('ledger.emailCode') }}</label>
          <div class="flex items-center gap-2">
            <input id="resetCode" v-model.trim="code" type="text" autocomplete="one-time-code" required :placeholder="$t('auth.forgot.codePlaceholder')" class="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] font-mono" />
            <button type="button" :disabled="userAuthStore.loading || countdown > 0 || (sendCodeCaptchaEnabled && captchaProvider === 'turnstile' && !turnstileToken)" class="shrink-0 px-3 py-2.5 rounded-xl border border-[#E6E8EC] font-semibold disabled:opacity-50" @click="sendCode">
              {{ countdown ? $t('auth.common.countdown', { seconds: countdown }) : $t('auth.forgot.sendCode') }}
            </button>
          </div>
        </div>
        <div>
          <label for="resetPassword" class="block font-semibold mb-1">{{ $t('auth.forgot.newPasswordLabel') }}</label>
          <LedgerPasswordInput id="resetPassword" v-model="newPassword" autocomplete="new-password" required :placeholder="$t('auth.forgot.newPasswordPlaceholder')" class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
        </div>
        <p v-if="error" role="alert" class="text-xs text-red-600 dark:text-red-400">{{ error }}</p>
        <button type="submit" :disabled="userAuthStore.loading" class="w-full py-3 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50">
          {{ $t(userAuthStore.loading && !sending ? 'auth.forgot.submitting' : 'auth.forgot.submit') }}
        </button>
      </form>

      <div class="text-center text-xs">
        <RouterLink :to="{ name: 'user-login' }" class="text-[#FF4F17] font-semibold hover:underline">{{ $t('auth.forgot.backLogin') }}</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import LedgerPasswordInput from '../components/LedgerPasswordInput.vue'
import { ref } from 'vue'
import ImageCaptcha from '../../../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../../../components/captcha/TurnstileCaptcha.vue'
import { useForgot } from '../../../composables/useForgot'

const { userAuthStore, emailVerificationEnabled, email, code, newPassword, error, sending, countdown,
  captchaPayload, turnstileToken, imageCaptchaRef, turnstileRef, captchaProvider, sendCodeCaptchaEnabled,
  turnstileSiteKey, handleCaptchaConfigStale, handleSendCode, handleReset } = useForgot()
const emailInput = ref<HTMLInputElement | null>(null)
// The shared recovery flow uses these template refs to refresh a failed challenge.
void imageCaptchaRef
void turnstileRef

async function sendCode() {
  if (!emailInput.value?.reportValidity()) return
  await handleSendCode()
  if (countdown.value > 0) turnstileToken.value = ''
}
</script>

<style>
</style>
