<template>
  <PaymentResult v-if="showFinal" :order-no="orderNo" :guest="guest" :is-success="paid" :delivered="delivered" />
  <PendingPayment
    v-else-if="order && showPayLink && !showQRCode && !hasCryptoPaymentDetails"
    :order-no="orderNo" :amount="bentoAmount" :currency="order.currency ?? ''"
    :channel="resultChannelName" :countdown="countdownText" :open-label="$t('payment.openPayLink')" can-open
    @open="handleOpenPayLink" @refresh="handleRefresh" @leave="openOrder"
  />
  <StandardPayment v-else-if="!loading" :payment="payment" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import StandardPayment from '../../views/Payment.vue'
import { usePayment } from '../../composables/usePayment'
import { useBentoNavigation } from './useBentoNavigation'
import PendingPayment from './PendingPayment.vue'
import PaymentResult from './PaymentResult.vue'

const route = useRoute()
const navTo = useBentoNavigation()
const payment = usePayment()
const { order, loading, showPayLink, showQRCode, hasCryptoPaymentDetails, orderExpired, orderCanceled,
  payableAmountDisplay, resultChannelName, countdownText, handleOpenPayLink, handleRefresh } = payment
const orderNo = computed(() => String(order.value?.order_no || route.query.order_no || ''))
const bentoAmount = computed(() => payableAmountDisplay.value.endsWith(' CNY') ? '¥' + payableAmountDisplay.value.slice(0, -4) : payableAmountDisplay.value)
const guest = computed(() => route.query.guest === '1')
const delivered = computed(() => ['delivered', 'completed'].includes(order.value?.status ?? ''))
const paid = computed(() => delivered.value || ['paid', 'fulfilling', 'partially_delivered'].includes(order.value?.status ?? ''))
const showFinal = computed(() => Boolean(order.value) && (paid.value || orderCanceled.value || orderExpired.value))
const openOrder = () => navTo('order-detail', { orderNo: orderNo.value, guest: guest.value })
</script>
