<template>
<!-- 手机端彻底隐藏 hidden lg:block，不留任何空白占位 -->
        <aside class="hidden lg:block w-[280px] shrink-0 sticky top-[84px]">
          <div class="relative overflow-hidden bg-[#111318] text-white rounded-[18px] border border-white/10 shadow-obsidian p-5 space-y-4">
            <div class="obsidian-sheen absolute inset-x-0 top-0 h-24 pointer-events-none"></div>
            <div class="relative z-10 space-y-4">
              <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#FF4F17]/90">
                <h2 class="text-[15px] font-bold tracking-tight text-white">{{ t('quickLookup') }}</h2>
                <span class="inline-flex items-center gap-1.5 text-emerald-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  ONLINE
                </span>
              </div>

              <p class="text-[11px] text-slate-400">{{ t(auth.isAuthenticated ? 'memberLookupSub' : 'lookupSub') }}</p>

              <form @submit.prevent="handleDesktopLookupSubmit()" class="space-y-2.5">
                <input
                  v-if="!auth.isAuthenticated"
                  id="dockEmail" v-model="email"
                  type="email"
                  required
                  :placeholder="$t('ledger.orderEmail')"
                  class="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.06] border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF4F17]/60"
                />
                <LedgerPasswordInput
                  v-if="!auth.isAuthenticated"
                  id="dockPwd" v-model="password"
                  required
                  :placeholder="$t('ledger.orderPassword')"
                  class="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.06] border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF4F17]/60"
                />
                <input
                  id="dockSn" v-model="orderNo"
                  type="text"
                  :placeholder="$t('ledger.lookupExactNumber')"
                  class="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.06] border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF4F17]/60"
                />
                <button
                  type="submit"
                  class="w-full py-2.5 rounded-xl bg-[#FF4F17] hover:bg-[#FF6333] text-white text-xs font-semibold shadow-cta transition-all active:scale-95"
                >
                  {{ t('lookupNow') }}
                </button>
              </form>

              <div class="border-t border-white/10 pt-4 space-y-2.5">
                <h3 class="text-xs font-bold text-white">{{ t('guarantees') }}</h3>
                <ul class="space-y-2 text-xs text-slate-300">
                  <li class="flex items-center gap-2"><span class="text-emerald-400"><Zap :size="14" class="inline-block align-middle" aria-hidden="true" /></span><span>{{ $t('bento.guarantees.instant') }}</span></li>
                  <li class="flex items-center gap-2"><span class="text-sky-400"><ShieldCheck :size="14" class="inline-block align-middle" aria-hidden="true" /></span><span>{{ $t('bento.guarantees.warranty') }}</span></li>
                  <li v-if="supportTelegram" class="flex items-center gap-2">
                    <span class="text-[#FF4F17]"><Send :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
                    <button @click="copyText(supportTelegram)" type="button"  class="hover:text-white underline decoration-white/20 underline-offset-2">
                      Telegram {{ supportTelegram }}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </aside>
</template>

<script setup lang="ts">
import LedgerPasswordInput from './LedgerPasswordInput.vue'
import { Send, ShieldCheck, Zap } from 'lucide-vue-next'
import { ref } from 'vue'
import { memberOrderLocation } from '../ledgerOrders'
import { useLedger, useLedgerState } from '../ledgerContext'
const { auth, router, route, t, supportTelegram, copyText } = useLedger()
const { lookup } = useLedgerState()
const email = ref('')
const password = ref('')
const orderNo = ref('')
function handleDesktopLookupSubmit() {
  if (auth.isAuthenticated) {
    void router.push(memberOrderLocation(orderNo.value))
    return
  }
  lookup.value = { email: email.value.trim(), password: password.value, orderNo: orderNo.value.trim() }
  if (route.name !== 'guest-orders') void router.push({ name: 'guest-orders' })
}
</script>

<style>
</style>
