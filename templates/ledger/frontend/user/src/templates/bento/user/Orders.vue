<template>
<div class="bento-panel overflow-hidden">
            <div class="px-5 py-4 border-b border-[#F0F2F5] dark:border-white/10 flex items-center justify-between">
              <h2 class="text-sm font-extrabold text-[#0B0D12] dark:text-white">{{ $t('ledger.orderHistory') }}{{ myOrders.length }})</h2>
            </div>
            <div class="divide-y divide-[#F0F2F5] dark:divide-white/10">
              <template v-for="o in myOrders" :key="o.order_sn">
                <div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div class="min-w-0 space-y-1 sm:flex-1">
                    <div class="flex items-center gap-2">
                      <span class="font-mono font-bold">{{ o.order_sn }}</span>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">{{ orderStatusLabel(translate, o.rawStatus) }}</span>
                    </div>
                    <div :title="o.product_title" class="line-clamp-2 [overflow-wrap:anywhere] sm:line-clamp-1 font-bold text-sm text-[#0B0D12] dark:text-white">{{ o.product_title }}</div>
                    <div class="[overflow-wrap:anywhere] text-[#64748B]">{{ o.sku_name }} × {{ o.qty }} · {{ o.created_at }}</div>
                  </div>
                  <div class="flex shrink-0 items-center gap-3 whitespace-nowrap">
                    <span class="text-base font-extrabold tabular-nums">{{ formatMoney(o.amount, o.currency) }}</span>
                    <a @click="follow($event)" :href="href('/orders/' + (o.order_sn))" class="px-3.5 py-1.5 rounded-full bg-[#0B0D12] dark:bg-white/15 text-white font-semibold hover:bg-[#FF4F17]">{{ $t('orderDetail.title') }}</a>
                  </div>
                </div>
              </template>
            </div>
          </div>
</template>

<script setup lang="ts">
import { useLedgerAccount } from './useLedgerAccount'
import { orderStatusLabel } from '../../../utils/status'
const { href, follow, myOrders, formatMoney, translate } = useLedgerAccount({ orders: true })
</script>

<style>
</style>
