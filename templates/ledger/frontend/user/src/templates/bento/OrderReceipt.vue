<template>

        <div class="max-w-3xl mx-auto space-y-6">
          <div class="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
            <div>
              <div class="text-xs text-[#64748B] mb-1">{{ $t('bento.prototype.receiptTitle') }}</div>
              <h1 class="text-xl font-bold font-mono">{{ ord.orderNo }}</h1>
            </div>
            <button @click="navTo('order-query')" class="text-xs font-semibold px-3 py-1.5 rounded-full border border-[#E6E8EC] bg-white">
              {{ $t('bento.prototype.backToLookup') }}
            </button>
          </div>

          <!-- 核心资产卡密区 (曜石黑高价值质感) -->
          <div class="rounded-[18px] border border-[#111318] bg-[#111318] text-white p-6 shadow-obsidian space-y-4 relative overflow-hidden">
            <div class="obsidian-sheen absolute inset-0 pointer-events-none"></div>
            
            <div class="flex items-center justify-between pb-3 border-b border-white/10">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-[#FF4F17]"></span>
                <span class="text-xs font-bold uppercase tracking-wider">{{ $t('bento.prototype.deliveredCodes') }}</span>
              </div>
              <span class="text-[10px] text-emerald-400 font-mono">{{ ord.status }}</span>
            </div>

            <div class="space-y-2">
              <div class="text-xs text-slate-300 font-semibold">{{ ord.title }}</div>
              <div class="relative">
                <pre id="card-content-box" class="w-full p-4 rounded-xl bg-[#0B0D12] border border-white/10 text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed">{{ ord.cardContent }}</pre>
                <button
                  @click="emit('copy')" :disabled="!ord.cardContent"
                  id="btn-copy-card"
                  class="absolute top-2.5 right-2.5 px-3 py-1 bg-white/10 hover:bg-[#FF4F17] text-white text-[11px] rounded-lg font-semibold transition-all active:scale-95"
                >
                  {{ $t('bento.prototype.copyCodes') }}
                </button>
              </div>
            </div>
          </div>

          <!-- 账单 Ledger 清单 -->
          <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-6 shadow-bento space-y-4 text-xs">
            <h3 class="font-bold uppercase tracking-wider text-[#64748B]">{{ $t('bento.prototype.invoiceSummary') }}</h3>
            <div class="divide-y divide-[#E6E8EC]">
              <div class="py-2.5 flex justify-between">
                <span class="text-[#64748B]">{{ $t('bento.prototype.productConfiguration') }}</span>
                <span class="font-bold text-[#0B0D12]">{{ ord.title }} ({{ ord.spec }})</span>
              </div>
              <div class="py-2.5 flex justify-between">
                <span class="text-[#64748B]">{{ $t('bento.prototype.orderEmail') }}</span>
                <span class="font-mono text-[#0B0D12]">{{ ord.email }}</span>
              </div>
              <div class="py-2.5 flex justify-between">
                <span class="text-[#64748B]">{{ $t('personalCenter.wallet.channelLabel') }}</span>
                <span class="font-bold text-[#0B0D12]">{{ ord.payMethod }}</span>
              </div>
              <div class="py-2.5 flex justify-between">
                <span class="text-[#64748B]">{{ $t('bento.prototype.orderedAt') }}</span>
                <span class="font-mono text-[#0B0D12]">{{ ord.createdAt }}</span>
              </div>
              <div class="pt-3 flex justify-between items-baseline">
                <span class="text-sm font-bold text-[#0B0D12]">{{ $t('bento.prototype.totalPaid') }}</span>
                <span class="text-xl font-bold font-mono text-[#FF4F17]">{{ ord.totalAmount }}</span>
              </div>
            </div>
          </div>
        </div>
</template>

<script setup lang="ts">
import { useBentoNavigation } from './useBentoNavigation'
const navTo = useBentoNavigation()
export interface Receipt {
  orderNo: string; title: string; spec: string; status: string; email: string;
  payMethod: string; createdAt: string; totalAmount: string; cardContent: string;
}
defineProps<{ ord: Receipt }>()
const emit = defineEmits<{ copy: [] }>()
</script>
