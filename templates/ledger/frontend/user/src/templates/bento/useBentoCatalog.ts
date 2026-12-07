import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { productAPI } from '../../api'
import { useLocalized, useProductLabels } from '../../composables/useProduct'
import { toast } from '../../composables/useToast'
import { useI18n } from 'vue-i18n'
import { formatBentoPrice } from './formatBentoPrice'
import { useBentoCategories } from './catalogCategories'

interface CatalogProduct {
  id: number
  slug: string
  title: unknown
  description?: unknown
  fulfillment_type: string
  price_amount: string
  original_price_amount?: string
}

export function cleanProductText(value: string) {
  const document = new DOMParser().parseFromString(value, 'text/html')
  return document.body.textContent?.trim() ?? ''
}

export function useBentoCategoryViews(state = useBentoCategories()) {
  const { getLocalizedText } = useLocalized()
  const categories = computed(() => state.categories.value.flatMap(item => item.slug ? [{
    id: item.slug, value: item.id, name: getLocalizedText(item.name) || item.slug, icon: item.icon ?? '',
  }] : []))
  return { ...state, categories }
}

export function useBentoCatalog() {
  const route = useRoute()
  const { t } = useI18n()
  const { categories, categoriesReady } = useBentoCategoryViews()
  const { formatPrice: format, getLocalizedText, siteCurrency } = useLocalized()
  const { getStockStatusLabel, hasPromotionPrice, getPromotionPriceAmount, getCardExclusivePrice } = useProductLabels()
  const products = ref<CatalogProduct[]>([])
  const total = ref(0)
  const loading = ref(true)
  const keyword = computed(() => String(route.query.q ?? '').trim())
  const category = computed(() => categories.value.find(item => item.id === route.params.slug))
  const formatPrice = (amount: string | number) => formatBentoPrice(amount, siteCurrency.value, format)
  watch([categoriesReady, category, keyword, () => route.name], async ([ready, selected, query], _, cleanup) => {
    if (!ready) return
    if (route.name !== 'home' && route.name !== 'products' && route.name !== 'category-products') return
    if (route.name === 'category-products' && !selected) {
      products.value = []
      total.value = 0
      loading.value = false
      return
    }
    let active = true
    cleanup(() => { active = false })
    loading.value = true
    try {
      const list: CatalogProduct[] = []
      let count = 0
      let pages = 1
      // The approved list has no pagination controls.
      for (let page = 1; page <= pages; page++) {
        const { data } = await productAPI.list({ page, page_size: 100, category_id: selected?.value, search: query || undefined })
        if (!active) return
        list.push(...(Array.isArray(data.data) ? data.data : []))
        pages = data.pagination?.total_page ?? 1
        count = data.pagination?.total ?? list.length
      }
      products.value = list
      total.value = count
    } catch {
      if (active) {
        products.value = []
        total.value = 0
        toast.error(t('bento.loadFailed'))
      }
    } finally {
      if (active) loading.value = false
    }
  }, { immediate: true })
  return {
    categories, category, keyword, total, loading, formatPrice,
    products: computed(() => products.value.map(item => {
      const price = getCardExclusivePrice(item) ?? (hasPromotionPrice(item) ? getPromotionPriceAmount(item) : item.price_amount)
      return { id: item.id, slug: item.slug, title: getLocalizedText(item.title) || item.slug,
        shortDesc: cleanProductText(getLocalizedText(item.description)), deliveryType: item.fulfillment_type,
        stock: getStockStatusLabel(item), sales: '', price, originalPrice: item.original_price_amount ?? (price !== item.price_amount ? item.price_amount : '') }
    })),
  }
}
