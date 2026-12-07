<template>
<div class="max-w-[820px] mx-auto px-4 sm:px-6 py-6 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h1 class="text-lg font-extrabold text-[#0B0D12] dark:text-white">{{ $t('guestOrders.title') }}</h1>
            <span class="text-xs text-[#64748B]">{{ $t('ledger.lookupHint') }}</span>
          </div>

          <form @submit.prevent="executeGuestLookup()" class="bento-panel p-5 space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input id="glEmail" v-model="email" type="email" required :placeholder="$t('ledger.orderEmail')" class="px-3.5 py-2.5 text-xs rounded-xl border border-[#E6E8EC]" />
              <LedgerPasswordInput id="glPwd" v-model="orderPassword" required :placeholder="$t('ledger.orderPassword')" class="px-3.5 py-2.5 text-xs rounded-xl border border-[#E6E8EC]" />
              <input id="glSn" v-model="orderNo" type="text" :placeholder="$t('ledger.optionalOrderNo')" class="px-3.5 py-2.5 text-xs rounded-xl border border-[#E6E8EC]" />
            </div>
            <button type="submit" :disabled="loading" class="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#FF4F17] hover:bg-[#E8430F] text-white text-xs font-semibold shadow-cta">
              {{ $t('guestOrders.search') }}
            </button>
          </form>

          <div id="guestLookupResults" class="space-y-3"><template v-if="searched && !error && !finalList.length && !orderNo"><div class="bento-panel p-8 text-center text-xs text-[#64748B]">{{ $t('ledger.noOrders') }}</div>
</template><template v-if="error"><div class="bento-panel p-6 text-center text-xs text-rose-500 font-semibold">{{ error }}</div>
</template><template v-if="searched && !error && !finalList.length && Boolean(orderNo)"><div class="bento-panel p-8 text-center text-xs text-[#64748B]">{{ $t('ledger.noMatchingOrder') }}</div>
</template><template v-if="finalList.length"><template v-for="o in finalList" :key="o.order_sn">
        <div class="bento-panel p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F2F5] dark:border-white/10 pb-2.5">
            <span class="font-mono text-xs font-bold text-[#0B0D12] dark:text-white">{{ o.order_sn }}</span>
            <span :class="'px-2 py-0.5 rounded-full text-[11px] font-semibold ' + (o.status === 'completed' ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-amber-50 text-amber-700')">
              {{ o.status === 'completed' ? $t('ledger.orderDelivered') : $t('personalCenter.wallet.rechargeStatus.pending') }}
            </span>
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <div class="font-bold text-[#0B0D12] dark:text-white">{{ o.product_title }}</div>
              <div class="text-[#64748B] mt-0.5">{{ o.sku_name }} × {{ o.qty }} · {{ o.created_at }}</div>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-base font-extrabold tabular-nums">{{ formatMoney(o.amount, o.currency) }}</span>
              <a @click="follow($event)" :href="href('/guest/orders/' + encodeURIComponent(o.order_sn))" class="px-3.5 py-1.5 rounded-full bg-[#0B0D12] dark:bg-white/15 text-white text-xs font-semibold hover:bg-[#FF4F17]">
                {{ $t('common.viewDetails') }}
              </a>
            </div>
          </div>
        </div>
      </template>
</template></div>
        </div>
</template>

<script setup lang="ts">
import LedgerPasswordInput from './components/LedgerPasswordInput.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useGuestOrders } from '../../composables/useGuestOrders'
import { useLedger, useLedgerState } from './ledgerContext'
const { href, follow, formatOrder, formatMoney } = useLedger()
const { lookup, takeLookup } = useLedgerState()
const { email, orderPassword, orderNo, handleSearch, orders, error, loading } = useGuestOrders({ autoLoad: false })
const searched = ref(false)
const finalList = computed(() => orders.value.map(order => formatOrder(order)))
async function executeGuestLookup() {
  if (loading.value) return
  await handleSearch()
  searched.value = true
}
function consumeLookup() {
  const pending = takeLookup()
  if (!pending) return
  email.value = pending.email
  orderPassword.value = pending.password
  orderNo.value = pending.orderNo
  if (email.value && orderPassword.value) void executeGuestLookup()
}
onMounted(consumeLookup)
watch(lookup, next => { if (next) consumeLookup() })
</script>

<style>
</style>
