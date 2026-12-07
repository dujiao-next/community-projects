<template>

            <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-6 shadow-bento space-y-6">
              <h2 class="text-base font-bold text-[#0B0D12] pb-3 border-b border-[#E6E8EC]">{{ $t('bento.prototype.securityTitle') }}</h2>
              <div class="space-y-4 text-xs">
                <div class="flex items-center justify-between p-3.5 rounded-xl border border-[#E6E8EC]">
                  <div>
                    <div class="font-bold text-[#0B0D12]">{{ $t('bento.prototype.loginPassword') }}</div>
                    <div class="text-[#64748B]">{{ $t('bento.prototype.passwordSecurityHint') }}</div>
                  </div>
                  <button @click="openSecurity()" class="px-3 py-1.5 rounded-lg border border-[#0B0D12] text-xs font-bold">{{ $t('bento.prototype.updatePassword') }}</button>
                </div>
                <div class="flex items-center justify-between p-3.5 rounded-xl border border-[#E6E8EC]">
                  <div>
                    <div class="font-bold text-[#0B0D12]">{{ $t('bento.prototype.twoFactor') }}</div>
                    <div class="text-emerald-600">{{ t('bento.prototype.securityStatusHint') }}</div>
                  </div>
                  <button @click="openSecurity()" class="px-3 py-1.5 rounded-lg border border-[#E6E8EC] text-xs font-bold">{{ $t('bento.prototype.manageKeys') }}</button>
                </div>
              </div>
            </div>
</template>

<script setup lang="ts">
import { useBentoNavigation } from '../useBentoNavigation'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const navTo = useBentoNavigation()
const openSecurity = () => navTo('user-center', { tab: 'security', standard: true })
</script>
