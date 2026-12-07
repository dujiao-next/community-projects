<template>
<div class="max-w-[1000px] mx-auto px-4 sm:px-6 py-6 space-y-4">
          <a @click="follow($event)" :href="href('/cart')" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-xs font-semibold"><ArrowLeft :size="12" class="inline-block align-middle" aria-hidden="true" /> {{ $t('ledger.returnCart') }}</a>
          <h1 class="text-lg font-extrabold text-[#0B0D12] dark:text-white">{{ $t('ledger.confirmOrder') }}</h1>

          <form @submit.prevent="submitCheckoutOrder()" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div class="lg:col-span-7 bento-panel p-5 space-y-4">
              <template v-if="!c.userAuthStore.isAuthenticated">
                <h2 class="text-xs font-bold text-[#0B0D12] dark:text-white">{{ $t('ledger.checkoutContact') }}</h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="ckEmail" class="block text-[11px] font-semibold text-[#64748B] mb-1">{{ $t('ledger.checkoutEmail') }}</label>
                    <input id="ckEmail" v-model="guestEmail" type="email" required class="w-full px-3 py-2.5 text-xs rounded-xl border border-[#E6E8EC]" />
                  </div>
                  <div>
                    <label for="ckPwd" class="block text-[11px] font-semibold text-[#64748B] mb-1">{{ $t('ledger.checkoutPassword') }}</label>
                    <LedgerPasswordInput id="ckPwd" v-model="guestPassword" required class="w-full px-3 py-2.5 text-xs rounded-xl border border-[#E6E8EC]" />
                  </div>
                </div>
                <div v-if="guestCaptchaEnabled" class="space-y-2">
                  <p class="text-[11px] font-semibold text-[#64748B]">{{ $t('auth.common.captchaLabel') }}</p>
                  <ImageCaptcha v-if="captchaProvider === 'image'" ref="guestImageCaptchaRef" v-model="guestCaptchaPayload"
                    :disabled="submitting" @config-stale="handleGuestCaptchaConfigStale" />
                  <TurnstileCaptcha v-else-if="captchaProvider === 'turnstile'" ref="guestTurnstileRef"
                    v-model="guestTurnstileToken" :site-key="guestTurnstileSiteKey" />
                </div>
              </template>

              <div>
                <label class="block text-[11px] font-semibold text-[#64748B] mb-1">{{ $t('ledger.orderNote') }}</label>
                <input id="ckNote" v-model="note" type="text" :placeholder="$t('ledger.orderNotePlaceholder')" class="w-full px-3 py-2.5 text-xs rounded-xl border border-[#E6E8EC]" />
              </div>

              <!-- 优惠码与余额抵扣 -->
              <div class="pt-2 border-t border-[#F0F2F5] dark:border-white/10 space-y-3">
                <div class="flex items-center gap-2">
                  <input id="ckCoupon" v-model="checkoutCoupon" type="text" :placeholder="$t('ledger.couponPlaceholder')" class="flex-1 px-3 py-2 text-xs rounded-xl border border-[#E6E8EC] uppercase" />
                  <button @click="applyCheckoutCoupon()" type="button"  class="px-4 py-2 rounded-xl bg-[#0B0D12] dark:bg-white/15 text-white text-xs font-semibold">{{ $t('ledger.applyCoupon') }}</button>
                </div>
                <template v-if="c.showBalanceOption.value">
                  <label class="flex items-center justify-between p-3 rounded-xl bg-[#F7F8FA] dark:bg-white/5 border border-[#E6E8EC] dark:border-white/10 cursor-pointer text-xs">
                    <span>{{ $t('ledger.walletApply') }} {{ formatMoney(c.walletBalance.value) }})</span>
                    <input type="checkbox" v-model="checkoutUseBalance" class="accent-[#FF4F17]" />
                  </label>
                </template>
              </div>

              <h2 class="text-xs font-bold text-[#0B0D12] dark:text-white pt-1">{{ $t('ledger.checkoutChannel') }}</h2>
              <div class="grid grid-cols-3 gap-2">
                <template v-for="ch in channels" :key="ch.id">
                  <button @click="c.handleSelectChannel(ch)"
                    type="button"
                    
                    :class="'py-2.5 px-2 rounded-xl border text-xs font-semibold transition-all ' + (selectedChannelId === ch.id
                        ? 'border-[#0B0D12] bg-[#0B0D12] dark:border-[#FF4F17] dark:bg-[#FF4F17] text-white'
                        : 'border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5 text-[#0B0D12] dark:text-slate-200')"
                  >{{ ch.name || ch.channel_type }}</button>
                </template>
              </div>
            </div>

            <div class="lg:col-span-5 bento-panel p-5 space-y-3">
              <h2 class="text-sm font-extrabold text-[#0B0D12] dark:text-white">{{ $t('payment.itemsTitle') }}</h2>
              <div class="space-y-2 text-xs">
                <template v-for="i in cartItems" :key="i.key">
                  <div class="flex justify-between gap-2">
                    <span class="truncate text-[#64748B]">{{ i.title }} ({{ i.skuName }}) × {{ i.qty }}</span>
                    <span class="font-mono font-semibold shrink-0">{{ formatMoney(i.price * i.qty) }}</span>
                  </div>
                </template>
              </div>
              <div class="border-t border-[#F0F2F5] dark:border-white/10 pt-3 space-y-1.5 text-xs">
                <div class="flex justify-between text-[#64748B]"><span>{{ $t('ledger.subtotal') }}</span><span class="font-mono">{{ formatMoney(rawTotal) }}</span></div>
                <template v-if="checkoutCouponApplied"><div class="flex justify-between text-emerald-600"><span>{{ translate('checkout.previewCoupon') }}</span><span class="font-mono">-{{ formatMoney(previewCoupon, previewCurrency) }}</span></div></template>
                <template v-if="balanceDeduct > 0"><div class="flex justify-between text-emerald-600"><span>{{ $t('payment.walletDeductLabel') }}</span><span class="font-mono">-{{ formatMoney(balanceDeduct) }}</span></div></template>
                <div class="pt-2 flex items-baseline justify-between">
                  <span class="font-bold text-[#0B0D12] dark:text-white">{{ $t('orderDetail.amountTotal') }}</span>
                  <span class="text-2xl font-extrabold tabular-nums text-[#FF4F17]">{{ formatMoney(finalPay) }}</span>
                </div>
              </div>
              <button type="submit" :disabled="submitting" :aria-busy="submitting" class="disabled:cursor-wait disabled:opacity-60 w-full py-3 rounded-full bg-[#FF4F17] hover:bg-[#E8430F] text-white text-xs sm:text-sm font-semibold shadow-cta active:scale-95">
                {{ $t(submitting ? 'checkout.submitting' : 'checkout.submitButton') }}
              </button>
            </div>
          </form>
        </div>
