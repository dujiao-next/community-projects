import { computed, onMounted, ref } from 'vue'
import { walletAPI, userOrderAPI, affiliateAPI, type AffiliateDashboardData, type WalletTransactionData } from '../../../api'
import { useUserProfileStore } from '../../../stores/userProfile'
import { useLedger } from '../ledgerContext'
import type { LedgerOrderRow } from '../ledgerOrders'

export function useLedgerAccount(options: { orders?: boolean; wallet?: boolean; affiliate?: boolean } = {}) {
  const ctx = useLedger()
  const profile = useUserProfileStore()
  const orders = ref<LedgerOrderRow[]>([])
  const balance = ref('')
  const logs = ref<WalletTransactionData[]>([])
  const affiliate = ref<AffiliateDashboardData>()
  const displayError = (error: unknown) => ctx.toast.error(error instanceof Error ? error.message : ctx.t('requestFailed'))
  async function loadWallet() {
    const [{ data: account }, { data: transactions }] = await Promise.all([
      walletAPI.account(), walletAPI.transactions({ page: 1, page_size: 100 }),
    ])
    balance.value = account.data?.balance || ''
    logs.value = transactions.data || []
  }
  async function loadAffiliate() {
    const { data } = await affiliateAPI.dashboard()
    affiliate.value = data.data
  }
  async function loadOrders() {
    let pages = 1
    const result: LedgerOrderRow[] = []
    for (let page = 1; page <= pages; page++) {
      const { data } = await userOrderAPI.list({ page, page_size: 100 })
      result.push(...(Array.isArray(data.data) ? data.data : []))
      pages = data.pagination?.total_page ?? 1
    }
    orders.value = result
  }
  onMounted(() => {
    void profile.loadProfile()
    void profile.loadMemberLevels()
    if (options.orders) void loadOrders().catch(displayError)
    if (options.wallet) void loadWallet().catch(displayError)
    if (options.affiliate) void loadAffiliate().catch(displayError)
  })
  const currentUser = computed(() => ({
    nickname: profile.profile?.nickname || ctx.auth.user?.nickname || ctx.auth.user?.email || '',
    email: profile.profile?.email || ctx.auth.user?.email || '',
    level: ctx.getLocalizedText(profile.currentLevel?.name) || '—',
    balance: balance.value,
    totalSpent: profile.profile?.total_spent ?? '',
    commissionBalance: affiliate.value?.available_commission ?? '',
    walletLogs: logs.value.map(row => ({
      id: row.id, type: ctx.translate('personalCenter.wallet.types.' + row.type, row.type || '—'), note: row.remark, time: new Date(row.created_at).toLocaleString(),
      amount: (row.direction === 'out' ? -1 : 1) * Math.abs(Number(row.amount)), status: '—',
    })),
  }))
  const myOrders = computed(() => orders.value.map(ctx.formatOrder))
  return { ...ctx, profile, currentUser, myOrders, affiliate, loadAffiliate, loadWallet, displayError }
}
