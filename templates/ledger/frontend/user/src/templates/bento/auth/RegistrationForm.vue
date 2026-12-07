<template>

        <div class="max-w-md mx-auto space-y-6 py-6">
          <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-8 shadow-bento space-y-5">
            <div>
              <h1 class="text-xl font-bold text-[#0B0D12]">{{ $t('bento.prototype.registrationTitle') }}</h1>
              <p class="text-xs text-[#64748B] mt-1">{{ $t('bento.prototype.registrationHint') }}</p>
            </div>

            <form @submit.prevent="handleRegisterSubmit()" class="space-y-4">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">{{ $t('bento.prototype.yourEmail') }}</label>
                <input id="reg-email" v-model="email" type="email" placeholder="name@domain.com" required class="w-full px-4 py-3 rounded-xl border border-[#E6E8EC] text-xs outline-none focus:border-[#FF4F17]" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">{{ $t('bento.prototype.setPassword') }}</label>
                <LedgerPasswordInput id="reg-pwd" v-model="password" :placeholder="$t('bento.prototype.passwordPlaceholder')" required class="w-full px-4 py-3 rounded-xl border border-[#E6E8EC] text-xs outline-none focus:border-[#FF4F17]" />
              </div>
              <button type="submit" class="w-full py-3 rounded-xl bg-[#FF4F17] hover:bg-[#E8430F] text-white text-xs font-bold transition-all shadow-cta">
                {{ $t('bento.prototype.createAccount') }}
              </button>
            </form>

            <div class="text-center text-xs text-[#64748B] pt-2">
              {{ $t('bento.prototype.existingAccount') }}
              <a href="#" @click.prevent="navTo('login')" class="text-[#0B0D12] font-bold hover:underline">{{ $t('auth.telegramCallback.backToLogin') }}</a>
            </div>
          </div>
        </div>
</template>

<script setup lang="ts">
import LedgerPasswordInput from '../components/LedgerPasswordInput.vue'
import { ref } from 'vue'
import { useBentoNavigation } from '../useBentoNavigation'
const navTo = useBentoNavigation()
const email = ref('')
const password = ref('')
const emit = defineEmits<{ submit: [credentials: { email: string; password: string }] }>()
function handleRegisterSubmit() { emit('submit', { email: email.value, password: password.value }) }
</script>
