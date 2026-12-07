<template>
<!-- ==================== 顶部粘性毛玻璃导航栏 (BentoLayout.vue) ==================== -->
  <header class="sticky top-0 z-40 border-b border-[#E6E8EC] dark:border-white/10 bg-white/85 dark:bg-[#111318]/85 backdrop-blur-md">
    <div class="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
      <!-- 左侧 Brand -->
      <a v-if="storefrontName" @click="follow($event)" :href="href('/')"  class="flex flex-col items-start leading-none shrink-0 group" :class="{ 'ledger-blog-brand': route.name === 'blog' || route.name === 'blog-detail' }" :title="storefrontName">
        <div class="flex items-baseline tracking-tight font-extrabold text-[21px] sm:text-[22px] text-[#0B0D12] dark:text-white">
          {{ storefrontName }}<span class="text-[#FF4F17] text-[25px] leading-none">.</span>
        </div>
      </a>

      <!-- 中间双模搜索/查单胶囊条 (桌面端) -->
      <LedgerSearchBox v-model="searchInput" v-model:mode="searchMode" :placeholder="tSearch" @submit="submitSearch" />

      <!-- 右侧操作区：暗黑切换 + 语言切换 + 币种 + 购物车 + 个人中心/登录 -->
      <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <!-- 黑夜/白天模式切换 -->
        <button @click="toggleDarkMode()"
          type="button"
          id="themeToggleBtn"
          
          :aria-label="$t('resellerConsole.common.toggleTheme')"
          :title="$t('ledger.toggleTheme')"
          class="w-8 h-8 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5 hover:bg-[#ECEEF2] dark:hover:bg-white/10 flex items-center justify-center text-sm transition-colors"
        >
          <span id="themeIcon"><component :size="16" class="inline-block align-middle" :is="dark ? Sun : Moon" aria-hidden="true" /></span>
        </button>

        <!-- 中英文多语言切换下拉 -->
        <div class="relative">
          <button @click="toggleLangDropdown($event)"
            type="button"
            id="langDropdownBtn"
            
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5 hover:bg-[#ECEEF2] dark:hover:bg-white/10 text-xs font-semibold text-[#0B0D12] dark:text-white transition-colors"
          >
            <span class="text-xs"><Globe :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
            <span id="currentLangBadge">{{ badge }}</span>
            <span class="text-[9px] text-[#64748B]"><ChevronDown :size="10" class="inline-block align-middle" aria-hidden="true" /></span>
          </button>

          <div
            id="langDropdownPanel" v-show="langOpen"
            class="absolute right-0 mt-2 w-28 rounded-2xl border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#1A1D27] shadow-xl p-1 z-50"
          >
            <button @click="changeLanguage('zh-CN')" type="button"  class="w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium text-[#0B0D12] dark:text-slate-200 hover:bg-[#F7F8FA] dark:hover:bg-white/10 flex items-center justify-between">
              <span>简体中文</span>
              <span id="langCheck-zh-CN" class="text-[#FF4F17] font-bold" v-show="language === 'zh-CN'"><Check :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
            </button>
            <button @click="changeLanguage('zh-TW')" type="button"  class="w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium text-[#0B0D12] dark:text-slate-200 hover:bg-[#F7F8FA] dark:hover:bg-white/10 flex items-center justify-between">
              <span>繁體中文</span>
              <span id="langCheck-zh-TW" class="text-[#FF4F17] font-bold" v-show="language === 'zh-TW'"><Check :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
            </button>
            <button @click="changeLanguage('en')" type="button"  class="w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium text-[#0B0D12] dark:text-slate-200 hover:bg-[#F7F8FA] dark:hover:bg-white/10 flex items-center justify-between">
              <span>English</span>
              <span id="langCheck-en" class="text-[#FF4F17] font-bold" v-show="language === 'en-US'"><Check :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
            </button>
          </div>
        </div>

        <!-- 币种徽标 -->
        <span class="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-[#F7F8FA] dark:bg-white/5 font-mono text-xs font-semibold text-[#0B0D12] dark:text-slate-200">
          {{ siteCurrency }}
        </span>

        <!-- 购物车入口 -->
        <a @click="follow($event)"
          :href="href('/cart')" :aria-label="t('cart') + ' (' + cartCount + ')'"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full font-mono text-xs sm:text-sm font-medium text-[#0B0D12] dark:text-white hover:bg-[#F0F2F5] dark:hover:bg-white/10 transition-colors"
        >
          <span class="text-[#94A3B8]">[</span>
          <span><ShoppingCart :size="16" class="inline-block align-middle" aria-hidden="true" /></span>
          <span id="navCartCount" class="tabular-nums font-bold">{{ cartCount }}</span>
          <span class="text-[#94A3B8]">]</span>
        </a>

        <!-- 个人中心 / 登录 -->
        <div id="navAuthArea"><template v-if="currentUser">
          <a @click="follow($event)" :href="href('/me')" class="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-[#0B0D12] dark:bg-white text-white dark:text-[#0B0D12] text-xs font-bold hover:opacity-90 transition-opacity">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span class="max-w-[78px] truncate">{{ t('userCenter') }}</span>
          </a>
        </template><template v-else>
          <a @click="follow($event)" :href="href('/login')" class="inline-flex items-center px-3.5 sm:px-4 py-1.5 rounded-full bg-[#0B0D12] dark:bg-white text-white dark:text-[#0B0D12] text-xs font-bold hover:opacity-90 transition-opacity">
            {{ t('login') }}
          </a>
        </template></div>
      </div>
    </div>

    <!-- 手机端专属搜索栏 -->
    <div class="sm:hidden max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 pb-2.5">
      <LedgerSearchBox v-model="searchInput" v-model:mode="searchMode" mobile :placeholder="tSearch" @submit="submitSearch" />
    </div>
  </header>

  <!-- ==================== 主视图挂载容器 (Router View) ==================== -->
  <div id="appRoot" :key="route.name === 'product-detail' ? route.path : undefined" class="flex-1 w-full"><slot /></div>

  <!-- ==================== 移动端首页专属右侧居中悬浮「查单」按钮 ==================== -->
  <a @click="follow($event)"
    id="mobileFloatLookupBtn" v-show="catalog"
    :href="href(auth.isAuthenticated ? '/me/orders' : '/guest/orders')"
    :aria-label="$t('bento.prototype.quickLookup')"
    class="fixed right-2.5 top-1/2 -translate-y-1/2 z-40 lg:hidden flex items-center gap-1.5 rounded-full border border-white/20 bg-[#111318]/92 px-3 py-2 text-xs font-bold text-white shadow-[0_10px_28px_rgba(11,13,18,0.42)] backdrop-blur-md active:scale-95 transition-transform"
  >
    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
    <span class="text-[#FF4F17]"><Search :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
    <span class="tracking-tight" id="floatLookupText">{{ $t('ledger.floatLookup') }}</span>
  </a>

  <!-- ==================== 移动端统一左侧滑出抽屉 (商品分类 / 账户菜单九项共用) ==================== -->
  <BentoLeftDrawer />
  <!-- ==================== 页脚 (移动端 3 列横排对齐截图，桌面端 4 列) ==================== -->
  <footer class="mt-10 border-t border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#111318]">
    <div class="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 pb-8">
      <div class="space-y-8 pb-8 lg:grid lg:grid-cols-12 lg:gap-10 lg:space-y-0">
        <!-- 品牌与简介 -->
        <div class="space-y-3 lg:col-span-5">
          <a v-if="storefrontName" @click="follow($event)" :href="href('/')" class="inline-flex items-baseline text-[22px] font-extrabold tracking-tight text-[#0B0D12] dark:text-white">
            {{ storefrontName }}<span class="text-[#FF4F17] text-[26px] leading-none">.</span>
          </a>
          <p v-if="brandDescription" id="footerDescText" class="max-w-[340px] text-xs sm:text-[13px] leading-relaxed text-[#64748B] dark:text-slate-400">
            {{ brandDescription }}
          </p>
        </div>

        <!-- 移动端 3 列横排 (grid-cols-3) -->
        <div class="grid grid-cols-3 gap-3 sm:gap-6 lg:col-span-7 lg:grid-cols-7 lg:gap-8">
          <div class="space-y-3 lg:col-span-2">
            <h3 id="footerShopHeading" class="text-xs font-bold text-[#0B0D12] dark:text-white">{{ $t('ledger.shop') }}</h3>
            <ul class="space-y-2.5 text-xs text-[#64748B] dark:text-slate-400">
              <li><a @click="follow($event)" :href="href('/')" id="footerLinkCatalog" class="hover:text-[#0B0D12] dark:hover:text-white">{{ $t('ledger.catalog') }}</a></li>
              <li v-if="blogEnabled"><RouterLink :to="{ name: 'blog' }" class="hover:text-[#0B0D12] dark:hover:text-white">{{ $t('nav.blog') }}</RouterLink></li>
              <li><a @click="follow($event)" :href="href('/cart')" id="footerLinkCart" class="hover:text-[#0B0D12] dark:hover:text-white">{{ $t('ledger.cart') }}</a></li>
              <li><a @click="follow($event)" :href="href('/me')" id="footerLinkMe" class="hover:text-[#0B0D12] dark:hover:text-white">{{ $t('ledger.userCenter') }}</a></li>
            </ul>
          </div>

          <div class="space-y-3 lg:col-span-3">
            <h3 id="footerSupportHeading" class="text-xs font-bold text-[#0B0D12] dark:text-white">{{ $t('ledger.support') }}</h3>
            <ul class="space-y-2.5 text-xs text-[#64748B] dark:text-slate-400">
              <li>
                <a @click="follow($event)" :href="href('/terms')" class="inline-flex items-center gap-1.5 hover:text-[#0B0D12] dark:hover:text-white">
                  <span class="opacity-70"><Info :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
                  <span id="footerLinkAbout">{{ $t('ledger.about') }}</span>
                </a>
              </li>
              <li>
                <a @click="follow($event)" :href="href('/guest/orders')" class="inline-flex items-center gap-1.5 hover:text-[#0B0D12] dark:hover:text-white">
                  <span class="opacity-70"><ClipboardList :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
                  <span id="footerLinkGuest">{{ $t('ledger.guestLookup') }}</span>
                </a>
              </li>
              <li v-if="supportTelegram">
                <button @click="copyText(supportTelegram)" type="button"  class="inline-flex items-center gap-1.5 hover:text-[#0B0D12] dark:hover:text-white">
                  <span class="opacity-70"><Send :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
                  <span>Telegram</span>
                </button>
              </li>
            </ul>
          </div>

          <div class="space-y-3 lg:col-span-2">
            <h3 id="footerLegalHeading" class="text-xs font-bold text-[#0B0D12] dark:text-white">{{ $t('ledger.legal') }}</h3>
            <ul class="space-y-2.5 text-xs text-[#64748B] dark:text-slate-400">
              <li><a @click="follow($event)" :href="href('/terms')" id="footerLinkTerms" class="hover:text-[#0B0D12] dark:hover:text-white">{{ $t('ledger.terms') }}</a></li>
              <li><a @click="follow($event)" :href="href('/privacy')" id="footerLinkPrivacy" class="hover:text-[#0B0D12] dark:hover:text-white">{{ $t('ledger.privacy') }}</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div class="border-t border-[#F0F2F5] dark:border-white/10 pt-6 text-xs text-[#94A3B8]">
        © {{ currentYear }}<template v-if="storefrontName"> {{ storefrontName }}.</template>
      </div>
    </div>
  </footer>

  <!-- ==================== 全局 Toast 轻提示 ==================== -->
  <div id="toastContainer" class="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 pointer-events-none"><div v-for="item in toasts" :key="item.id" role="status" class="bg-[#0B0D12] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-obsidian border border-white/10 animate-fade">{{ item.message }}</div></div>
</template>

<script setup lang="ts">
import { Check, ChevronDown, ClipboardList, Globe, Info, Moon, Search, Send, ShoppingCart, Sun } from 'lucide-vue-next'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useHead } from '@unhead/vue'
import BentoLeftDrawer from '../components/BentoLeftDrawer.vue'
import LedgerSearchBox from '../components/LedgerSearchBox.vue'
import { memberOrderLocation } from '../ledgerOrders'
import { provideBentoCategories } from '../catalogCategories'
import { provideLedger, useLedger } from '../ledgerContext'
import { useNavConfig } from '../../../composables/useNavConfig'
import { useFooterConfig } from '../../../composables/useFooterConfig'
import { useCartStore } from '../../../stores/cart'
import '../bento.css'

useHead({
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap' },
  ],
})
const { app, auth, storefrontName, supportTelegram, route, router, t, href, follow, toasts, siteCurrency, copyText } = useLedger()
const { closeLeftDrawer, drawerType, expandedCatId, lookup } = provideLedger()
const { loadCategories, categories, activeSlug } = provideBentoCategories()
const selectedCategory = computed(() => categories.value.find(category => category.slug === activeSlug.value))
const selectedHasChildren = computed(() => !!selectedCategory.value &&
  categories.value.some(child => child.parent_id === selectedCategory.value?.id))
