<template>
<div class="max-w-[520px] mx-auto px-4 py-16 text-center space-y-3">
          <div class="text-4xl font-extrabold font-mono text-[#FF4F17]">404</div>
          <p class="text-sm text-[#64748B]">{{ $t('ledger.pageNotFound') }}</p>
          <a @click="follow($event)" :href="href('/')" class="inline-block px-5 py-2 rounded-full bg-[#0B0D12] dark:bg-[#FF4F17] text-white text-xs font-semibold">{{ $t('notFoundPage.backHome') }}</a>
        </div>
</template>

<script setup lang="ts">
import { useLedger } from './ledgerContext'
const { href, follow }=useLedger()
</script>

<style>
</style>
