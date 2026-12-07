import { CircleUserRound, ShieldCheck, ShoppingBag, Wallet } from 'lucide-vue-next'
import { computed, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import type { AccountTab } from './useBentoNavigation'

export function useBentoAccountMenu() {
  const { t } = useI18n()
  const entries: { key: AccountTab; label: string; icon: Component }[] = [
    { key: 'profile', label: 'personalCenter.tabs.profile', icon: CircleUserRound },
    { key: 'orders', label: 'personalCenter.tabs.orders', icon: ShoppingBag },
    { key: 'wallet', label: 'bento.thaw.walletMenu', icon: Wallet },
    { key: 'security', label: 'personalCenter.tabs.security', icon: ShieldCheck },
  ]
  return { menus: computed(() => entries.map(item => ({ ...item, name: t(item.label) }))) }
}
