<template>
<div class="max-w-[780px] mx-auto px-4 sm:px-6 py-8 space-y-4">
          <a @click="follow($event)" :href="href('/')" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E6E8EC] dark:border-white/10 bg-white dark:bg-[#151821] text-xs font-semibold"><ArrowLeft :size="12" class="inline-block align-middle" aria-hidden="true" /> {{ $t('ledger.homeBack') }}</a>
          <div class="bento-panel p-6 sm:p-8 space-y-3">
            <h1 class="text-lg font-extrabold">{{ isTerms ? $t('ledger.terms') : $t('ledger.privacy') }}</h1>
            <p v-if="content" v-html="content" class="text-xs sm:text-sm text-[#64748B] leading-relaxed"></p>
            <p v-else class="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              <template v-if="isTerms">{{ $t('ledger.termsOne') }}<br/><br/>{{ $t('ledger.termsTwo') }}</template><template v-else>{{ $t('ledger.privacyOne') }}<br/><br/>{{ $t('ledger.privacyTwo') }}</template>
            </p>
          </div>
        </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import { useLedger } from './ledgerContext'
import { useLegal } from '../../composables/useLegal'
const { href, follow }=useLedger()
const isTerms=false
const { content }=useLegal(()=>isTerms?'terms':'privacy')
</script>

<style>
</style>
