<template>
<template v-for="cat in visibleCategories" :key="cat.id">
          <div>
            <div class="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center rounded-xl transition-colors" :class="activeSlug === cat.slug ? 'bg-[#0B0D12] dark:bg-[#FF4F17] text-white' : 'hover:bg-[#F7F8FA] dark:hover:bg-white/5 text-[#0B0D12] dark:text-slate-200'">
              <a @click="selectCategory($event, cat.children.length ? cat.id : undefined, !!cat.children.length)"
                :href="href('/category/' + (cat.slug))"
                
                class="col-span-full row-start-1 grid grid-cols-subgrid items-center min-w-0 pl-3 py-2.5 text-xs sm:text-sm font-semibold"
              >
                <span class="flex min-w-0 items-center gap-2.5 pr-1 truncate">
                  <span><LedgerCategoryIcon :source="cat.icon" /></span>
                  <span class="truncate">{{ cat.name }}</span>
                </span>
                <span class="col-start-3 justify-self-end font-mono text-[11px] px-1.5 py-0.5 rounded-full"
                  :class="[isDrawer ? 'mr-[calc(0.875rem+1px)]' : 'mr-3', activeSlug === cat.slug ? 'bg-white/20 text-white' : 'bg-[#F0F2F5] dark:bg-white/10 text-[#64748B] dark:text-slate-300']">{{ cat.count }}</span>
              </a>
              <template v-if="cat.children.length">
                <button @click="expandedCatId = expandedCatId === cat.id ? undefined : cat.id" :aria-label="cat.name" :aria-expanded="expandedCatId === cat.id"
                  type="button"
                  
                  class="col-start-2 row-start-1 px-2.5 py-2 text-xs opacity-70 hover:opacity-100"
                >
                  <component :size="12" class="inline-block align-middle" :is="expandedCatId === cat.id ? ChevronDown : ChevronRight" aria-hidden="true" />
                </button>
              </template>
            </div>
            <template v-if="cat.children.length &amp;&amp; expandedCatId === cat.id">
              <div class="ml-4 mt-1 pl-3 border-l border-[#E6E8EC] dark:border-white/10 space-y-1">
                <template v-for="sub in ((categoryMatches(cat.name)) ? cat.children : (cat.children.filter(child => categoryMatches(child.name))))" :key="sub.id">
                    <a @click="selectCategory($event, cat.id)"
                      :href="href('/category/' + (sub.slug))"
                      
                      :class="'flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors ' + ((activeSlug === sub.slug)
                          ? 'bg-[#FF4F17]/10 text-[#FF4F17] font-bold'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B0D12] dark:hover:text-white')"
                    >
                      <span :class="'w-1.5 h-1.5 rounded-full ' + ((activeSlug === sub.slug) ? 'bg-[#FF4F17]' : 'bg-[#CBD5E1] dark:bg-slate-600')"></span>
                      <span>{{ sub.name }}</span>
                    </a>
                  </template>
              </div>
            </template>
          </div>
        </template>
</template>

<script setup lang="ts">
import { ChevronDown, ChevronRight } from 'lucide-vue-next'
import LedgerCategoryIcon from './LedgerCategoryIcon.vue'
import { computed, watch } from 'vue'
import { useLedger, useLedgerState } from '../ledgerContext'
import { useLedgerCategories } from '../useLedgerCatalog'
const props = defineProps<{ activeSlug: string; isDrawer: boolean; filterQ: string }>()
const { href, follow } = useLedger()
const { categories } = useLedgerCategories()
const { expandedCatId, closeLeftDrawer } = useLedgerState()
function selectCategory(event: MouseEvent, branchId?: number, keepDrawerOpen = false) {
  if (!follow(event)) return
  expandedCatId.value = branchId
  if (props.isDrawer && !keepDrawerOpen) closeLeftDrawer()
}
const categoryMatches = (name: string) => name.toLocaleLowerCase().includes(props.filterQ.toLocaleLowerCase())
const visibleCategories = computed(() => categories.value.filter(cat => categoryMatches(cat.name) || cat.children.some(sub => categoryMatches(sub.name))))
watch(() => props.filterQ, query => {
  if (!query) return
  const matches = visibleCategories.value
  if (!matches.some(cat => cat.id === expandedCatId.value)) {
    expandedCatId.value = matches.find(cat => cat.children.length)?.id
  }
})
</script>

<style>
</style>
