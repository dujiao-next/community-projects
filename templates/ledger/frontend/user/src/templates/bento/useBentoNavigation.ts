import { inject, type InjectionKey } from 'vue'
import { useRouter, type RouteLocationRaw } from 'vue-router'

export type AccountTab = 'profile' | 'orders' | 'wallet' | 'security'
export type DrawerType = 'categories' | 'account'
export const bentoDrawerKey: InjectionKey<{
  openDrawer: (type: DrawerType, key: string) => void
}> = Symbol('Bento drawer')

export function useBentoDrawer() {
  const state = inject(bentoDrawerKey)
  if (!state) throw new Error('Bento layout is required')
  return state
}

type Navigation = {
  home: undefined
  category: { catId: string }
  search: { keyword: string }
  'product-detail': { id: string }
  cart: undefined
  checkout: undefined
  'order-query': { results: boolean } | undefined
  'order-detail': { orderNo: string; guest?: boolean }
  'waiting-pay': { orderNo: string; guest?: boolean }
  login: undefined
  register: undefined
  'user-center': { tab: AccountTab; standard?: boolean }
}

export function useBentoNavigation() {
  const router = useRouter()
  const targets: { [K in keyof Navigation]: (params: Navigation[K]) => RouteLocationRaw } = {
    home: () => ({ name: 'home' }),
    category: ({ catId }) => catId ? { name: 'category-products', params: { slug: catId } } : { name: 'home' },
    search: ({ keyword }) => ({ name: 'products', query: { q: keyword } }),
    'product-detail': ({ id }) => ({ name: 'product-detail', params: { slug: id } }),
    cart: () => ({ name: 'cart' }),
    checkout: () => ({ name: 'checkout' }),
    'order-query': params => ({ name: 'guest-orders', query: params?.results ? { results: '1' } : {} }),
    'order-detail': ({ orderNo, guest }) => ({
      name: guest ? 'guest-order-detail' : 'order-detail',
      params: { order_no: orderNo },
    }),
    'waiting-pay': ({ orderNo, guest }) => ({ name: 'payment', query: { order_no: orderNo, guest: guest ? '1' : undefined } }),
    login: () => ({ name: 'user-login' }),
    register: () => ({ name: 'user-register' }),
    'user-center': ({ tab, standard }) => ({ name: 'personal-center-' + tab, query: standard ? { standard: '1' } : {} }),
  }
  return <K extends keyof Navigation>(page: K, ...args: undefined extends Navigation[K] ? [Navigation[K]?] : [Navigation[K]]) => {
    void router.push(targets[page](args[0] as Navigation[K]))
  }
}
