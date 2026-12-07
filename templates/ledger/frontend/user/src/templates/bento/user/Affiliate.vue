<template>
<div class="space-y-4">
            <div class="bento-panel p-5 space-y-3">
              <h2 class="text-sm font-extrabold">{{ $t('ledger.affiliateTitle') }}</h2>
              <div class="flex flex-col sm:flex-row gap-2">
                <input type="text" readonly :value="refLink" class="flex-1 px-3.5 py-2 text-xs font-mono rounded-xl border border-[#E6E8EC]" />
                <button @click="activateOrCopy()" type="button"  class="px-5 py-2 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold">{{ t(refLink ? 'copyAffiliateLink' : 'openAffiliate') }}</button>
              </div>
              <div class="grid grid-cols-2 gap-3 pt-2">
                <div class="p-3.5 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><div class="text-[11px] text-[#64748B]">{{ $t('ledger.affiliateClicks') }}</div><div class="text-lg font-extrabold font-mono mt-0.5">{{ currentUser.clicks }}</div></div>
                <div class="p-3.5 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><div class="text-[11px] text-[#64748B]">{{ $t('personalCenter.affiliate.availableCommission') }}</div><div class="text-lg font-extrabold font-mono text-emerald-600 mt-0.5">{{ formatMoney(currentUser.commissionBalance) }}</div></div>
              </div>
            </div>
            <div class="bento-panel overflow-hidden">
              <div class="px-5 py-3.5 border-b border-[#F0F2F5] dark:border-white/10 text-xs font-bold">{{ $t('ledger.commissionHistory') }}</div>
              <div class="divide-y divide-[#F0F2F5] dark:divide-white/10 text-xs">
                <template v-for="a in currentUser.affiliateLogs" :key="a.order">
                  <div class="px-5 py-3 flex items-center justify-between">
                    <div><div class="font-bold">{{ a.user }} · {{ a.order }}</div><div class="text-[11px] text-[#64748B]">{{ a.time }} {{ $t('ledger.commissionRate') }} {{ a.rate }}</div></div>
                    <span class="font-mono font-bold text-emerald-600">+{{ formatMoney(a.reward) }}</span>
                  </div>
                </template>
              </div>
            </div>
          </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { affiliateAPI, type AffiliateCommissionData } from '../../../api'
import { useLedgerAccount } from './useLedgerAccount'
const { affiliate, currentUser: account, formatMoney, copyText, displayError, loadAffiliate, t } = useLedgerAccount({ affiliate: true })
const rows = ref<AffiliateCommissionData[]>([])
const refLink = computed(() => affiliate.value?.promotion_path ? new URL(affiliate.value.promotion_path, window.location.origin).href : '')
const currentUser = computed(() => ({...account.value, clicks: affiliate.value?.click_count ?? 0,
  conversionCount: affiliate.value?.valid_order_count ?? 0,
  affiliateLogs: rows.value.map(row => ({ user: row.commission_type, order: row.id, time: new Date(row.created_at).toLocaleString(),
    rate: '—', reward: row.commission_amount })),
}))
async function activateOrCopy() {
  if (refLink.value) return copyText(refLink.value)
  try { await affiliateAPI.open(); await loadAffiliate() }
  catch (error) { displayError(error) }
}
onMounted(async () => {
  try {
    const {data}=await affiliateAPI.commissions({page:1,page_size:100})
    rows.value=data.data || []
  } catch (error) { displayError(error) }
})
</script>

<style>
</style>
