<template>

            <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-6 shadow-bento space-y-6">
              <h2 class="text-base font-bold text-[#0B0D12] pb-3 border-b border-[#E6E8EC]">{{ $t('bento.prototype.accountProfile') }}</h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label class="block text-[#64748B] mb-1">{{ $t('bento.prototype.registeredEmail') }}</label>
                  <input type="text" :value="email" readonly class="w-full p-3 rounded-xl bg-[#F1F3F5] border border-transparent font-mono" />
                </div>
                <div>
                  <label class="block text-[#64748B] mb-1">{{ $t('bento.prototype.memberLevel') }}</label>
                  <input type="text" :value="memberLevel" readonly class="w-full p-3 rounded-xl bg-[#F1F3F5] border border-transparent font-bold text-[#FF4F17]" />
                </div>
                <div>
                  <label class="block text-[#64748B] mb-1">{{ $t('bento.prototype.registeredAt') }}</label>
                  <input type="text" value="—" readonly class="w-full p-3 rounded-xl bg-[#F1F3F5] border border-transparent font-mono" />
                </div>
                <div>
                  <label class="block text-[#64748B] mb-1">{{ $t('bento.prototype.defaultCurrency') }}</label>
                  <input type="text" :value="siteCurrency" readonly class="w-full p-3 rounded-xl bg-[#F1F3F5] border border-transparent" />
                </div>
              </div>
            </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserAuthStore } from '../../../stores/userAuth'
import { useUserProfileStore } from '../../../stores/userProfile'
import { useLocalized } from '../../../composables/useProduct'
const auth = useUserAuthStore()
const profileStore = useUserProfileStore()
const { getLocalizedText, siteCurrency } = useLocalized()
const email = computed(() => profileStore.profile?.email ?? auth.user?.email ?? '')
const memberLevel = computed(() => getLocalizedText(profileStore.currentLevel?.name) || '—')
</script>
