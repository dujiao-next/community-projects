<template>
  <main class="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-5 sm:py-6">
    <section class="bento-panel overflow-hidden" aria-labelledby="ledger-blog-heading">
      <header class="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E8EC] px-5 py-5 dark:border-white/10 sm:px-6">
        <h1 id="ledger-blog-heading" class="text-xl font-extrabold tracking-tight">{{ t('nav.blog') }}</h1>
        <form role="search" class="flex w-full items-center gap-2 rounded-xl border border-[#E6E8EC] bg-[#F7F8FA] px-3.5 py-2.5 focus-within:border-[#FF4F17]/60 dark:border-white/10 dark:bg-white/5 sm:w-72" @submit.prevent="search">
          <Search :size="15" class="shrink-0 text-[#64748B]" aria-hidden="true" />
          <input v-model="draft" type="text" :aria-label="t('blog.searchPlaceholder')" :placeholder="t('blog.searchPlaceholder')"
            class="min-w-0 flex-1 bg-transparent text-sm outline-none" @input="scheduleSearch" @compositionend="scheduleSearch" />
          <button v-if="draft" type="button" :aria-label="t('blog.searchClear')" @click="clear"><X :size="14" /></button>
        </form>
      </header>
      <p v-if="loading" role="status" class="px-5 py-12 text-center text-sm text-[#64748B]">{{ t('common.loading') }}</p>
      <div v-else-if="error" role="alert" class="space-y-3 px-5 py-12 text-center text-sm">
        <p>{{ error }}</p>
        <button class="rounded-full border border-[#E6E8EC] px-4 py-1.5 font-semibold dark:border-white/10" @click="attempt++">{{ t('resellerConsole.common.retry') }}</button>
      </div>
      <p v-else-if="!posts.length" role="status" class="px-5 py-12 text-center text-sm text-[#64748B]">{{ filters.q ? t('blog.noResults') : t('blog.empty') }}</p>
      <ul v-else class="divide-y divide-[#E6E8EC] dark:divide-white/10">
        <li v-for="post in posts" :key="post.id">
          <RouterLink :to="{ name: 'blog-detail', params: { slug: post.slug }, query: blogQuery(filters.q, filters.page) }"
            class="group flex items-center gap-3 px-5 py-4 transition-colors hover:bg-[#F7F8FA] focus-visible:outline-[#FF4F17] dark:hover:bg-white/5 sm:gap-5 sm:px-6">
            <div class="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E6E8EC] bg-[#F7F8FA] text-[#64748B] dark:border-white/10 dark:bg-white/5 sm:h-16 sm:w-24">
              <img v-if="post.thumbnail" :src="getImageUrl(post.thumbnail)" alt="" loading="lazy" class="h-full w-full object-cover" />
              <Newspaper v-else :size="22" aria-hidden="true" />
            </div>
            <div class="min-w-0 flex-1">
              <time v-if="post.published_at" :datetime="post.published_at" class="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">{{ d(new Date(post.published_at)) }}</time>
              <h2 class="line-clamp-2 break-words text-sm font-bold group-hover:text-[#FF4F17] sm:text-base">{{ getLocalizedText(post.title) }}</h2>
              <p v-if="getLocalizedText(post.summary)" class="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">{{ getLocalizedText(post.summary) }}</p>
            </div>
            <ChevronRight :size="16" class="shrink-0 text-[#64748B]" aria-hidden="true" />
          </RouterLink>
        </li>
      </ul>
    </section>
    <nav v-if="!loading && !error && pages > 1" :aria-label="t('pagination.label')" class="mt-5 flex items-center justify-center gap-3 text-xs">
      <button :disabled="filters.page === 1" :aria-label="t('pagination.previous')" class="bento-panel rounded-full p-2.5 disabled:opacity-35" @click="turn(filters.page - 1)"><ChevronLeft :size="15" /></button>
      <span class="font-mono tabular-nums">{{ filters.page }} / {{ pages }}</span>
      <button :disabled="filters.page >= pages" :aria-label="t('pagination.next')" class="bento-panel rounded-full p-2.5 disabled:opacity-35" @click="turn(filters.page + 1)"><ChevronRight :size="15" /></button>
    </nav>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeft, ChevronRight, Newspaper, Search, X } from 'lucide-vue-next'
import { postAPI } from '../../api'
import { usePageSeo } from '../../composables/usePageSeo'
import { useLocalized } from '../../composables/useProduct'
import { getImageUrl } from '../../utils/image'
import { blogFilters, blogQuery, type BlogPost } from './blogPosts'

const { t, d } = useI18n()
const { getLocalizedText } = useLocalized()
const route = useRoute()
const router = useRouter()
const filters = computed(() => blogFilters(route.query))
const draft = ref(filters.value.q)
const posts = ref<BlogPost[]>([])
const pages = ref(0)
const loading = ref(true)
const error = ref('')
const attempt = ref(0)
let timer: ReturnType<typeof setTimeout> | undefined

usePageSeo({ title: () => t('nav.blog'), canonicalPath: () => '/blog' })

function search() {
  clearTimeout(timer)
  if (draft.value.trim() !== filters.value.q) {
    void router.replace({ name: 'blog', query: blogQuery(draft.value.trim(), 1) })
  }
}
function scheduleSearch(event: Event) {
  clearTimeout(timer)
  if (!(event instanceof InputEvent && event.isComposing)) timer = setTimeout(search, 300)
}
function clear() {
  draft.value = ''
  search()
}
function turn(page: number) {
  clearTimeout(timer)
  void router.push({ name: 'blog', query: blogQuery(filters.value.q, page) })
}
onBeforeUnmount(() => clearTimeout(timer))

watch([() => filters.value.q, () => filters.value.page, attempt], async ([q, page], _, onCleanup) => {
  if (route.name !== 'blog') return
  let active = true
  onCleanup(() => { active = false })
  clearTimeout(timer)
  draft.value = q
  loading.value = true
  error.value = ''
  try {
    const { data } = await postAPI.list({ type: 'blog', search: q || undefined, page, page_size: 12 })
    if (!active) return
    pages.value = Math.max(1, data.pagination?.total_page || 1)
    if (page > pages.value) {
      await router.replace({ name: 'blog', query: blogQuery(q, pages.value) })
      return
    }
    posts.value = data.data || []
  } catch (reason) {
    if (active) error.value = reason instanceof Error ? reason.message : t('common.api.requestFailed')
  } finally {
    if (active) loading.value = false
  }
}, { immediate: true })
</script>

<style scoped>
</style>
