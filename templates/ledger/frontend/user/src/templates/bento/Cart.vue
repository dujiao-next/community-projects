<template>
<div class="max-w-[1100px] mx-auto px-4 sm:px-6 py-6 space-y-4">
          <div class="flex items-center justify-between">
            <h1 class="text-lg font-extrabold text-[#0B0D12] dark:text-white">{{ $t('ledger.cart') }}</h1>
            <template v-if="cartItems.length"><button @click="clearCart()" type="button"  class="text-xs text-[#64748B] hover:text-rose-500">{{ $t('ledger.clearCart') }}</button></template>
          </div>

          <template v-if="cartItems.length === 0">
            <div class="bento-panel py-16 px-6 text-center space-y-3">
              <div class="text-3xl"><ShoppingCart :size="30" class="inline-block align-middle" aria-hidden="true" /></div>
              <h2 class="text-sm font-bold text-[#0B0D12] dark:text-white">{{ $t('ledger.cartEmpty') }}</h2>
              <p class="text-xs text-[#64748B]">{{ $t('ledger.cartEmptyHint') }}</p>
              <a @click="follow($event)" :href="href('/')" class="inline-block mt-2 px-6 py-2.5 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold">{{ $t('ledger.browse') }}</a>
            </div>
          </template><template v-else>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div class="lg:col-span-8 bento-panel overflow-hidden divide-y divide-[#F0F2F5] dark:divide-white/10">
                <template v-for="(item, idx) in cartItems" :key="idx">
                  <div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="min-w-0 flex-1">
                      <a @click="follow($event)" :href="href('/products/' + (item.slug))" class="text-sm font-bold text-[#0B0D12] dark:text-white hover:text-[#FF4F17] truncate block">{{ item.title }}</a>
                      <div class="mt-1 text-xs text-[#64748B]">{{ item.skuName }} · {{ formatMoney(item.price) }} {{ $t('ledger.perUnit') }}</div>
                    </div>
                    <div class="flex items-center justify-between sm:justify-end gap-4">
                      <div class="inline-flex items-center rounded-lg border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5">
                        <button @click="updateCartQty(idx, -1)" :aria-label="$t('bento.decreaseQuantity')" type="button"  class="px-2.5 py-1 text-xs font-bold"><Minus :size="12" class="inline-block align-middle" aria-hidden="true" /></button>
                        <span class="px-2.5 font-mono text-xs font-bold tabular-nums">{{ item.qty }}</span>
                        <button @click="updateCartQty(idx, 1)" :aria-label="$t('bento.increaseQuantity')" type="button"  class="px-2.5 py-1 text-xs font-bold"><Plus :size="12" class="inline-block align-middle" aria-hidden="true" /></button>
                      </div>
                      <span class="font-extrabold tabular-nums text-sm min-w-[68px] text-right">{{ formatMoney(item.price * item.qty) }}</span>
                      <button @click="removeCartIdx(idx)" :aria-label="$t('bento.prototype.removeItem')" type="button"  class="text-xs text-[#94A3B8] hover:text-rose-500"><X :size="14" class="inline-block align-middle" aria-hidden="true" /></button>
                    </div>
                  </div>
                </template>
              </div>

              <div class="lg:col-span-4 bento-panel p-5 space-y-4">
                <h2 class="text-sm font-extrabold text-[#0B0D12] dark:text-white">{{ $t('ledger.checkoutSummary') }}</h2>
                <div class="flex justify-between text-xs text-[#64748B]">
                  <span>{{ $t('ledger.itemQuantity') }}</span>
                  <span class="font-mono font-bold text-[#0B0D12] dark:text-white">{{ cartItems.reduce((s, i) => s + i.qty, 0) }} {{ $t('ledger.piece') }}</span>
                </div>
                <div class="border-t border-[#F0F2F5] dark:border-white/10 pt-3 flex items-baseline justify-between">
                  <span class="text-xs font-bold text-[#64748B]">{{ $t('ledger.totalPrice') }}</span>
                  <span class="text-2xl font-extrabold tabular-nums text-[#0B0D12] dark:text-white">{{ formatMoney(subtotal) }}</span>
                </div>
                <a @click="follow($event)" :href="href('/checkout')" class="block w-full text-center py-3 rounded-full bg-[#FF4F17] hover:bg-[#E8430F] text-white text-xs sm:text-sm font-semibold shadow-cta">
                  {{ $t('ledger.checkoutLink') }}
                </a>
              </div>
            </div>
          </template>
        </div>
</template>

<script setup lang="ts">
import { Minus, Plus, ShoppingCart, X } from 'lucide-vue-next'
import { computed } from 'vue'
import { useLedger } from './ledgerContext'
import { useCart } from '../../composables/useCart'
import { useCartStore } from '../../stores/cart'
const { href, follow, formatMoney, getLocalizedText } = useLedger()
const cart = useCart()
const store = useCartStore()
const subtotal = cart.totalAmount
const cartItems = computed(() => cart.cartItems.value.map(item => ({
  key: cart.cartItemKey(item), slug: item.slug, title: getLocalizedText(item.title),
  skuName: cart.itemSkuDisplay(item), qty: item.quantity, price: Number(item.priceAmount), fulfillment: item.fulfillmentType,
})))
function updateCartQty(index: number, delta: number) {
  const item = cart.cartItems.value[index]
  if (item) cart.updateQty(item, item.quantity + delta)
}
function removeCartIdx(index: number) {
  const item = cart.cartItems.value[index]
  if (item) cart.removeWithUndo(item)
}
function clearCart() { store.clear() }
</script>

<style>
</style>
