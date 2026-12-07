<template>
  <template v-if="!loading">

        <div class="space-y-6">
          <div class="pb-3 border-b border-[#E6E8EC]">
            <div class="text-xs text-[#64748B] mb-1">{{ $t('bento.prototype.searchResults') }}</div>
            <h1 class="text-xl font-bold">{{ $t('bento.prototype.searchTextPrefix') }}<span class="text-[#FF4F17]">{{ keyword }}</span>{{ $t('bento.prototype.searchTextSuffix') }}</h1>
          </div>

          <template v-if="!loading && results.length === 0">
            <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-12 text-center space-y-3">
              <div class="text-3xl"><Search :size="30" class="inline-block align-middle" aria-hidden="true" /></div>
              <div class="text-sm font-bold text-[#0B0D12]">{{ $t('bento.prototype.noMatchingProducts') }}</div>
              <p class="text-xs text-[#64748B]">{{ $t('bento.prototype.noMatchingProductsHint') }}</p>
              <button @click="navTo('home')" class="px-5 py-2 rounded-xl bg-[#0B0D12] text-white text-xs font-bold">{{ $t('bento.prototype.backToCatalog') }}</button>
            </div>
          </template><template v-else>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <template v-for="p in results" :key="p.id">
                <div
                  @click="navTo('product-detail', {id: p.slug})"
                  class="cursor-pointer rounded-[18px] border border-[#E6E8EC] bg-white p-5 shadow-bento hover:border-[#0B0D12] transition-all space-y-3"
                >
                  <h3 class="font-bold text-sm text-[#0B0D12]">{{ p.title }}</h3>
                  <p class="text-xs text-[#64748B] line-clamp-2">{{ p.shortDesc }}</p>
                  <div class="flex items-center justify-between pt-2 border-t border-[#E6E8EC]">
                    <span class="text-base font-bold font-mono text-[#0B0D12]">{{ formatPrice(p.price) }}</span>
                    <button class="px-3 py-1 bg-[#FF4F17] text-white text-xs rounded-lg font-bold">{{ $t('checkout.emptyAction') }}</button>
                  </div>
                </div>
              </template>
            </div>
          </template>
        </div>
  </template>
</template>

<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import { useBentoCatalog } from './useBentoCatalog'
import { useBentoNavigation } from './useBentoNavigation'
const { products, formatPrice, keyword, loading } = useBentoCatalog()
const navTo = useBentoNavigation()

const results = products
</script>
