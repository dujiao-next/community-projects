<template>
<div class="bento-panel p-5 sm:p-6 space-y-4">
            <h2 class="text-sm font-extrabold">{{ $t('personalCenter.tabs.profile') }}</h2>
            <form @submit.prevent="saveUserProfile()" class="space-y-3 text-xs max-w-[460px]">
              <div>
                <label class="block text-[#64748B] mb-1">{{ $t('ledger.nickname') }}</label>
                <input id="profNick" v-model="nickname" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
              </div>
              <div>
                <label class="block text-[#64748B] mb-1">{{ $t('ledger.boundEmail') }}</label>
                <input type="email" readonly :value="currentUser.email" class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC] opacity-70" />
              </div>
              <div>
                <label class="block text-[#64748B] mb-1">{{ $t('ledger.telegramContact') }}</label>
                <input id="profTg" type="text" :value="telegram" readonly class="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EC]" />
              </div>
              <div class="pt-2 flex items-center gap-3">
                <button type="submit" class="px-6 py-2.5 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-semibold">{{ $t('personalCenter.profile.save') }}</button>
                <button @click="logoutUser()" type="button"  class="px-5 py-2.5 rounded-full border border-rose-200 text-rose-500 font-semibold hover:bg-rose-50">{{ $t('bento.prototype.logout') }}</button>
              </div>
            </form>
          </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useLedgerAccount } from './useLedgerAccount'
const { currentUser, profile, auth, app, toast, translate, displayError } = useLedgerAccount()
const nickname = ref('')
const telegram = ref('')
watch(() => currentUser.value.nickname, value => { nickname.value=value }, {immediate:true})
void profile.loadTelegramBinding().then(() => { telegram.value = profile.telegramBinding?.username || '' })
async function saveUserProfile() {
  try {
    if (!(await profile.saveProfile({ nickname: nickname.value.trim(), locale: app.locale }))) {
      toast.error(profile.profileError)
      return
    }
    toast.success(translate('personalCenter.profile.saveSuccess'))
  } catch (error) { displayError(error) }
}
function logoutUser() { auth.logout('/') }
</script>

<style>
</style>
