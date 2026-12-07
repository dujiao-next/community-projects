<template>

        <div class="max-w-md mx-auto space-y-6 py-6">
          <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-8 shadow-bento text-center space-y-4">
            <div :class="'w-16 h-16 rounded-full mx-auto flex items-center justify-center text-2xl ' + (isSuccess ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600')">
              <component :size="24" class="inline-block align-middle" :is="isSuccess ? Check : X" aria-hidden="true" />
            </div>
            
            <h1 class="text-xl font-bold text-[#0B0D12]">
              {{ isSuccess ? (delivered ? t('bento.prototype.paymentDelivered') : t('bento.prototype.paymentReceived')) : t('bento.prototype.paymentIncomplete') }}
            </h1>
            <p class="text-xs text-[#64748B]">
              {{ isSuccess ? (delivered ? t('bento.prototype.deliveredDetails') : t('bento.prototype.pendingDelivery')) : t('bento.prototype.paymentErrorHelp') }}
            </p>

            <div class="pt-4 border-t border-[#E6E8EC] space-y-2">
              <template v-if="isSuccess">
                <button
                  @click="navTo('order-detail', { orderNo, guest })"
                  class="w-full py-3 rounded-xl bg-[#0B0D12] text-white text-xs font-bold hover:bg-[#FF4F17] transition-all"
                >
                  {{ $t('bento.prototype.showDelivery') }}
                </button>
              </template><template v-else>
                <button
                  @click="navTo('waiting-pay', { orderNo, guest })"
                  class="w-full py-3 rounded-xl bg-[#0B0D12] text-white text-xs font-bold"
                >
                  {{ $t('bento.prototype.tryPaymentAgain') }}
                </button>
              </template>
              <button
                @click="navTo('home')"
                class="w-full py-2.5 rounded-xl border border-[#E6E8EC] text-[#0B0D12] text-xs font-semibold hover:bg-[#F1F3F5]"
              >
                {{ $t('bento.prototype.backToStore') }}
              </button>
            </div>
          </div>
        </div>
</template>

<script setup lang="ts">
import { Check, X } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useBentoNavigation } from './useBentoNavigation'
const { t } = useI18n()
const navTo = useBentoNavigation()
defineProps<{ orderNo: string; isSuccess: boolean; guest: boolean; delivered: boolean }>()
</script>
