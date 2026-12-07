<template>
  <template v-if="order">
<div class="max-w-[680px] mx-auto px-4 sm:px-6 py-8 space-y-4">
          <div class="bento-panel p-6 sm:p-8 text-center space-y-5">
            <div class="flex items-center justify-between text-xs text-[#64748B] border-b border-[#F0F2F5] dark:border-white/10 pb-3">
              <span class="font-mono">{{ $t('ledger.orderNumber') }} {{ order.order_sn }}</span>
              <span>{{ $t('ledger.paymentChannel') }} {{ order.pay_channel }}</span>
            </div>

            <template v-if="order.status === 'pending'">
              <div class="space-y-3">
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-bold">
                  <Hourglass :size="12" class="inline-block align-middle" aria-hidden="true" /> {{ $t('ledger.paymentCountdown', { countdown: countdownText }) }}
                </div>
                <div class="text-3xl font-extrabold tabular-nums text-[#0B0D12] dark:text-white">{{ formatMoney(order.amount, order.currency) }}</div>
                <p class="text-xs text-[#64748B]">{{ order.product_title }} ({{ order.sku_name }}) × {{ order.qty }}</p>

                <!-- 扫码演示区 -->
                <div :style="qrStyle" class="mx-auto w-44 h-44 rounded-2xl border-2 border-dashed border-[#E6E8EC] dark:border-white/15 bg-[#F7F8FA] dark:bg-white/5 flex flex-col items-center justify-center gap-2">
                  <div v-show="!qrStyle" class="text-4xl"><Smartphone :size="36" class="inline-block align-middle" aria-hidden="true" /></div>
                  <div v-show="!qrStyle" class="font-mono text-[10px] text-[#64748B]">{{ order.pay_channel }} QR</div>
                </div>

                <div class="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button @click="openOrPay()" type="button"  class="px-6 py-2.5 rounded-full bg-[#FF4F17] hover:bg-[#E8430F] text-white text-xs font-semibold shadow-cta">
                    {{ showPayLink ? translate('payment.openPayLink') : $t('ledger.refreshOrPay') }}
                  </button>
                  <button @click="refreshPayment()" type="button"  class="px-4 py-2.5 rounded-full border border-[#E6E8EC] dark:border-white/15 text-xs font-semibold text-[#64748B]">
                    {{ $t('ledger.refreshPayment') }}
                  </button>
                </div>
              </div>
            </template><template v-else><template v-if="order.status === 'expired'">
              <div class="space-y-3 py-4">
                <div class="text-3xl"><Hourglass :size="30" class="inline-block align-middle" aria-hidden="true" /></div>
                <h2 class="text-base font-extrabold text-rose-500">{{ $t('ledger.orderExpired') }}</h2>
                <p class="text-xs text-[#64748B]">{{ $t('ledger.orderExpiredHelp') }}</p>
                <a @click="follow($event)" :href="href('/')" class="inline-block px-5 py-2 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold">{{ $t('notFoundPage.backHome') }}</a>
              </div>
            </template><template v-else>
              <!-- 支付成功 + 独立商品交付面板 -->
              <div class="space-y-4">
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <Check :size="12" class="inline-block align-middle" aria-hidden="true" /> {{ $t('ledger.paymentSuccess') }}
                </div>
                <h2 class="text-lg font-extrabold text-[#0B0D12] dark:text-white">{{ $t(order.carmi ? 'ledger.delivered' : 'ledger.paidPendingDelivery') }}</h2>

                <div v-show="Boolean(order.carmi)" class="p-4 rounded-2xl bg-[#111318] text-white text-left space-y-2">
                  <div class="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{{ $t('ledger.deliveryProof') }}</span>
                    <button @click="copyOrderCarmi()" type="button"  class="text-[#FF4F17] font-semibold hover:underline">{{ $t('bento.prototype.copyCodes') }}</button>
                  </div>
                  <div class="p-3 rounded-xl bg-white/[0.08] font-mono text-xs text-emerald-400 whitespace-pre-line break-all select-all">{{ order.carmi }}</div>
                </div>

                <div class="flex items-center justify-center gap-3 pt-2">
                  <a @click="follow($event)" :href="href((isGuest ? '/guest/orders/' : '/orders/') + encodeURIComponent(order.order_sn))" class="px-5 py-2 rounded-full border border-[#E6E8EC] dark:border-white/15 text-xs font-semibold">{{ $t('ledger.openOrder') }}</a>
                  <a @click="follow($event)" :href="href('/')" class="px-5 py-2 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold">{{ $t('ledger.continueShopping') }}</a>
                </div>
              </div>
            </template></template>
          </div>
        </div>
  </template>
</template>

<script setup lang="ts">
import { Check, Hourglass, Smartphone } from 'lucide-vue-next'
import { computed } from 'vue'
import { usePayment } from '../../composables/usePayment'
import { safePaymentQrImageStyle } from './ledgerOrders'
import { useLedger } from './ledgerContext'
const { route, href, follow, formatMoney, copyText, formatOrder, translate, toast } = useLedger()
const p = usePayment({ stayOnPaymentPage: true })
const { countdownText, qrImageUrl, showPayLink, order: row } = p
const isGuest = computed(() => route.query.guest === '1')
const order = computed(() => {
  if (!row.value) return
  const converted = formatOrder(row.value)
  return { ...converted, amount: String(p.paymentResult.value?.payable_amount ?? converted.amount),
    pay_channel: p.resultChannelName.value || p.cachedChannelName.value || converted.pay_channel,
    status: p.orderCanceled.value || p.orderExpired.value ? 'expired' : converted.status }
})
const qrStyle = computed(() => safePaymentQrImageStyle(qrImageUrl.value))
async function openOrPay() {
  if (showPayLink.value) return p.handleOpenPayLink()
  if (p.paymentResult.value) return p.handleRefresh()
  if (!p.selectedChannelId.value && p.channels.value.length === 1) p.selectedChannelId.value = p.channels.value[0].id
  if (p.canSubmitPayment.value) return p.handlePayment()
  toast.info(translate('payment.selectChannelError'))
}
function refreshPayment() { void p.handleRefresh() }
function copyOrderCarmi() { if (order.value?.carmi) void copyText(order.value.carmi) }
</script>

<style>
</style>
