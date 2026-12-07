<template>
  <OrderReceipt v-if="receipt" :ord="receipt" @copy="copyFulfillment" />
  <StandardGuestOrderDetail v-else-if="!detail.loading.value" :detail="detail" />
</template>

<script setup lang="ts">
import StandardGuestOrderDetail from '../../views/GuestOrderDetail.vue'
import OrderReceipt from './OrderReceipt.vue'
import { useGuestOrderDetail } from '../../composables/useGuestOrderDetail'
import { useBentoReceipt } from './useBentoReceipt'
const detail = useGuestOrderDetail()
const { receipt, copyFulfillment } = useBentoReceipt(detail)
</script>
