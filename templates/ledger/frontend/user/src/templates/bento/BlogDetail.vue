<template>
  <main class="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-5 sm:py-6">
    <div class="mx-auto max-w-3xl space-y-4">
      <RouterLink :to="backTo" class="inline-flex items-center gap-1.5 rounded-full border border-[#E6E8EC] bg-white px-3.5 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-[#151821]">
        <ArrowLeft :size="14" aria-hidden="true" />{{ t(post?.type === 'notice' ? 'blogDetail.backToNotice' : 'blogDetail.backToBlog') }}
      </RouterLink>
      <p v-if="loading" class="bento-panel p-8 text-center text-sm text-[#64748B]" role="status">{{ t('common.loading') }}</p>
      <div v-else-if="!post" class="bento-panel space-y-3 px-5 py-12 text-center text-sm" role="alert">
        <p>{{ error || t('blogDetail.notFound') }}</p>
        <button v-if="error" class="rounded-full border border-[#E6E8EC] px-4 py-1.5 font-semibold dark:border-white/10" @click="attempt++">{{ t('resellerConsole.common.retry') }}</button>
      </div>
      <article v-else class="bento-panel min-w-0 p-5 sm:p-8">
        <header class="space-y-3">
          <time v-if="post.published_at" :datetime="post.published_at" class="font-mono text-xs tabular-nums text-[#64748B] dark:text-slate-400">{{ d(new Date(post.published_at)) }}</time>
          <h1 class="break-words text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{{ getLocalizedText(post.title) }}</h1>
          <p v-if="getLocalizedText(post.summary)" class="break-words text-sm leading-relaxed text-[#64748B] dark:text-slate-400">{{ getLocalizedText(post.summary) }}</p>
        </header>
        <img v-if="post.thumbnail" :src="getImageUrl(post.thumbnail)" alt="" class="mt-5 max-h-96 w-full rounded-xl object-cover" />
        <div class="ledger-article-body prose prose-sm mt-6 max-w-none overflow-x-auto break-words border-t border-[#E6E8EC] pt-5 dark:prose-invert dark:border-white/10 sm:prose-base" v-html="body"></div>
      </article>
      <section v-if="post?.related_products?.length" class="bento-panel overflow-hidden">
        <h2 class="border-b border-[#E6E8EC] px-5 py-4 text-sm font-bold dark:border-white/10">{{ t('blog.relatedProducts') }}</h2>
        <ul class="divide-y divide-[#E6E8EC] dark:divide-white/10">
          <li v-for="product in post.related_products" :key="product.id">
            <RouterLink :to="{ name: 'product-detail', params: { slug: product.slug } }" class="flex items-center gap-3 px-5 py-3 text-sm hover:bg-[#F7F8FA] dark:hover:bg-white/5">
              <img v-if="product.image" :src="getImageUrl(product.image)" alt="" loading="lazy" class="size-9 shrink-0 rounded-lg object-contain" />
              <span class="min-w-0 flex-1 truncate font-semibold">{{ getLocalizedText(product.title) }}</span>
              <span class="shrink-0 font-mono text-xs tabular-nums">{{ formatPrice(product.price_amount) }}</span>
              <ChevronRight :size="14" class="shrink-0 text-[#64748B]" aria-hidden="true" />
            </RouterLink>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ChevronRight } from 'lucide-vue-next'
import { postAPI } from '../../api'
import { usePageSeo } from '../../composables/usePageSeo'
import { useLocalized } from '../../composables/useProduct'
import { processHtmlForDisplay } from '../../utils/content'
import { getImageUrl } from '../../utils/image'
import { blogFilters, blogQuery, type BlogArticle } from './blogPosts'

const { t, d } = useI18n()
const { getLocalizedText, formatPrice } = useLocalized()
const route = useRoute()
const post = ref<BlogArticle | null>(null)
const loading = ref(true)
const error = ref('')
const attempt = ref(0)
const body = computed(() => processHtmlForDisplay(getLocalizedText(post.value?.content)))
const backTo = computed(() => {
  if (post.value?.type === 'notice') return { name: 'notice' }
  const { q, page } = blogFilters(route.query)
  return { name: 'blog', query: blogQuery(q, page) }
})
usePageSeo({
  title: () => getLocalizedText(post.value?.title),
  description: () => getLocalizedText(post.value?.summary),
  image: () => post.value?.thumbnail || '',
  canonicalPath: () => route.path,
  type: () => 'article',
})

watch([() => route.params.slug, attempt], async ([slug], _, onCleanup) => {
  if (route.name !== 'blog-detail' || typeof slug !== 'string') return
  let active = true
  onCleanup(() => { active = false })
  loading.value = true
  error.value = ''
  post.value = null
  try {
    const { data } = await postAPI.detail(encodeURIComponent(slug))
    if (active) post.value = data.data || null
  } catch (reason) {
    if (active) error.value = reason instanceof Error ? reason.message : t('common.api.requestFailed')
  } finally {
    if (active) loading.value = false
  }
}, { immediate: true })
</script>

<style scoped>
.ledger-article-body :deep(img) {
  max-width: 100%;
  height: auto;
}
</style>
