<template>

            <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-6 shadow-bento space-y-6">
              <div class="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
                <h2 class="text-base font-bold text-[#0B0D12]">{{ $t('bento.prototype.walletTitle') }}</h2>
                <span class="text-xs text-emerald-600 font-bold">{{ $t('bento.prototype.walletReady') }}</span>
              </div>

              <div class="rounded-2xl bg-[#0B0D12] text-white p-6 shadow-obsidian space-y-2">
                <div class="text-xs text-slate-400">{{ $t('bento.prototype.currentBalance') }}</div>
                <div class="text-3xl font-black font-mono text-[#FF4F17] tabular-nums">
                  {{ balance == null ? '—' : formatBentoPrice(balance, siteCurrency, formatPrice) }}
                </div>
              </div>

              <div class="space-y-3 pt-2">
                <label class="block text-xs font-bold uppercase tracking-wider text-[#64748B]">{{ $t('bento.prototype.rechargeOptions') }}</label>
                <div class="grid grid-cols-3 gap-3">
                  <button @click="openRecharge(50)" class="p-3 border border-[#E6E8EC] hover:border-[#FF4F17] rounded-xl text-xs font-bold">{{ $t('bento.prototype.recharge50') }}</button>
                  <button @click="openRecharge(100)" class="p-3 border border-[#E6E8EC] hover:border-[#FF4F17] rounded-xl text-xs font-bold">{{ $t('bento.prototype.recharge100') }}</button>
                  <button @click="openRecharge(500)" class="p-3 border border-[#E6E8EC] hover:border-[#FF4F17] rounded-xl text-xs font-bold">{{ $t('bento.prototype.recharge500') }}</button>
                </div>
              </div>
            </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { walletAPI } from '../../../api'
import { useRouter } from 'vue-router'
import { formatBentoPrice } from '../formatBentoPrice'
import { useLocalized } from '../../../composables/useProduct'
import { useToast } from '../../../composables/useToast'
import { useI18n } from 'vue-i18n'
const router = useRouter()
const { t } = useI18n()
const { toast } = useToast()
const { formatPrice, siteCurrency } = useLocalized()
const balance = ref<string>()
onMounted(async () => {
  try {
    const { data } = await walletAPI.account()
    balance.value = data.data?.balance
  } catch { toast.error(t('bento.prototype.walletUnavailable')) }
})
function openRecharge(amount: number) {
  void router.push({ name: 'personal-center-wallet', query: { standard: '1', amount: String(amount) } })
}
</script>
