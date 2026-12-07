import { useRoute } from 'vue-router'
import { computed, inject, provide, ref, shallowRef, type InjectionKey } from 'vue'
import { categoryAPI } from '../../api'
import type { PublicCategory } from '../../utils/category'

type CategoryState = ReturnType<typeof createCategoryState>
const categoryKey: InjectionKey<CategoryState> = Symbol('bentoCatalogCategories')

function createCategoryState() {
  const categories = shallowRef<PublicCategory[]>([])
  const productCounts = shallowRef<Partial<Record<number, number>>>({})
  const categoriesReady = ref(false)
  const categoriesFailed = ref(false)
  const totalProducts = ref<number>()

  const route = useRoute()
  const detailCategory = shallowRef<{ productSlug: string; slug?: string; id?: number }>()
  const activeSlug = computed(() => {
    if (route.name === 'category-products') return String(route.params.slug || '')
    const detail = detailCategory.value
    if (route.name !== 'product-detail' || !detail || detail.productSlug !== route.params.slug) return ''
    return detail.slug || categories.value.find(category => category.id === detail.id)?.slug || ''
  })
  const allSelected = computed(() => !activeSlug.value && route.name !== 'product-detail')

  let pending: Promise<void> | undefined
  let fetchedAt = 0
  const loadCategories = () => {
    if (pending || Date.now() - fetchedAt < 30_000) return pending
    pending = refresh().finally(() => { pending = undefined })
    return pending
  }
  const refresh = async () => {
    if (!categories.value.length) categoriesReady.value = false
    categoriesFailed.value = false
    try {
      const data = await categoryAPI.listWithProductCounts(true)
      fetchedAt = Date.now()
      totalProducts.value = data.product_counts?.[0]
      categories.value = data.categories ?? []
      productCounts.value = data.product_counts ?? {}
    } catch {
      categoriesFailed.value = true
    } finally {
      categoriesReady.value = true
    }
  }
  return { categories, productCounts, categoriesReady, categoriesFailed, totalProducts, loadCategories, detailCategory, activeSlug, allSelected }
}

export function provideBentoCategories() {
  const state = createCategoryState()
  provide(categoryKey, state)
  return state
}

export function useBentoCategories() {
  const state = inject(categoryKey)
  if (!state) throw new Error('Bento layout is required')
  return state
}
