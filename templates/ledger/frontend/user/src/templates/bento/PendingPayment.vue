<template>

        <div class="max-w-xl mx-auto space-y-6">
          <div class="rounded-[18px] border border-[#111318] bg-[#111318] text-white p-6 shadow-obsidian space-y-6 relative overflow-hidden">
            <div class="obsidian-sheen absolute inset-0 pointer-events-none"></div>
            
            <div class="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span class="text-[10px] font-mono text-amber-400">{{ $t('bento.prototype.waitingPayment') }}</span>
                <h1 class="text-lg font-bold text-white">{{ $t('bento.prototype.pendingPaymentTitle') }}</h1>
              </div>
              <span class="text-xs font-mono text-slate-400 font-bold">{{ orderNo }}</span>
            </div>

            <!-- 倒计时与待付金额 -->
            <div class="text-center py-4 space-y-1">
              <div class="text-xs text-slate-400">{{ t('bento.prototype.payAmount', { currency }) }}</div>
              <div class="text-4xl font-black font-mono text-[#FF4F17] tabular-nums">
                {{ amount }}
              </div>
              <div class="text-[11px] text-amber-300 font-mono pt-1">{{ t('bento.prototype.paymentDeadline', { countdown }) }}</div>
            </div>

            <!-- 模拟支付二维码区域 -->
            <div class="bg-white p-4 rounded-2xl w-48 h-48 mx-auto flex flex-col items-center justify-center text-center shadow-lg">
              <div @click="canOpen && emit('open')" :role="canOpen ? 'button' : undefined" :aria-label="openLabel" :tabindex="canOpen ? 0 : undefined" @keydown.enter="canOpen && emit('open')" class="w-36 h-36 bg-[#0B0D12] rounded-xl flex items-center justify-center text-white text-[11px] font-mono p-2">
                {{ t('bento.prototype.openPayment') }}<br>{{ channel }}
              </div>
            </div>

            <!-- 支付行为模拟按钮 (供预览快速流转) -->
            <div class="space-y-2 pt-2">
              <button
                @click="emit('refresh')"
                class="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-cta active:scale-95"
              >
                {{ t('bento.prototype.refreshPayment') }}
              </button>
              <button
                @click="emit('leave')"
                class="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-semibold transition-all"
              >
                {{ t('bento.prototype.returnToOrder') }}
              </button>
            </div>
          </div>
        </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
defineProps<{ orderNo: string; amount: string; channel: string; countdown: string; currency: string; canOpen: boolean; openLabel: string }>()
const emit = defineEmits<{ refresh: []; leave: []; open: [] }>()
</script>
