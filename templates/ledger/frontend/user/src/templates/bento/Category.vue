<template>

        <div class="space-y-6">
          <div class="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
            <div>
              <div class="flex items-center gap-2 text-xs text-[#64748B] mb-1">
                <a href="#" @click.prevent="navTo('home')" class="hover:text-[#0B0D12]">{{ $t('nav.home') }}</a>
                <span>/</span>
                <span>{{ $t('bento.prototype.categoryBrowse') }}</span>
              </div>
              <h1 class="text-xl font-bold flex items-center gap-2">
                <span><LedgerCategoryIcon :source="cat.icon" /></span>
                <span>{{ cat.name }}</span>
              </h1>
            </div>
            <button @click="openDrawer('categories', catId)" class="lg:hidden text-xs font-semibold px-3 py-1.5 rounded-full border border-[#E6E8EC] bg-white">
              {{ $t('bento.prototype.switchCategory') }} <Menu :size="12" class="inline-block align-middle" aria-hidden="true" />
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <template v-for="p in list" :key="p.id">
              <div
                @click="navTo('product-detail', {id: p.slug})"
                class="group cursor-pointer rounded-[18px] border border-[#E6E8EC] bg-white p-5 shadow-bento hover:border-[#0B0D12] transition-all flex flex-col justify-between space-y-4"
              >
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span :class="'text-[10px] font-mono px-2 py-0.5 rounded ' + (p.deliveryType==='auto'?'bg-emerald-50 text-emerald-600':'bg-blue-50 text-blue-600')">
                      {{ p.deliveryType === 'auto' ? $t('bento.prototype.autoDeliveryPlain') : $t('bento.prototype.manualReviewPlain') }}
                    </span>
                    <span class="text-xs text-[#64748B]">{{ $t('bento.prototype.stockRemaining') }} <b class="text-[#0B0D12] font-mono">{{ p.stock }}</b></span>
                  </div>
                  <h3 class="font-bold text-sm text-[#0B0D12] group-hover:text-[#FF4F17] transition-colors">{{ p.title }}</h3>
                  <p class="text-xs text-[#64748B] line-clamp-2">{{ p.shortDesc }}</p>
                </div>

                <div class="flex items-center justify-between pt-3 border-t border-[#E6E8EC]">
                  <span class="text-lg font-black font-mono text-[#0B0D12]">{{ formatPrice(p.price) }}</span>
                  <span class="text-xs font-bold text-[#FF4F17] group-hover:underline">{{ $t('bento.prototype.browseItem') }}</span>
                </div>
              </div>
            </template>
          </div>
        </div>
</template>

<script setup lang="ts">
import { Menu } from 'lucide-vue-next'
import LedgerCategoryIcon from './components/LedgerCategoryIcon.vue'
import { computed } from 'vue'
import { useBentoCatalog } from './useBentoCatalog'
import { useBentoNavigation, useBentoDrawer } from './useBentoNavigation'
const { products, category, formatPrice } = useBentoCatalog()
const navTo = useBentoNavigation()
const { openDrawer } = useBentoDrawer()

const list = products
const catId = computed(() => category.value?.id ?? '')
const cat = computed(() => category.value ?? { name: '', icon: '' })
</script>
