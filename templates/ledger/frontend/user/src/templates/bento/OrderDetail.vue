<template>
  <template v-if="o">
<div class="max-w-[780px] mx-auto px-4 sm:px-6 py-6 space-y-4">
          <div class="flex items-center justify-between">
            <button @click="goBack()" type="button"  class="px-3.5 py-1.5 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-xs font-semibold"><ArrowLeft :size="12" class="inline-block align-middle" aria-hidden="true" /> {{ $t('ledger.back') }}</button>
            <span class="font-mono text-xs text-[#64748B]">{{ o.order_sn }}</span>
          </div>

          <div class="bento-panel p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between border-b border-[#F0F2F5] dark:border-white/10 pb-3">
              <h1 class="text-base font-extrabold text-[#0B0D12] dark:text-white">{{ $t('orderDetail.title') }}</h1>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                {{ status }}
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div class="p-3 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><span class="text-[#64748B] block">{{ $t('ledger.productName') }}</span><strong class="mt-0.5 block">{{ o.product_title }}</strong></div>
              <div class="p-3 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><span class="text-[#64748B] block">{{ $t('ledger.variantAndQuantity') }}</span><strong class="mt-0.5 block">{{ o.sku_name }} × {{ o.qty }}</strong></div>
              <div class="p-3 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><span class="text-[#64748B] block">{{ $t('orderDetail.amountTotal') }}</span><strong class="mt-0.5 block font-mono text-[#FF4F17]">{{ formatMoney(o.amount, o.currency) }} ({{ o.pay_channel }})</strong></div>
              <div class="p-3 rounded-xl bg-[#F7F8FA] dark:bg-white/5"><span class="text-[#64748B] block">{{ $t('resellerConsole.orders.createdAt') }}</span><strong class="mt-0.5 block font-mono">{{ o.created_at }}</strong></div>
            </div>

            <template v-if="o.carmi">
              <div class="p-4 rounded-2xl bg-[#111318] text-white space-y-2">
                <div class="flex items-center justify-between text-xs text-slate-400">
                  <span>{{ $t('ledger.delivery') }}</span>
                  <button @click="copyOrderCarmi()" type="button"  class="text-[#FF4F17] font-semibold hover:underline">{{ $t('personalCenter.security.twofa.copy') }}</button>
                </div>
                <div class="p-3 rounded-xl bg-white/[0.08] font-mono text-xs text-emerald-400 whitespace-pre-line break-all select-all">{{ o.carmi }}</div>
              </div>
            </template>
          </div>
        </div>
  </template>
</template>

<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import { computed, watch } from 'vue'
import { useGuestOrderDetail } from '../../composables/useGuestOrderDetail'
import { useOrderDetail } from '../../composables/useOrderDetail'
import { useLedger, useLedgerState } from './ledgerContext'
const { route, router, goBack, formatMoney, formatOrder, copyText, translate, toast } = useLedger()
const props = defineProps<{ guest?: boolean }>()
const guest = Boolean(props.guest)
const detail = guest ? useGuestOrderDetail() : useOrderDetail()
const { lookup } = useLedgerState()
const o = computed(() => detail.order.value ? formatOrder(detail.order.value) : undefined)
const status = computed(() => detail.statusLabel(detail.order.value?.status ?? ''))
function copyOrderCarmi() {
  if (o.value?.carmi) void copyText(o.value.carmi)
}
watch([o, detail.loading], ([order, loading]) => {
  if (loading || order) return
  toast.error(translate(guest ? 'guestOrderDetail.authRequired' : 'ledger.requestFailed'))
  if (guest) lookup.value = { email: '', password: '', orderNo: String(route.params.order_no || '') }
  void router.replace({ name: guest ? 'guest-orders' : 'personal-center-orders' })
})
</script>

<style>
</style>
