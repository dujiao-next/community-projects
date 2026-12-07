export function formatBentoPrice(
  amount: unknown,
  currency: string,
  formatPrice: (amount: unknown, currency?: string) => string,
): string {
  const symbol = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : ''
  if (!symbol) return formatPrice(amount, currency)
  const number = formatPrice(amount, '')
  return number === '-' ? number : symbol + number
}
