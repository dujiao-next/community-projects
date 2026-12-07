<template>
<div class="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-5 sm:py-6 flex flex-col lg:flex-row items-start gap-5">
          <BentoCategories />

          <main class="min-w-0 flex-1 w-full space-y-4">
            <!-- 移动端顶部栏：[ 商品分类 ] + 首页引导 -->
            <div class="flex items-center justify-between gap-3 lg:hidden">
              <button @click="openLeftDrawer('category')"
                type="button"
                
                class="inline-flex items-center gap-2 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] px-4 py-2 text-xs font-bold text-[#0B0D12] dark:text-white shadow-bento active:scale-95"
              >
                <span><Menu :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
                <span>{{ t('categories') }}</span>
              </button>
              <div class="text-right min-w-0">
                <h1 class="truncate text-sm font-extrabold text-[#0B0D12] dark:text-white">{{ currentCatLabel }}</h1>
                <p class="truncate text-[11px] text-[#64748B]">{{ t('browseHint') }}</p>
              </div>
            </div>

            <!-- 桌面端标题与筛选栏 -->
            <div class="hidden lg:flex items-center justify-between gap-3">
              <div class="flex items-baseline gap-2.5">
                <h1 class="text-lg font-extrabold tracking-tight text-[#0B0D12] dark:text-white">
                  {{ activeSlug ? currentCatLabel : t('allList') }}
                </h1>
                <span class="font-mono text-xs text-[#64748B] tabular-nums">{{ loading ? '—' : total }} {{ t('inSale') }}</span>
                <template v-if="searchKeyword">
                  <button @click="clearSearch()" type="button"  class="text-xs text-[#FF4F17] hover:underline">
                    {{ $t('ledger.clearKeyword') }}{{ searchKeyword }}" <X :size="12" class="inline-block align-middle" aria-hidden="true" />
                  </button>
                </template>
              </div>

              <div class="flex items-center gap-2 text-xs">
                <button @click="catalogOnlyAuto=!catalogOnlyAuto"
                  type="button"
                  
                  :class="'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold transition-all ' + (catalogOnlyAuto
                      ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      : 'border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-[#64748B] hover:text-[#0B0D12]')"
                >
                  <span :class="'w-1.5 h-1.5 rounded-full ' + (catalogOnlyAuto ? 'bg-emerald-500' : 'bg-[#CBD5E1]')"></span>
                  {{ $t('bento.autoOnly') }}
                </button>

                <div class="inline-flex items-center gap-1.5 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] px-3 py-1.5">
                  <span class="text-[#64748B]">{{ $t('bento.sortCaption') }}</span>
                  <select v-model="catalogSort" :aria-label="$t('bento.sortCaption')"
                    class="bg-transparent font-semibold text-[#0B0D12] dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="default" >{{ $t('bento.sortDefault') }}</option>
                    <option value="price-asc" >{{ $t('bento.sortPriceAsc') }}</option>
                    <option value="price-desc" >{{ $t('bento.sortPriceDesc') }}</option>
                    <option value="stock" >{{ $t('ledger.sortStock') }}</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 商品分组清单或空状态 -->
            <div v-if="loading" role="status" class="bento-panel py-16 px-6 text-center text-xs text-[#64748B]">{{ $t('common.loading') }}</div>
            <template v-else-if="groups.length === 0">
              <div class="bento-panel py-16 px-6 text-center space-y-3">
                <div class="text-3xl"><Search :size="30" class="inline-block align-middle" aria-hidden="true" /></div>
                <h3 class="text-sm font-bold text-[#0B0D12] dark:text-white">{{ $t('ledger.catalogEmpty') }}</h3>
                <p class="text-xs text-[#64748B]">{{ $t('ledger.catalogEmptyHint') }}</p>
                <a @click="catalogOnlyAuto=false; follow($event)" :href="href('/')"  class="inline-block mt-2 px-5 py-2 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold">
                  {{ $t('home.featured.viewAll') }}
                </a>
              </div>
            </template><template v-else>
              <div class="space-y-4">
                <template v-for="{ cat, items } in groups" :key="cat.id">
                  <section class="bento-panel overflow-hidden">
                    <div class="flex items-center justify-between border-b border-[#F0F2F5] dark:border-white/10 bg-[#FAFBFD] dark:bg-white/[0.02] px-4 sm:px-5 py-3">
                      <div class="flex items-center gap-2">
                        <span class="h-4 w-1 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17]"></span>
                        <span><LedgerCategoryIcon :source="cat.icon" /></span>
                        <h2 class="text-sm font-bold text-[#0B0D12] dark:text-white">{{ cat.name }}</h2>
                      </div>
                      <span class="rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-white/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#64748B]">
                        {{ items.length }}
                      </span>
                    </div>

                    <div class="divide-y divide-[#F0F2F5] dark:divide-white/10">
                      <template v-for="item in items" :key="item.id">
                        <a @click="follow($event)"
                          :href="href('/products/' + (item.slug))"
                          class="group flex items-center justify-between gap-2 px-3.5 py-2 sm:px-4 sm:py-2 hover:bg-[#F7F8FA] dark:hover:bg-white/[0.03] transition-colors"
                        >
                          <div class="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                            <div class="size-10 overflow-hidden rounded-xl border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5 flex items-center justify-center shrink-0 text-base mt-0.5 sm:mt-0 [&>svg]:size-5">
                              <LedgerCategoryIcon :product-images="item.images" :size="36" product />
                            </div>
                            <div class="min-w-0 flex-1">
                              <h3 class="text-xs sm:text-[13px] leading-4 font-bold text-[#0B0D12] dark:text-white group-hover:text-[#FF4F17] transition-colors line-clamp-2 sm:truncate">
                                {{ item.title }}
                              </h3>
                              <p class="text-[11px] leading-[14px] text-[#64748B] truncate">{{ item.desc }}</p>
                              <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span :class="'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-medium leading-none ' + (item.fulfillment === 'auto'
                                    ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                    : 'border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400')">
                                  <span :class="'w-1.5 h-1.5 rounded-full ' + (item.fulfillment === 'auto' ? 'bg-emerald-500' : 'bg-amber-500')"></span>
                                  {{ item.fulfillment === 'auto' ? t('autoDeliver') : t('manualDeliver') }}
                                </span>
                                <span class="font-mono text-[#94A3B8]">
                                  {{ t('stock') }} <span class="text-[#0B0D12] dark:text-slate-300 font-semibold">{{ item.stock }}</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          <div class="flex items-center gap-2 sm:gap-4 shrink-0 pl-1">
                            <div class="inline-flex items-baseline gap-1.5 whitespace-nowrap text-right">
                              <span class="text-sm sm:text-base font-extrabold tabular-nums text-[#0B0D12] dark:text-white">
                                {{ item.base_price.toFixed(2) }}
                              </span>
                              <span class="text-[10px] text-[#64748B] font-mono">{{ siteCurrency }}</span>
                            </div>
                            <span class="whitespace-nowrap rounded-full bg-[#0B0D12] dark:bg-white/15 group-hover:bg-[#FF4F17] px-3.5 py-1.5 text-xs font-semibold text-white transition-all active:scale-95">
                              {{ t('buy') }}
                            </span>
                          </div>
                        </a>
                      </template>
                    </div>
                  </section>
                </template>
              </div>
            </template>

            <!-- 圆形页码分页器 -->
            <template v-if="totalPages > 1">
              <nav :aria-label="$t('pagination.label')" class="pt-3 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
                <button @click="catalogPage--" :aria-label="$t('pagination.previous')" type="button" :disabled="catalogPage <= 1" class="w-9 h-9 shrink-0 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-xs disabled:opacity-40"><ChevronLeft :size="14" class="inline-block align-middle" aria-hidden="true" /></button>
                <template v-for="item in paginationItems" :key="item">
                  <button v-if="typeof item === 'number'" @click="catalogPage = item" type="button"
                    :aria-current="item === catalogPage ? 'page' : undefined"
                    :class="'w-9 h-9 shrink-0 rounded-full font-mono text-xs font-bold transition-all ' + (item === catalogPage ? 'bg-[#0B0D12] dark:bg-[#FF4F17] text-white' : 'border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-[#64748B]')"
                  >{{ item }}</button>
                  <span v-else aria-hidden="true" class="shrink-0 text-xs text-[#64748B]">…</span>
                </template>
                <button @click="catalogPage++" :aria-label="$t('pagination.next')" type="button" :disabled="catalogPage >= totalPages" class="w-9 h-9 shrink-0 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-xs disabled:opacity-40"><ChevronRight :size="14" class="inline-block align-middle" aria-hidden="true" /></button>
              </nav>
            </template>
          </main>

          <BentoLookup />
        </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { ChevronLeft, ChevronRight, Menu, Search, X } from 'lucide-vue-next'
