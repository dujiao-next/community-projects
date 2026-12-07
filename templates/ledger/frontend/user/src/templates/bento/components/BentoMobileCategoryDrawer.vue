<template>
<div id="common-drawer" :class="drawerOpen ? 'fixed inset-0 z-50 transition-opacity duration-300' : 'fixed inset-0 z-50 pointer-events-none transition-opacity duration-300 opacity-0'" :inert="!drawerOpen" @keydown.esc="emit('close')">
    <!-- 遮罩背景 -->
    <div id="common-drawer-backdrop" class="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity cursor-pointer" @click="emit('close')"></div>
    <!-- 抽屉本体 -->
    <div id="common-drawer-content" :class="drawerOpen ? 'absolute left-0 top-0 bottom-0 w-[82%] max-w-xs bg-white shadow-2xl p-5 flex flex-col justify-between drawer-transition pointer-events-auto' : 'absolute left-0 top-0 bottom-0 w-[82%] max-w-xs bg-white shadow-2xl p-5 flex flex-col justify-between -translate-x-full drawer-transition pointer-events-auto'">
      <div>
        <div class="flex items-center justify-between pb-4 border-b border-[#E6E8EC]">
          <h3 id="common-drawer-title" class="font-bold text-sm tracking-tight text-[#0B0D12]">{{ drawerType === 'account' ? $t('bento.prototype.accountDrawer') : drawerType === 'categories' ? $t('bento.prototype.categoryDrawer') : $t('bento.prototype.menuDrawer') }}</h3>
          <button @click="emit('close')" class="p-1 rounded-lg text-[#64748B] hover:bg-[#F1F3F5]">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div id="common-drawer-body" class="py-4 space-y-2 overflow-y-auto max-h-[calc(100vh-140px)]">
          <template v-if="drawerType === 'categories'"><template v-for="c in categories" :key="c.id">
          <button
            @click="emit('category', c.id)"
            :class="'w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold ' + (activeKey === c.id ? 'bg-[#0B0D12] text-white' : 'hover:bg-[#F1F3F5] text-[#0B0D12]')"
          >
            <span class="flex items-center gap-2"><span><LedgerCategoryIcon :source="c.icon" /></span><span>{{ c.name }}</span></span>
            <span class="text-[10px] opacity-60"><ArrowRight :size="12" class="inline-block align-middle" aria-hidden="true" /></span>
          </button>
        </template></template><template v-if="drawerType === 'account'"><template v-for="m in menus" :key="m.key">
          <button
            @click="emit('account', m.key)"
            :class="'w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold ' + (activeKey === m.key ? 'bg-[#0B0D12] text-white' : 'hover:bg-[#F1F3F5] text-[#0B0D12]')"
          >
            <span class="flex items-center gap-2"><span><component :size="16" class="inline-block align-middle" :is="m.icon" aria-hidden="true" /></span><span>{{ m.name }}</span></span>
            <span class="text-[10px] opacity-60"><ArrowRight :size="12" class="inline-block align-middle" aria-hidden="true" /></span>
          </button>
        </template></template>
        </div>
      </div>
      <div class="pt-4 border-t border-[#E6E8EC] text-[11px] text-[#64748B] flex justify-between items-center">
        <span>{{ $t('bento.prototype.accountPanelBrand') }}</span>
        <span class="font-mono">{{ $t('bento.prototype.prototypeVersion') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import LedgerCategoryIcon from './LedgerCategoryIcon.vue'
import type { Component } from 'vue'
import type { AccountTab, DrawerType } from '../useBentoNavigation'

defineProps<{
  drawerType: DrawerType | null
  drawerOpen: boolean
  activeKey: string
  categories: { id: string; icon: string; name: string }[]
  menus: { key: AccountTab; icon: Component; name: string }[]
}>()
const emit = defineEmits<{ close: []; category: [slug: string]; account: [tab: AccountTab] }>()
</script>
