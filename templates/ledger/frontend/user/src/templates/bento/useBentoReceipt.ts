import { computed } from 'vue'
import type { useOrderDetail } from '../../composables/useOrderDetail'
import { useLocalized } from '../../composables/useProduct'
import { formatBentoPrice } from './formatBentoPrice'
import type { Receipt } from './OrderReceipt.vue'

type OrderDetail = Pick<ReturnType<typeof useOrderDetail>,
  'order' | 'formatDate' | 'statusLabel' | 'fulfillmentDeliveryLines' | 'handleCopyFulfillment'>

export function useBentoReceipt(detail: OrderDetail) {
  const { getLocalizedText, formatPrice } = useLocalized()
  const fulfillment = computed(() => detail.order.value?.fulfillment)
  const receipt = computed<Receipt | undefined>(() => {
    const order = detail.order.value
    if (!order || !fulfillment.value || order.items?.length !== 1 || order.children?.length ||
        !['delivered', 'completed'].includes(order.status) || fulfillment.value.payload_line_count > 100) return
    // Keep shipments that need download or additional receipt sections on the existing details view.
    const lines = detail.fulfillmentDeliveryLines(fulfillment.value)
    const content = lines.length ? lines.join('\n') : fulfillment.value.payload
    if (!content) return
    const item = order.items[0]
    return {
      orderNo: order.order_no,
      title: getLocalizedText(item.title),
      spec: item.sku_snapshot?.sku_code ?? '—',
      status: detail.statusLabel(order.status),
      email: order.guest_email || order.email || '—',
      payMethod: order.payment?.channel_name || '—',
      createdAt: detail.formatDate(order.created_at),
      totalAmount: formatBentoPrice(order.total_amount, order.currency, formatPrice),
      cardContent: content,
    }
  })
  const copyFulfillment = () => {
    if (receipt.value && fulfillment.value) void detail.handleCopyFulfillment(fulfillment.value)
  }
  return { receipt, copyFulfillment }
}