</template>

<script setup lang="ts">
import LedgerPasswordInput from './components/LedgerPasswordInput.vue'
import { ArrowLeft } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useLedger } from './ledgerContext'
import ImageCaptcha from '../../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../../components/captcha/TurnstileCaptcha.vue'
import { useCheckout } from '../../composables/useCheckout'
import { amountToCents } from '../../utils/money'
const { href, follow, formatMoney: currencyMoney, toast, translate, router, getLocalizedText } = useLedger()
const c = useCheckout()
const { guestEmail, guestPassword, couponCode, useBalance: checkoutUseBalance, selectedChannelId, previewCurrency,
  previewOriginal: rawTotal, previewCoupon, submitting, manualFormProducts, manualFormData } = c
const { guestCaptchaEnabled, captchaProvider, guestCaptchaPayload, guestImageCaptchaRef, handleGuestCaptchaConfigStale,
  guestTurnstileToken, guestTurnstileSiteKey, guestTurnstileRef } = c
void guestImageCaptchaRef
void guestTurnstileRef
const checkoutCoupon = ref(couponCode.value)
const note = ref('')
const channels = c.paymentChannels
const checkoutCouponApplied = computed(() => (amountToCents(previewCoupon.value) ?? 0) > 0)
const formatMoney = (amount: unknown, currency = previewCurrency.value) => currencyMoney(amount, currency)
const balanceDeduct = computed(() => checkoutUseBalance.value && c.showBalanceOption.value
  ? Math.min(amountToCents(c.walletBalance.value) ?? 0, amountToCents(c.previewTotal.value) ?? 0) / 100 : 0)
const finalPay = computed(() => checkoutUseBalance.value && c.showBalanceOption.value ? c.expectedOnlinePayCents.value / 100 : c.previewTotal.value)
const cartItems = computed(() => c.cartItems.value.map(item => ({
  key: c.cartItemKey(item), title: getLocalizedText(item.title), skuName: c.itemSkuDisplay(item),
  price: (amountToCents(item.priceAmount) ?? 0) / 100, qty: item.quantity,
})))
function applyCheckoutCoupon() { couponCode.value = checkoutCoupon.value.trim() }
async function submitCheckoutOrder() {
  if (submitting.value) return
  for (const item of manualFormProducts.value) {
    const fields = item.fields
    if (fields.length === 1 && fields[0] && ['text', 'textarea'].includes(fields[0].type)) {
      const values = manualFormData.value[item.itemKey] ?? {}
      manualFormData.value[item.itemKey] = { ...values, [fields[0].key]: note.value }
    }
  }
  await c.handleSubmit()
  if (router.currentRoute.value.name === 'checkout' && c.checkoutAlert.value) toast.error(c.checkoutAlert.value.message)
}
watch(c.cartItems, items => { if (!items.length && !submitting.value) void router.replace({ name: 'cart' }) })
</script>

<style>
</style>
