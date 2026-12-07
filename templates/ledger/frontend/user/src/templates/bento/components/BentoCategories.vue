<template>
<aside class="hidden lg:block w-[250px] shrink-0 sticky top-[84px]">
          <div class="bento-panel p-4 max-h-[calc(100vh-104px)] overflow-y-auto no-scrollbar space-y-3">
            <input
              type="text"
              v-model="desktopCatFilter"
              :placeholder="$t('bento.filterCategories')"
              class="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-[#1A1D27] text-[#0B0D12] dark:text-white focus:outline-none"
            />
            <a @click="follow($event) && (expandedCatId = undefined)"
              :href="href('/')"
              
              :class="'flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ' + (allSelected ? 'bg-[#0B0D12] dark:bg-[#FF4F17] text-white shadow-sm' : 'text-[#0B0D12] dark:text-slate-200 hover:bg-[#F7F8FA] dark:hover:bg-white/5')"
            >
              <span class="flex items-center gap-2.5"><span><LayoutGrid :size="16" class="inline-block align-middle" aria-hidden="true" /></span><span>{{ t('allProducts') }}</span></span>
              <span :class="'font-mono text-[11px] px-2 py-0.5 rounded-full ' + (allSelected ? 'bg-white/20 text-white' : 'bg-[#F0F2F5] dark:bg-white/10 text-[#64748B]')">{{ totalProducts ?? '—' }}</span>
            </a>
            <div class="space-y-1">
              <BentoCategoryItems :active-slug="activeSlug" :is-drawer="isDrawer" :filter-q="filterQ" />
            </div>
          </div>
        </aside>
</template>

<script setup lang="ts">
import { LayoutGrid } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useLedger, useLedgerState } from '../ledgerContext'
import { useLedgerCategories } from '../useLedgerCatalog'
import BentoCategoryItems from './BentoCategoryItems.vue'
const { t, href, follow } = useLedger()
const { totalProducts, activeSlug, allSelected } = useLedgerCategories()
const { expandedCatId } = useLedgerState()
const desktopCatFilter = ref('')
const filterQ = computed(() => desktopCatFilter.value.trim().toLowerCase())
const isDrawer = false
</script>

<style>
</style>