import LedgerCategoryIcon from './components/LedgerCategoryIcon.vue'
import BentoCategories from './components/BentoCategories.vue'
import BentoLookup from './components/BentoLookup.vue'
import { useLedger, useLedgerState } from './ledgerContext'
import { useLedgerCatalog } from './useLedgerCatalog'
const { t, href, follow, siteCurrency } = useLedger()
const { openLeftDrawer } = useLedgerState()
const { activeSlug, currentCatLabel, searchKeyword, catalogOnlyAuto, catalogSort, catalogPage,
  totalPages, groups, total, loading, clearSearch } = useLedgerCatalog()
const widePager = useMediaQuery('(min-width: 640px)')
function pageRange(first: number, last: number) {
  return Array.from({ length: last - first + 1 }, (_, i) => first + i)
}
const paginationItems = computed(() => {
  const last = totalPages.value
  const current = catalogPage.value
  const neighbors = widePager.value ? 1 : 0
  const slots = 5 + neighbors * 2
  if (last <= slots) return pageRange(1, last)
  if (current <= neighbors + 3) return [...pageRange(1, slots - 2), 'gap-right', last]
  if (current >= last - neighbors - 2) return [1, 'gap-left', ...pageRange(last - slots + 3, last)]
  return [1, 'gap-left', ...pageRange(current - neighbors, current + neighbors), 'gap-right', last]
})

</script>

<style>
</style>
