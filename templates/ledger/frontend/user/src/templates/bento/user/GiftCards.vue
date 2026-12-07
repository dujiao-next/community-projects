<template>
<div class="space-y-4">
            <div class="bento-panel p-5 space-y-3">
              <h2 class="text-sm font-extrabold">{{ $t('personalCenter.tabs.giftCard') }}</h2>
              <p class="text-xs text-[#64748B]">{{ $t('ledger.giftRedeemHint') }}<code class="font-mono text-[#FF4F17]">GIFT-2026-8888</code>）</p>
              <form @submit.prevent="redeemGiftCard()" class="flex flex-col sm:flex-row gap-2">
                <input id="gcCode" v-model="code" type="text" required :placeholder="$t('ledger.giftCode')" class="flex-1 px-3.5 py-2.5 text-xs font-mono rounded-xl border border-[#E6E8EC] uppercase" />
                <button type="submit" class="px-6 py-2.5 rounded-full bg-[#FF4F17] text-white text-xs font-semibold shadow-cta">{{ $t('personalCenter.giftCard.redeemButton') }}</button>
              </form>
            </div>
            <div class="bento-panel overflow-hidden">
              <div class="px-5 py-3.5 border-b border-[#F0F2F5] dark:border-white/10 text-xs font-bold">{{ $t('ledger.giftHistory') }}</div>
              <div class="divide-y divide-[#F0F2F5] dark:divide-white/10 text-xs">
                <template v-for="g in currentUser.giftCardHistory" :key="g.code">
                  <div class="px-5 py-3 flex items-center justify-between">
                    <span class="font-mono font-bold">{{ g.code }}</span>
                    <span class="text-[#64748B]">{{ g.time }}</span>
                    <span class="font-mono font-bold text-emerald-600">+{{ formatMoney(g.amount) }}</span>
                  </div>
                </template>
              </div>
            </div>
          </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { giftCardAPI } from '../../../api'
import type { GiftCardData } from '../../../api/types'
import { useLedger } from '../ledgerContext'
const { formatMoney, t, toast } = useLedger()
const code = ref('')
const sending = ref(false)
const redeemed = ref<GiftCardData[]>([])
const currentUser = computed(() => ({giftCardHistory: redeemed.value.map(item=>({
  code:item.code, time:item.redeemed_at ? new Date(item.redeemed_at).toLocaleString() : '—', amount:item.amount,
}))}))
async function redeemGiftCard() {
  if (!code.value.trim() || sending.value) return
  sending.value = true
  try {
    const {data}=await giftCardAPI.redeem({code:code.value.trim()})
    if (data.data?.gift_card) redeemed.value.unshift(data.data.gift_card)
    code.value=''
    toast.success(t('giftRedeemed'))
  } catch (error) { toast.error(error instanceof Error ? error.message : t('requestFailed')) }
  finally { sending.value=false }
}
</script>

<style>
</style>
