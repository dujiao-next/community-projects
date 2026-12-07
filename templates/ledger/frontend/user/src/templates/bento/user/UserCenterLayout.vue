<template>
<div class="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-5 sm:py-6 flex flex-col lg:flex-row items-start gap-5">
          <!-- 桌面端个人中心左侧九项菜单 -->
          <aside class="hidden lg:block w-[240px] shrink-0 sticky top-[84px]">
            <div class="bento-panel p-3 space-y-1">
              <template v-for="m in USER_CENTER_MENUS" :key="m.key">
                <a @click="follow($event)"
                  :href="href(m.route)" :aria-current="m.key === activeMenu.key ? 'page' : undefined"
                  :class="'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all ' + (m.key === activeMenu.key
                      ? 'bg-[#0B0D12] dark:bg-[#FF4F17] text-white font-bold shadow-sm'
                      : 'text-[#0B0D12] dark:text-slate-200 hover:bg-[#F7F8FA] dark:hover:bg-white/5 font-medium')"
                >
                  <span><component :size="16" class="inline-block align-middle" :is="m.icon" aria-hidden="true" /></span>
                  <span>{{ m.label }}</span>
                </a>
              </template>
            </div>
          </aside>

          <!-- 右侧主内容区 -->
          <main class="min-w-0 flex-1 w-full space-y-4">
            <!-- 手机端左上角「账户菜单」按钮（共用左侧抽屉） -->
            <div class="flex items-center justify-between lg:hidden">
              <button @click="openLeftDrawer('account')"
                type="button"
                
                class="inline-flex items-center gap-2 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] px-4 py-2 text-xs font-bold text-[#0B0D12] dark:text-white shadow-bento active:scale-95"
              >
                <span><Menu :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
                <span>{{ t('accountMenu') }}</span>
              </button>
              <span class="text-sm font-extrabold text-[#0B0D12] dark:text-white"><component :size="16" class="inline-block align-middle" :is="activeMenu.icon" aria-hidden="true" /> {{ activeMenu.label }}</span>
            </div>

            <component :is="page" :key="activeMenu.key" />
          </main>
        </div>
</template>

<script setup lang="ts">
import { Menu } from 'lucide-vue-next'
import { computed } from 'vue'
import { useLedger, useLedgerState } from '../ledgerContext'
import Overview from './Overview.vue'
import Orders from './Orders.vue'
import Wallet from './Wallet.vue'
import Affiliate from './Affiliate.vue'
import Reseller from './Reseller.vue'
import GiftCards from './GiftCards.vue'
import Security from './Security.vue'
import Api from './Api.vue'
import Profile from './Profile.vue'
const { t, href, follow, activeMenu, USER_CENTER_MENUS } = useLedger()
const { openLeftDrawer } = useLedgerState()
const pages = { overview: Overview, orders: Orders, wallet: Wallet, affiliate: Affiliate, reseller: Reseller,
  'gift-cards': GiftCards, security: Security, api: Api, profile: Profile }
const page = computed(() => pages[activeMenu.value.key])
</script>

<style>
</style>
