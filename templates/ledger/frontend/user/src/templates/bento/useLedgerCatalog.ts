import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { catalogRequest, catalogScope, pageNumber, validSort, PAGE_SIZE as CATALOG_PAGE_SIZE } from './catalogRequests'
import { resetListScrollSignal, resolveListScrollSignal } from '../../utils/listScrollSignal'
import { useProductLabels } from '../../composables/useProduct'
import { useBentoCategories } from './catalogCategories'
import { useLedger } from './ledgerContext'
import { buildCategoryGroups, normalizeCategoryParentId, type PublicCategory } from '../../utils/category'
import { amountToCents } from '../../utils/money'


interface StoreProduct {
  id: number
  slug: string
  title?: unknown
  description?: unknown
  images?: string[] | { images: string[] } | null
  category_id?: number
  category?: PublicCategory
  fulfillment_type: string
  price_amount: string
  stock_status?: string
  manual_stock_available?: number
  auto_stock_available?: number
}
function cleanProductText(value: string) {
  if (!/[<&]/.test(value)) return value.trim()
  const template = document.createElement('template')
  template.innerHTML = value
  return template.content.textContent?.trim() || ''
}
export function useLedgerCategories(state = useBentoCategories()) {
  const { getLocalizedText } = useLedger()
  const make = (category: PublicCategory) => ({
    id: category.id,
    slug: category.slug ?? '',
    name: getLocalizedText(category.name) || category.slug || '',
    icon: category.icon ?? '',
    count: Number(state.productCounts.value[category.id] ?? 0),
  })
  const categories = computed(() => buildCategoryGroups(state.categories.value).map(group => ({
    ...make(group), children: group.children.map(make),
  })))
  return { ...state, categories }
}
export function useLedgerCatalog() {
  const { route, router, t, getLocalizedText, toast } = useLedger()
  const { categories, categoriesReady } = useLedgerCategories()
  const labels = useProductLabels()
  const raw = shallowRef<StoreProduct[]>([])
  const total = ref(0)
  const loading = ref(true)
  const activeSlug = computed(() => typeof route.params.slug === 'string' ? route.params.slug : '')
  const category = computed(() => categories.value.flatMap(group => [group, ...group.children]).find(cat => cat.slug === activeSlug.value))
  const searchKeyword = computed(() => String(route.query.q || '').trim())
  const currentCatLabel = computed(() => category.value?.name || t('allList'))
  const catalogOnlyAuto = computed({
    get: () => route.query.auto === '1',
    set: value => { void router.replace({ query: { ...route.query, auto: value ? '1' : undefined, page: undefined } }) },
  })
  const catalogSort = computed({
    get: () => validSort(route.query.sort),
    set: value => { void router.replace({ query: { ...route.query, sort: value === 'default' ? undefined : value, page: undefined } }) },
  })
  const catalogPage = computed({
    get: () => pageNumber(route.query.page),
    set: value => { if (value !== catalogPage.value) void router.replace({ query: { ...route.query, page: value > 1 ? String(value) : undefined } }) },
  })
  function clearSearch() {
    void router.replace({ query: { ...route.query, q: undefined, page: undefined } })
  }
  // The unfiltered home starts immediately, in parallel with the category tree.
  const categoryId = computed(() => activeSlug.value ? category.value?.id ?? (categoriesReady.value ? -1 : null) : 0)
  const customSort = computed(() => catalogSort.value !== 'default')
  const requestPage = computed(() => customSort.value ? 1 : catalogPage.value)
  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / CATALOG_PAGE_SIZE)))
  watch([categoryId, searchKeyword, catalogOnlyAuto, customSort, requestPage, catalogScope], async ([id, search, auto, sorted, page], _, cleanup) => {
    let active = true
    cleanup(() => { active = false })
    resetListScrollSignal()
    if (id === null) { loading.value = true; return }
    if (id === -1) { raw.value = []; total.value = 0; loading.value = false; await nextTick(); if (active) resolveListScrollSignal(); return }
    const { previous, result } = catalogRequest({ category: id, search, auto, sorted, page })
    const display = (data: Awaited<typeof result>) => {
      total.value = data.pagination?.total ?? data.data.length
      raw.value = data.data
      loading.value = false
      if (catalogPage.value > totalPages.value) catalogPage.value = totalPages.value
    }
    if (previous) {
      display(previous)
      void nextTick(() => { if (active) resolveListScrollSignal() })
    } else loading.value = true
    try {
      const data = await result
      if (active) display(data)
    } catch {
      if (active && !previous) { raw.value = []; total.value = 0; toast.error(t('catalogError')) }
    } finally {
      if (active) { loading.value = false; await nextTick(); if (active) resolveListScrollSignal() }
    }
  }, { immediate: true })
  const fallbackCategory = computed(() => ({ id: 0, slug: '', name: t('allProducts'), icon: '', count: 0, children: [] }))
  function displayPrice(item: StoreProduct) {
    const price = labels.getCardExclusivePrice(item) ?? (labels.hasPromotionPrice(item) ? labels.getPromotionPriceAmount(item) : item.price_amount)
    return (amountToCents(price) ?? 0) / 100
  }
  function stockRank(item: StoreProduct) {
    if (item.stock_status === 'unlimited') return Number.MAX_SAFE_INTEGER
    return (item.fulfillment_type === 'auto' ? item.auto_stock_available : item.manual_stock_available) ?? 0
  }
  const visible = computed(() => {
    if (!customSort.value) return raw.value
    const sort = catalogSort.value
    const ranked = raw.value.map(item => ({ item, soldOut: Number(labels.isSoldOut(item)),
      value: sort === 'stock' ? stockRank(item) : displayPrice(item) }))
    ranked.sort((a, b) => a.soldOut - b.soldOut || (sort === 'price-asc' ? a.value - b.value : b.value - a.value))
    const offset = (catalogPage.value - 1) * CATALOG_PAGE_SIZE
    return ranked.slice(offset, offset + CATALOG_PAGE_SIZE).map(row => row.item)
  })
  const groups = computed(() => {
    const rows = visible.value.map(item => ({
      id: item.id, slug: item.slug, images: item.images, title: getLocalizedText(item.title) || item.slug,
      desc: cleanProductText(getLocalizedText(item.description)), fulfillment: item.fulfillment_type,
      stock: labels.getStockStatusLabel(item), base_price: displayPrice(item),
      category: categories.value.find(cat => cat.id === normalizeCategoryParentId(item.category?.parent_id) ||
        cat.id === item.category_id || cat.children.some(child => child.id === item.category_id)) ??
        (item.category ? { ...fallbackCategory.value, id: item.category.id, name: getLocalizedText(item.category.name), icon: item.category.icon ?? '' } : fallbackCategory.value),
    }))
    const result: { cat: typeof fallbackCategory.value | typeof categories.value[number]; items: typeof rows }[] = []
    for (const row of rows) {
      const current = result.find(group => group.cat.id === row.category.id)
      if (current) current.items.push(row)
      else result.push({ cat: row.category, items: [row] })
    }
    return result
  })
  return { activeSlug, catalogOnlyAuto, catalogSort, catalogPage, totalPages, searchKeyword, currentCatLabel, groups, total, clearSearch, loading }
}