const branchId = computed(() => selectedHasChildren.value ? selectedCategory.value?.id : selectedCategory.value?.parent_id)
watch([branchId, activeSlug, () => route.path], ([id]) => {
  expandedCatId.value = id || undefined
}, { immediate: true })
const { blogEnabled } = useNavConfig()
const { brandDescription, currentYear } = useFooterConfig()
const cart = useCartStore()
const currentUser = computed(() => auth.isAuthenticated ? auth.user : null)
const cartCount = computed(() => cart.items.reduce((sum, item) => sum + item.quantity, 0))
const dark = ref(false)
const langOpen = ref(false)
const language = computed(() => app.locale)
const badge = computed(() => language.value === 'zh-TW' ? '繁體' : language.value === 'en-US' ? 'EN' : '简中')
const searchMode = ref<'product' | 'order'>('product')
const productQuery = ref(String(route.query.q ?? ''))
const orderQuery = ref('')
const searchInput = computed({
  get: () => searchMode.value === 'product' ? productQuery.value : orderQuery.value,
  set: value => {
    if (searchMode.value === 'product') productQuery.value = value
    else orderQuery.value = value
  },
})
const catalog = computed(() => ['home', 'products', 'category-products'].includes(String(route.name)))
const tSearch = computed(() => {
  if (searchMode.value === 'product') return t('searchProductPh')
  return t(auth.isAuthenticated ? 'optionalOrderNo' : 'searchOrderPh')
})
function submitSearch() {
  const value = searchInput.value.trim()
  if (searchMode.value === 'product') {
    void router.push({ name: 'products', query: value ? { q: value } : {} })
  } else if (auth.isAuthenticated) {
    void router.push(memberOrderLocation(value))
  } else {
    lookup.value = { email: value.includes('@') ? value : '', orderNo: value.includes('@') ? '' : value, password: '' }
    void router.push({ name: 'guest-orders' })
  }
}
function toggleDarkMode() {
  dark.value = !dark.value
  document.documentElement.classList.toggle('dark', dark.value)
  localStorage.setItem('dj_theme', dark.value ? 'dark' : 'light')
}
function toggleLangDropdown(event: MouseEvent) { event.stopPropagation(); langOpen.value = !langOpen.value }
function changeLanguage(locale: string) { app.setLocale(locale === 'en' ? 'en-US' : locale); langOpen.value = false }
function dismissLanguage(event: MouseEvent) {
  if (!(event.target instanceof Element) || !event.target.closest('#langDropdownPanel, #langDropdownBtn')) langOpen.value = false
}
function shortcut(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return
  event.preventDefault()
  const field = document.querySelector<HTMLInputElement>(window.matchMedia('(min-width:640px)').matches ? '#navSearchInput' : '#mobileNavSearchInput')
  field?.focus()
}
let wasDark = false
onMounted(() => {
  wasDark = document.documentElement.classList.contains('dark')
  const saved = localStorage.getItem('dj_theme')
  dark.value = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.toggle('dark', dark.value)
  document.addEventListener('keydown', shortcut)
  document.addEventListener('click', dismissLanguage)
})
watch(() => route.name, name => {
  if (catalog.value || name === 'product-detail') void loadCategories()
}, { immediate: true })
onUnmounted(() => {
  document.removeEventListener('keydown', shortcut)
  document.removeEventListener('click', dismissLanguage)
  document.documentElement.classList.toggle('dark', wasDark)
})
watch(() => route.fullPath, () => {
  if (drawerType.value !== 'category' || route.name !== 'category-products' || !selectedHasChildren.value) closeLeftDrawer()
  productQuery.value = String(route.query.q ?? '')
})
</script>

<style>
@media (max-width: 639px) {
  .ledger-blog-brand {
    flex-shrink: 1;
    min-width: 0;
  }
  .ledger-blog-brand > div {
    display: block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
