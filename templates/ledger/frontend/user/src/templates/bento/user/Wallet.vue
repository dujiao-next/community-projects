<template>
<div class="space-y-4">
            <div class="bento-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div class="text-xs text-[#64748B]">{{ $t('ledger.walletAvailable') }}</div>
                <div class="text-3xl font-extrabold font-mono tabular-nums mt-1">{{ formatMoney(currentUser.balance) }}</div>
              </div>
              <form @submit.prevent="handleWalletRecharge()" class="flex items-center gap-2">
                <input id="rechargeAmt" v-model="amountInput" type="number" min="1" step="1" class="w-28 px-3 py-2 text-xs font-mono rounded-xl border border-[#E6E8EC]" />
                <button type="submit" :disabled="saving" class="px-5 py-2 rounded-full bg-[#FF4F17] text-white text-xs font-semibold shadow-cta">{{ $t('ledger.recharge') }}</button>
              </form>
            </div>
            <div class="bento-panel overflow-hidden">
              <div class="px-5 py-3.5 border-b border-[#F0F2F5] dark:border-white/10 text-xs font-bold">{{ $t('ledger.walletRecords') }}</div>
              <div class="divide-y divide-[#F0F2F5] dark:divide-white/10 text-xs">
                <template v-for="l in currentUser.walletLogs" :key="l.id">
                  <div class="px-5 py-3 flex items-center justify-between gap-2">
                    <div>
                      <div class="font-bold">{{ l.type }} · {{ l.note }}</div>
                      <div class="text-[11px] text-[#64748B] font-mono">{{ l.id }} · {{ l.time }}</div>
                    </div>
                    <div class="text-right">
                      <div :class="'font-mono font-bold ' + (l.amount >= 0 ? 'text-emerald-600' : '')">{{ l.amount >= 0 ? '+' : '' }}{{ formatMoney(l.amount) }}</div>
                      <div class="text-[10px] text-[#64748B]">{{ l.status }}</div>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { walletAPI } from '../../../api'
import { useLedgerAccount } from './useLedgerAccount'
import { amountToCents } from '../../../utils/money'
const { currentUser, formatMoney, router, toast, t, displayError } = useLedgerAccount({ wallet: true })
const amountInput = ref(50)
const saving = ref(false)
async function handleWalletRecharge() {
  const amount = String(amountInput.value)
  if ((amountToCents(amount) ?? 0) <= 0 || saving.value) return
  saving.value = true
  try {
    const { data } = await walletAPI.getPaymentChannels(amount)
    const channels = data.data?.channels ?? data.data ?? []
    if (!Array.isArray(channels) || !channels.length) { toast.error(t('noChannels')); return }
    const selected = channels.length === 1 ? channels[0] : channels[Number(window.prompt(
      t('chooseRechargeChannel') + '\n' + channels.map((channel, index) => (index+1) + '. ' + (channel.name || channel.channel_type)).join('\n')
    )) - 1]
    if (!selected) return
    const { data: result } = await walletAPI.recharge({ amount, channel_id: selected.id })
    const number = result.data?.recharge?.recharge_no || result.data?.recharge_no
    if (number) await router.push({ name: 'recharge-order-detail', params: { recharge_no: number } })
  } catch (error) { displayError(error) }
  finally { saving.value = false }
}
</script>

<style>
</style>
