import { buildSkuDisplayTextFromSnapshot } from '../../utils/sku'

export function memberOrderLocation(orderNo: string) {
  const number = orderNo.trim()
  if (number) return { name: 'order-detail', params: { order_no: number } }
  return { name: 'personal-center-orders' }
}

interface LedgerOrderItem {
  title?: Record<string, string>
  quantity?: number
  sku_snapshot?: { sku_code?: string; spec_values?: Record<string, string> }
}
export interface LedgerOrderRow {
  order_no?: string
  total_amount?: string
  currency?: string
  status?: string
  items?: LedgerOrderItem[]
  children?: LedgerOrderRow[]
  fulfillment?: { payload?: string }
  payment?: { channel_name?: string }
  created_at?: string
}

export function toLedgerOrder(order: LedgerOrderRow, localized: (value: unknown) => string, locale: string, defaultSku: string) {
  const items = order.items?.length ? order.items : order.children?.flatMap(child => child.items ?? []) ?? []
  const fulfillments = [order.fulfillment, ...(order.children ?? []).map(child => child.fulfillment)]
  return {
    order_sn: order.order_no ?? '', amount: order.total_amount ?? '', currency: order.currency ?? '',
    status: order.status === 'pending_payment' ? 'pending' :
      ['completed','delivered','partially_delivered','paid','fulfilling'].includes(order.status ?? '') ? 'completed' : 'expired',
    rawStatus: order.status ?? '',
    created_at: order.created_at ? new Date(order.created_at).toLocaleString() : '—',
    product_title: items.map(item => localized(item.title)).filter(Boolean).join(' · ') || '—',
    sku_name: items.map(item => {
      const code = item.sku_snapshot?.sku_code?.trim()
      const fallback = code && !/^(?:P\d+-)?DEFAULT$/i.test(code) ? code : defaultSku
      const text = buildSkuDisplayTextFromSnapshot(item.sku_snapshot, { locale, fallback })
      return text.toUpperCase() === 'DEFAULT' ? defaultSku : text
    }).join(' · ') || '—',
    qty: items.reduce((sum,item) => sum + (item.quantity ?? 0), 0),
    pay_channel: order.payment?.channel_name || '—',
    carmi: fulfillments.map(fulfillment => fulfillment?.payload).filter(Boolean).join('\n'),
  }
}

export function safePaymentQrImageStyle(image: string) {
  if (!/^(?:data:image\/png;base64,[\w+/=]+|https:\/\/[^"'()\s]+)$/i.test(image)) return undefined
  return { backgroundImage: 'url("' + image + '")', backgroundPosition: 'center', backgroundSize: 'contain', backgroundRepeat: 'no-repeat' }
}
