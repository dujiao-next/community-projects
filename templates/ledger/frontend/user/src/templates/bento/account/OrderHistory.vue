<template>

            <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-6 shadow-bento space-y-5">
              <div class="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
                <h2 class="text-base font-bold text-[#0B0D12]">{{ $t('bento.prototype.orderHistory') }}</h2>
                <span class="text-xs text-[#64748B]">{{ $t('bento.prototype.countPrefix') }} {{ orders.length }} {{ $t('bento.prototype.transactionCountSuffix') }}</span>
              </div>

              <div class="space-y-3">
                <template v-for="o in orders" :key="o.order_no">
                  <div class="rounded-xl border border-[#E6E8EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#0B0D12] transition-colors">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-mono text-xs font-bold text-[#0B0D12]">{{ o.order_no }}</span>
                        <span :class="'text-[10px] px-2 py-0.5 rounded font-mono ' + (o.status==='completed'?'bg-emerald-50 text-emerald-600':'bg-amber-50 text-amber-600')">
                          {{ orderStatusLabel(t, o.status) }}
                        </span>
                      </div>
                      <div class="text-xs text-[#64748B] mt-1">{{ getLocalizedText(o.items?.[0]?.title) }}</div>
                      <div class="text-[11px] text-[#94A3B8] font-mono">{{ dateText(o.created_at) }}</div>
                    </div>
                    <div class="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E6E8EC]">
                      <span class="font-mono font-bold text-[#FF4F17] text-sm">{{ formatBentoPrice(o.total_amount, o.currency, formatPrice) }}</span>
                      <button @click="navTo('order-detail', {orderNo: o.order_no})" class="px-3.5 py-1.5 rounded-lg bg-[#0B0D12] text-white text-xs font-bold hover:bg-[#FF4F17]">
                        {{ $t('common.viewDetails') }}
                      </button>
                    </div>
                  </div>
                </template>
              </div>
            </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { userOrderAPI } from '../../../api'
import { useLocalized } from '../../../composables/useProduct'
import { toast } from '../../../composables/useToast'
import { orderStatusLabel } from '../../../utils/status'
import { formatBentoPrice } from '../formatBentoPrice'
import { useBentoNavigation } from '../useBentoNavigation'
const { t } = useI18n()
const navTo = useBentoNavigation()
const { formatPrice, getLocalizedText } = useLocalized()
interface AccountOrder {
  order_no: string
  status: string
  total_amount: string
  currency: string
  created_at?: string
  items?: { title?: Record<string, string> }[]
}
const orders = ref<AccountOrder[]>([])
onMounted(async () => {
  try {
    let lastPage = 1
    for (let page = 1; page <= lastPage; page++) {
      const { data } = await userOrderAPI.list({ page, page_size: 100 })
      orders.value.push(...(Array.isArray(data.data) ? data.data : []))
      lastPage = data.pagination?.total_page ?? 1
    }
  } catch { toast.error(t('bento.prototype.ordersUnavailable')) }
})
function dateText(raw?: string) { return raw ? new Date(raw).toLocaleString() : '—' }
</script>
