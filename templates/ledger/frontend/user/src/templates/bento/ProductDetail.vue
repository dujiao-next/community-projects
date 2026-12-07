<template>
  <template v-if="row">
<div class="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-5 sm:py-6 flex flex-col lg:flex-row items-start gap-5">
          <BentoCategories />

          <main class="min-w-0 flex-1 w-full space-y-4">
            <div class="flex items-center justify-between">
              <a @click="returnToCatalog" :href="catalogLink.href" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-xs font-semibold text-[#0B0D12] dark:text-white hover:border-[#0B0D12]/30">
                <ArrowLeft :size="12" class="inline-block align-middle" aria-hidden="true" /> {{ $t('ledger.catalogBack') }}
              </a>
              <span class="font-mono text-xs text-[#64748B]">{{ $t('ledger.stockLabel') }} {{ sku.stock }}</span>
            </div>

            <div class="bento-panel p-5 sm:p-6 space-y-5">
              <div class="flex items-start gap-3.5 border-b border-[#F0F2F5] dark:border-white/10 pb-4">
                <div class="w-12 h-12 rounded-2xl border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5 flex items-center justify-center text-xl shrink-0">
                  <LedgerCategoryIcon :product-images="row.images" :size="24" product />
                </div>
                <div class="min-w-0 flex-1">
                  <h1 class="text-base sm:text-xl font-extrabold text-[#0B0D12] dark:text-white">{{ product.title }}</h1>
                  <div class="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span :class="'px-2 py-0.5 rounded-full font-medium ' + (product.fulfillment === 'auto' ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400')">
                      <component :size="12" class="inline-block align-middle" :is="product.fulfillment === 'auto' ? Zap : UserRound" aria-hidden="true" /> {{ product.fulfillment === 'auto' ? $t('ledger.instantStock') : $t('ledger.manualStock') }}
                    </span>
                    <span class="px-2 py-0.5 rounded-full bg-[#F7F8FA] dark:bg-white/10 text-[#64748B]">{{ $t('ledger.warrantyBadge') }}</span>
                  </div>
                </div>
              </div>

              <!-- 规格选择 -->
              <div class="space-y-2">
                <div class="text-xs font-bold text-[#0B0D12] dark:text-white">{{ $t('bento.variantLabel') }}</div>
                <LedgerSkuSelect v-if="product.skus.length > 4" :key="product.id"
                  :options="product.skus" :model-value="selectedSkuId" @select="selectSku" />
                <div v-else class="flex flex-wrap gap-2">
                  <template v-for="s in product.skus" :key="s.id">
                    <button @click="selectSku(s.id)"
                      type="button"
                      
                      :class="'px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 ' + (s.id === selectedSkuId
                          ? 'bg-[#0B0D12] dark:bg-[#FF4F17] text-white border-[#0B0D12] dark:border-[#FF4F17]'
                          : 'bg-[#F7F8FA] dark:bg-white/5 text-[#0B0D12] dark:text-slate-200 border-[#E6E8EC] dark:border-white/10')"
                    >
                      <span>{{ s.name }}</span>
                      <span class="font-mono opacity-80">{{ formatMoney(s.price) }}</span>
                    </button>
                  </template>
                </div>
              </div>

              <!-- 批发提示条 -->
              <div class="px-3.5 py-2.5 rounded-xl bg-[#FF4F17]/[0.08] border border-[#FF4F17]/20 text-xs font-medium text-[#0B0D12] dark:text-slate-200">
                {{ wholesaleHint }}
              </div>

              <!-- 数量与按钮 -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#F0F2F5] dark:border-white/10">
                <div class="flex items-center gap-4">
                  <div class="inline-flex items-center rounded-xl border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5 h-10">
                    <button @click="step(-1)" :aria-label="$t('bento.decreaseQuantity')" type="button"  class="px-3.5 h-full font-bold"><Minus :size="12" class="inline-block align-middle" aria-hidden="true" /></button>
                    <span class="px-3 font-mono text-sm font-bold tabular-nums">{{ quantity }}</span>
                    <button @click="step(1)" :aria-label="$t('bento.increaseQuantity')" type="button"  class="px-3.5 h-full font-bold"><Plus :size="12" class="inline-block align-middle" aria-hidden="true" /></button>
                  </div>
                  <div>
                    <div class="text-[11px] text-[#64748B]">{{ $t('ledger.amountDue') }} <template v-if="bulkRate < 1"><span class="text-emerald-600 font-bold">{{ $t('ledger.discountPrefix') }}{{ Math.round(bulkRate*100) }}{{ $t('ledger.discountSuffix') }}</span></template></div>
                    <div class="text-2xl font-extrabold tabular-nums text-[#0B0D12] dark:text-white">{{ formatMoney(total) }}</div>
                  </div>
                </div>

                <div class="flex items-center gap-2.5">
                  <button @click="addToCart()" :disabled="!canPurchase"
                    type="button"
                    
                    class="flex-1 sm:flex-none px-4 py-2.5 rounded-full border border-[#E6E8EC] dark:border-white/15 bg-[#F7F8FA] dark:bg-white/5 text-xs sm:text-sm font-semibold text-[#0B0D12] dark:text-white hover:bg-[#ECEEF2] dark:hover:bg-white/10"
                  >
                    {{ $t('productDetail.addToCart') }}
                  </button>
                  <button @click="buyNow()" :disabled="!canPurchase"
                    type="button"
                    
                    class="flex-1 sm:flex-none px-6 py-2.5 rounded-full bg-[#FF4F17] hover:bg-[#E8430F] text-white text-xs sm:text-sm font-semibold shadow-cta active:scale-95"
                  >
                    {{ $t('productDetail.buyNow') }}
                  </button>
                </div>
              </div>
            </div>

            <section aria-labelledby="ledger-product-details" class="bento-panel overflow-hidden">
              <div class="flex gap-6 px-5 border-b border-[#F0F2F5] dark:border-white/10 bg-[#FAFBFD] dark:bg-white/[0.02]">
                <h2 id="ledger-product-details" class="py-3 text-xs font-bold border-b-2 border-[#FF4F17] text-[#0B0D12] dark:text-white">{{ $t('ledger.productDetails') }}</h2>
              </div>
              <div class="prose prose-sm max-w-none dark:prose-invert overflow-x-auto break-words p-5 text-xs sm:text-sm text-[#64748B] leading-relaxed" v-html="detailHtml"></div>
            </section>
          </main>

          <BentoLookup />
        </div>
  </template>
</template>

<script setup lang="ts">
import { ArrowLeft, Minus, Plus, UserRound, Zap } from 'lucide-vue-next'
import LedgerSkuSelect from './components/LedgerSkuSelect.vue'
import LedgerCategoryIcon from './components/LedgerCategoryIcon.vue'
import { computed, watch } from 'vue'
import BentoCategories from './components/BentoCategories.vue'
import BentoLookup from './components/BentoLookup.vue'
import { useLedger } from './ledgerContext'
import { useBentoCategories } from './catalogCategories'
import { useProductDetail } from '../../composables/useProductDetail'
import { processHtmlForDisplay } from '../../utils/content'
import { amountToCents } from '../../utils/money'
const { route, router, translate, formatMoney, getLocalizedText } = useLedger()
const { detailCategory, activeSlug } = useBentoCategories()
const d = useProductDetail()
const { product: row, selectedSku, selectedSkuId, activeSkus, quantity, quantityEffectiveLimit,
  quantityEffectiveMin, addToCart, buyNow, canPurchase, selectedSkuWholesaleFinalPrice,
  selectedSkuPromotionFinalPrice, selectedSkuMemberPrice } = d
watch(row, (product, _, onCleanup) => {
  if (!product) return
  const selection = { productSlug: product.slug, slug: product.category?.slug, id: product.category_id }
  detailCategory.value = selection
  onCleanup(() => {
    if (detailCategory.value === selection) detailCategory.value = undefined
  })
}, { immediate: true })
const previousCatalog = computed(() => {
  const { current, back } = router.options.history.state
  if (route.fullPath !== current || typeof back !== 'string' || !back.startsWith('/') || back.startsWith('//')) return
  const previous = router.resolve(back)
  if (['home', 'products', 'category-products'].includes(String(previous.name))) return previous
})
const catalogLink = computed(() => {
  if (previousCatalog.value) return previousCatalog.value
  const slug = activeSlug.value
  return router.resolve(slug ? { name: 'category-products', params: { slug } } : { name: 'home' })
})
function returnToCatalog(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (previousCatalog.value) router.back()
  else void router.push(catalogLink.value.fullPath)
}
const detailHtml = computed(() => processHtmlForDisplay(getLocalizedText(row.value?.content)))
interface Sku { id: number; price_amount: string }
const skus = computed(() => (activeSkus.value as Sku[]).map(s => ({
  id: s.id, price: s.price_amount, name: d.skuDisplayText(s), stock: d.skuStockText(s), available: d.isSkuPurchasable(s),
})))
const product = computed(() => {
  const item = row.value
  return { id: item?.id, title: getLocalizedText(item?.title), fulfillment: item?.fulfillment_type,
    skus: skus.value }
})
const sku = computed(() => skus.value.find(s => s.id === selectedSkuId.value) ?? skus.value[0] ??
  { price: row.value?.price_amount, stock: d.getStockStatusLabel(row.value) })
const cents = computed(() => amountToCents(selectedSkuWholesaleFinalPrice.value ?? selectedSkuPromotionFinalPrice.value ??
  selectedSkuMemberPrice.value ?? selectedSku.value?.price_amount ?? row.value?.price_amount) ?? 0)
const bulkRate = computed(() => {
  const regular = amountToCents(selectedSku.value?.price_amount ?? row.value?.price_amount)
  return regular && selectedSkuWholesaleFinalPrice.value ? cents.value / regular : 1
})
const total = computed(() => cents.value * quantity.value / 100)
const wholesaleHint = computed(() => d.selectedSkuWholesaleRules.value.length
  ? d.selectedSkuWholesaleRules.value.map(tier => translate('ledger.wholesalePrice', {
      count: tier.min_quantity, price: formatMoney(tier.unit_price),
    })).join(' · ')
  : translate('ledger.noWholesale'))
function selectSku(id: number) {
  const option = (activeSkus.value as Sku[]).find(s => s.id === id)
  if (option && d.isSkuPurchasable(option)) selectedSkuId.value = id
}
function step(delta: number) {
  quantity.value = Math.min(quantityEffectiveLimit.value ?? Number.MAX_SAFE_INTEGER, Math.max(quantityEffectiveMin.value, quantity.value + delta))
}
</script>

<style>
</style>
