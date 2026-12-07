<template>
<div @click="closeLeftDrawer()"
    id="leftDrawerOverlay" v-show="drawerOpen" @keydown.esc="closeLeftDrawer"
    class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs lg:hidden animate-fade"
    
  >
    <div
      id="leftDrawerPanel"
      class="w-[300px] max-w-[84vw] h-full bg-white dark:bg-[#151821] border-r border-[#E6E8EC] dark:border-white/10 shadow-2xl flex flex-col animate-drawer-left"
      @click.stop
    >
      <div class="px-5 py-4 border-b border-[#F0F2F5] dark:border-white/10 flex items-center justify-between shrink-0">
        <h2 id="leftDrawerTitle" class="text-base font-extrabold text-[#0B0D12] dark:text-white">{{ t(drawerType === 'category' ? 'categories' : 'accountMenu') }}</h2>
        <button @click="closeLeftDrawer()" :aria-label="$t('announcement.close')"
          type="button"
          
          class="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F7F8FA] dark:hover:bg-white/10 hover:text-[#0B0D12] dark:hover:text-white"
        >
          <X :size="16" class="inline-block align-middle" aria-hidden="true" />
        </button>
      </div>
      <div id="leftDrawerBody" class="flex-1 overflow-y-auto p-4 no-scrollbar"><template v-if="drawerType === 'category'">
          <div class="space-y-3">
            <input
              type="text"
              :placeholder="$t('ledger.filterProductCategories')"
              v-model="filterQ"
              class="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-[#1A1D27] text-[#0B0D12] dark:text-white focus:outline-none"
            />
            <a @click="selectAllCategories($event)"
              :href="href('/')"
              
              :class="'flex items-center justify-between px-3.5 py-3 rounded-2xl border transition-all ' + (allSelected ? 'border-[#0B0D12]/20 bg-[#F0F2F5] dark:bg-white/15 font-bold text-[#0B0D12] dark:text-white' : 'border-[#E6E8EC] dark:border-white/10 text-[#0B0D12] dark:text-slate-200')"
            >
              <span class="flex items-center gap-2.5 text-sm"><span><LayoutGrid :size="16" class="inline-block align-middle" aria-hidden="true" /></span><span>{{ t('allProducts') }}</span></span>
              <span class="px-2 py-0.5 rounded-full bg-white dark:bg-white/10 font-mono text-xs text-[#64748B] dark:text-slate-300">{{ totalProducts ?? '—' }}</span>
            </a>
            <div class="text-[11px] font-semibold text-[#94A3B8] px-1 pt-1">{{ $t('ledger.categoryList') }}</div>
            <div id="drawerCatList" class="space-y-1.5">
              <BentoCategoryItems :active-slug="activeSlug" :is-drawer="isDrawer" :filter-q="filterQ" />
            </div>
          </div>
        </template><template v-else>
          <div class="space-y-1.5">
            <template v-for="m in USER_CENTER_MENUS" :key="m.key">
                <a @click="closeLeftDrawer(); follow($event)"
                  :href="href(m.route)" :aria-current="hash === m.route ? 'page' : undefined"
                  
                  :class="'flex items-center justify-between px-3.5 py-3 rounded-xl text-sm transition-all ' + ((hash === m.route)
                      ? 'bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-bold shadow-sm'
                      : 'text-[#0B0D12] dark:text-slate-200 hover:bg-[#F7F8FA] dark:hover:bg-white/10 font-medium')"
                >
                  <span class="flex items-center gap-3">
                    <span><component :size="16" class="inline-block align-middle" :is="m.icon" aria-hidden="true" /></span>
                    <span>{{ m.label }}</span>
                  </span>
                  <template v-if="(hash === m.route)"><span class="inline-block size-1.5 rounded-full bg-current opacity-80" aria-hidden="true"></span></template>
                </a>
              </template>
          </div>
        </template></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LayoutGrid, X } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useLedger, useLedgerState } from '../ledgerContext'
import { useLedgerCategories } from '../useLedgerCatalog'
import BentoCategoryItems from './BentoCategoryItems.vue'
const { route, t, href, follow, USER_CENTER_MENUS } = useLedger()
const { drawerType, drawerOpen, closeLeftDrawer, expandedCatId } = useLedgerState()
const { totalProducts, activeSlug, allSelected } = useLedgerCategories()
const filterQ = ref('')
function selectAllCategories(event: MouseEvent) {
  if (!follow(event)) return
  expandedCatId.value = undefined
  closeLeftDrawer()
}
const isDrawer = true
const hash = computed(() => route.path)
</script>

<style>
</style>
