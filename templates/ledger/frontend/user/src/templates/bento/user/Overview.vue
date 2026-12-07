<template>
<div class="space-y-4">
            <div class="bento-panel p-5 flex flex-wrap items-center justify-between gap-4">
              <div class="flex items-center gap-3.5">
                <div class="w-12 h-12 rounded-2xl bg-[#0B0D12] dark:bg-[#FF4F17] text-white flex items-center justify-center text-lg font-extrabold">
                  {{ currentUser.nickname.slice(0, 1) }}
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h2 class="text-base font-extrabold text-[#0B0D12] dark:text-white">{{ currentUser.nickname }}</h2>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400">{{ currentUser.level }}</span>
                  </div>
                  <p class="text-xs text-[#64748B] font-mono mt-0.5">{{ currentUser.email }}</p>
                </div>
              </div>
              <a @click="follow($event)" :href="href('/me/wallet')" class="px-4 py-2 rounded-full bg-[#FF4F17] text-white text-xs font-semibold shadow-cta">{{ $t('bento.prototype.walletMenu') }}</a>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div class="bento-panel p-4"><div class="text-[11px] text-[#64748B]">{{ $t('ledger.walletBalance') }}</div><div class="mt-1 text-xl font-extrabold font-mono tabular-nums">{{ formatMoney(currentUser.balance) }}</div></div>
              <div class="bento-panel p-4"><div class="text-[11px] text-[#64748B]">{{ $t('ledger.pastOrders') }}</div><div class="mt-1 text-xl font-extrabold font-mono tabular-nums">{{ myOrders.length }}</div></div>
              <div class="bento-panel p-4"><div class="text-[11px] text-[#64748B]">{{ $t('personalCenter.memberLevel.spendProgress') }}</div><div class="mt-1 text-xl font-extrabold font-mono tabular-nums">{{ formatMoney(currentUser.totalSpent) }}</div></div>
              <div class="bento-panel p-4"><div class="text-[11px] text-[#64748B]">{{ $t('ledger.availableCommission') }}</div><div class="mt-1 text-xl font-extrabold font-mono tabular-nums text-emerald-600">{{ formatMoney(currentUser.commissionBalance) }}</div></div>
            </div>

            <div class="bento-panel p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-[#0B0D12] dark:text-white">{{ $t('ledger.activity') }}</h3>
                <a @click="follow($event)" :href="href('/me/orders')" class="text-xs text-[#FF4F17] hover:underline">{{ $t('ledger.viewAllOrders') }} <ArrowRight :size="12" class="inline-block align-middle" aria-hidden="true" /></a>
              </div>
              <div class="divide-y divide-[#F0F2F5] dark:divide-white/10 text-xs">
                <template v-for="l in currentUser.walletLogs.slice(0, 3)" :key="l.id">
                  <div class="py-2.5 flex items-center justify-between">
                    <div><span class="font-bold">{{ l.type }}</span> · <span class="text-[#64748B]">{{ l.note }}</span></div>
                    <span :class="'font-mono font-bold ' + (l.amount >= 0 ? 'text-emerald-600' : '')">{{ l.amount >= 0 ? '+' : '' }}{{ formatMoney(l.amount) }}</span>
                  </div>
                </template>
              </div>
            </div>
          </div>
</template>

<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useLedgerAccount } from './useLedgerAccount'
const { href, follow, currentUser, myOrders, formatMoney } = useLedgerAccount({ orders: true, wallet: true, affiliate: true })
</script>

<style>
</style>
