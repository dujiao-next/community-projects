import { productAPI } from '../../api/product'
import { useAppStore } from '../../stores/app'
import { useUserAuthStore } from '../../stores/userAuth'

export const PAGE_SIZE = 20
const SORT_BATCH = 300
interface Query { category?: number; search?: string; auto: boolean; sorted: boolean; page: number }
type Page = Awaited<ReturnType<typeof productAPI.list>>['data']
interface Entry { data?: Page; time: number; pending?: Promise<Page> }
const pages = new Map<string, Entry>()
export function catalogScope() {
  const app = useAppStore(), auth = useUserAuthStore()
  return JSON.stringify([app.locale, app.config?.tenant?.host, auth.isAuthenticated, auth.user?.id, auth.user?.member_level_id])
}

export function catalogRequest(query: Query) {
  const key = JSON.stringify([catalogScope(), query.category || 0, query.search || '', query.auto, query.sorted, query.page])
  const entry: Entry = pages.get(key) ?? { time: 0 }
  pages.delete(key)
  pages.set(key, entry)
  if (pages.size > 20) pages.delete(pages.keys().next().value!)
  const age = Date.now() - entry.time
  const previous = age < 60_000 ? entry.data : undefined
  if (previous && age < 8_000) return { previous, result: Promise.resolve(previous) }
  if (!entry.pending) {
    const params = { category_id: query.category || undefined, search: query.search || undefined,
      auto_only: query.auto ? 1 : undefined, sold_out_last: 1, view: 'ledger-cards',
      page_size: query.sorted ? SORT_BATCH : PAGE_SIZE }
    const request = async () => {
      const first = (await productAPI.list({ ...params, page: query.page })).data
      if (!query.sorted || first.pagination.total_page <= 1) return first
      const items = [...first.data]
      for (let page = 2; page <= first.pagination.total_page; page += 2) {
        const batch = Array.from({ length: Math.min(2, first.pagination.total_page - page + 1) }, (_, i) => page + i)
        const responses = await Promise.all(batch.map(page => productAPI.list({ ...params, page })))
        for (const response of responses) items.push(...response.data.data)
      }
      return { ...first, data: items }
    }
    entry.pending = request().then(data => {
      entry.data = data
      entry.time = Date.now()
      return data
    }).finally(() => { entry.pending = undefined })
  }
  return { previous, result: entry.pending }
}

export function pageNumber(input: unknown) {
  const value = Number(input)
  return Number.isSafeInteger(value) && value > 0 ? value : 1
}
export function validSort(value: unknown) {
  return ['price-asc', 'price-desc', 'stock'].includes(String(value)) ? String(value) : 'default'
}
export function prefetchCatalog(query: Record<string, unknown>) {
  const sorted = validSort(query.sort) !== 'default'
  void catalogRequest({ search: String(query.q || '').trim(), auto: query.auto === '1',
    sorted, page: sorted ? 1 : pageNumber(query.page) }).result.catch(() => {})
}
