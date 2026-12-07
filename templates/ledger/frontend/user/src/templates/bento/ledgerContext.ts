import { Banknote, CircleUserRound, Gift, Home, KeyRound, Megaphone, ShieldCheck, ShoppingBag, Wallet } from 'lucide-vue-next'
import { computed, inject, provide, ref, type InjectionKey } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../../stores/app'
import { useUserAuthStore } from '../../stores/userAuth'
import { useToast } from '../../composables/useToast'
import { toLedgerOrder, type LedgerOrderRow } from './ledgerOrders'
import { useLocalized } from '../../composables/useProduct'
import { copyText as copy } from '../../utils/clipboard'
import { formatBentoPrice } from './formatBentoPrice'

const menus = [
  ['overview', '/me', Home, 'overview'],
  ['orders', '/me/orders', ShoppingBag, 'orders'],
  ['wallet', '/me/wallet', Wallet, 'wallet'],
  ['affiliate', '/me/affiliate', Megaphone, 'affiliate'],
  ['reseller', '/reseller', Banknote, 'reseller'],
  ['gift-cards', '/me/gift-cards', Gift, 'giftCard'],
  ['security', '/me/security', ShieldCheck, 'security'],
  ['api', '/me/api', KeyRound, 'api'],
  ['profile', '/me/profile', CircleUserRound, 'profile'],
] as const
type Drawer = 'category' | 'account'
type Lookup = { email: string; password: string; orderNo: string }
const ledgerKey: InjectionKey<ReturnType<typeof createLedgerState>> = Symbol('Ledger layout')
function createLedgerState() {
  const drawerType = ref<Drawer>('category')
  const drawerOpen = ref(false)
  const expandedCatId = ref<number>()
  const lookup = ref<Lookup>()
  function openLeftDrawer(type: Drawer) { drawerType.value = type; drawerOpen.value = true }
  function closeLeftDrawer() { drawerOpen.value = false }
  function takeLookup() {
    const value = lookup.value
    lookup.value = undefined
    return value
  }
  return { drawerType, drawerOpen, expandedCatId, lookup, takeLookup, openLeftDrawer, closeLeftDrawer }
}
export function provideLedger() {
  const state = createLedgerState()
  provide(ledgerKey, state)
  return state
}
export function useLedgerState() {
  const state = inject(ledgerKey)
  if (!state) throw new Error('Ledger layout is required')
  return state
}
export function useLedger() {
  const router = useRouter()
  const route = useRoute()
  const app = useAppStore()
  const auth = useUserAuthStore()
  const { t: translate } = useI18n()
  const storefrontName = computed(() => app.config?.brand?.site_name?.trim() || '')
  const supportTelegram = computed(() => String(app.config?.contact?.telegram || '').trim())
  const { toast, toasts } = useToast()
  const { formatPrice, siteCurrency, getLocalizedText } = useLocalized()
  const t = (key: string) => translate('ledger.' + key)
  const formatOrder = (order: LedgerOrderRow) => toLedgerOrder(order, getLocalizedText, app.locale, translate('productDetail.skuFallback'))
  const formatMoney = (value: unknown, currency = siteCurrency.value) => formatBentoPrice(value, currency, formatPrice)
  const locate = (raw: string) => {
    const path = raw.replace(/^#/, '') || '/'
    if (path === '/login') return '/auth/login'
    if (path === '/register') return '/auth/register'
    if (path.startsWith('/category/')) return '/categories/' + path.slice('/category/'.length)
    return path
  }
  const href = (raw: string) => router.resolve(locate(raw)).href
  const follow = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
    const path = (event.currentTarget as HTMLAnchorElement).getAttribute('href')
    if (!path) return false
    event.preventDefault()
    void router.push(path)
    return true
  }
  const USER_CENTER_MENUS = computed(() => menus.map(([key,route,icon,label]) => ({
    key, route, icon, label: translate('personalCenter.tabs.' + label),
  })))
  const activeMenu = computed(() => USER_CENTER_MENUS.value.find(menu => menu.route === route.path) ?? USER_CENTER_MENUS.value[0]!)
  const goBack = () => router.back()
  function showToast(message: string) { toast.info(message) }
  async function copyText(value: string, message?: string) {
    if (!value) return
    try {
      await copy(value)
      toast.success(message || translate('payment.copied'))
    } catch {
      toast.error(translate('payment.copyFailed'))
    }
  }
  return { router, route, app, auth, storefrontName, supportTelegram, translate, t, toast, toasts, href, follow, goBack, siteCurrency,
    formatOrder, formatMoney, formatPrice, getLocalizedText, USER_CENTER_MENUS, activeMenu, copyText, showToast }
}
