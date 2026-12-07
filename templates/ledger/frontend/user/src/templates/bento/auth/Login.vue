<template>
  <StandardLogin v-if="useStandard" :login="login" />
  <template v-else>

        <div class="max-w-md mx-auto space-y-6 py-6">
          <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-8 shadow-bento space-y-5">
            <div>
              <h1 class="text-xl font-bold text-[#0B0D12]">{{ $t('bento.prototype.loginTitle') }}</h1>
              <p class="text-xs text-[#64748B] mt-1">{{ $t('bento.prototype.loginHint') }}</p>
            </div>

            <form @submit.prevent="handleLoginSubmit()" class="space-y-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">{{ $t('bento.prototype.registeredEmail') }}</label>
                <input id="login-email" v-model="email" type="email" required class="w-full px-4 py-3 rounded-xl border border-[#E6E8EC] text-xs outline-none focus:border-[#FF4F17]" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">{{ $t('bento.prototype.loginPassword') }}</label>
                <LedgerPasswordInput id="login-pwd" v-model="password" required class="w-full px-4 py-3 rounded-xl border border-[#E6E8EC] text-xs outline-none focus:border-[#FF4F17]" />
              </div>
              <button type="submit" class="w-full py-3 rounded-xl bg-[#0B0D12] hover:bg-[#FF4F17] text-white text-xs font-bold transition-all shadow-cta">
                {{ $t('bento.prototype.loginNow') }}
              </button>
            </form>

            <div class="text-center text-xs text-[#64748B] pt-2">
              {{ $t('bento.prototype.needAccount') }}
              <a href="#" @click.prevent="navToRegistration()" class="text-[#FF4F17] font-bold hover:underline">{{ $t('bento.prototype.freeRegistration') }}</a>
            </div>
          </div>
        </div>
  </template>
</template>

<script setup lang="ts">
import LedgerPasswordInput from '../components/LedgerPasswordInput.vue'
import { computed } from 'vue'
import { useLogin } from '../../../composables/useLogin'
import { useRouter } from 'vue-router'
import StandardLogin from '../../../views/auth/Login.vue'
import { toast } from '../../../composables/useToast'
const router = useRouter()
const login = useLogin()
const { email, password, handleLogin, step, loginCaptchaEnabled, showThirdPartyLogin,
  registerLink, registrationEnabled, error } = login
const useStandard = computed(() => loginCaptchaEnabled.value || showThirdPartyLogin.value || step.value !== 'password')
const navToRegistration = () => { if (registrationEnabled.value) void router.push(registerLink.value) }
async function handleLoginSubmit() {
  await handleLogin()
  if (error.value) toast.error(error.value)
}
</script>
