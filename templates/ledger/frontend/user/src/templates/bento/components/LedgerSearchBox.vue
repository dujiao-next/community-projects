<template>
  <div ref="shell" class="relative" :class="mobile ? mobileClass : desktopClass" @focusout="onFocusOut">
    <button v-if="mobile" id="mobileSearchModeBtn" type="button"
      class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0B0D12] dark:bg-white dark:text-[#0B0D12] text-white shrink-0"
      @click="mode = mode === 'product' ? 'order' : 'product'">
      {{ $t(mode === 'product' ? 'ledger.searchProduct' : 'ledger.searchOrder') }}
    </button>
    <div v-else class="flex items-center bg-[#ECEEF2]/80 dark:bg-white/10 rounded-full p-0.5 shrink-0">
      <button id="navModeProduct" type="button" :class="mode === 'product' ? activeClass : inactiveClass" @click="mode = 'product'">
        {{ $t('ledger.searchProduct') }}
      </button>
      <button id="navModeOrder" type="button" :class="mode === 'order' ? activeClass : inactiveClass" @click="mode = 'order'">
        {{ $t('ledger.searchOrder') }}
      </button>
    </div>

    <input :id="inputId" v-model="text" type="text" autocomplete="off" :placeholder="placeholder" :aria-label="placeholder"
      :role="isProduct ? 'combobox' : undefined" :aria-autocomplete="isProduct ? 'list' : undefined"
      :aria-expanded="isProduct ? open : undefined" :aria-controls="open ? listId : undefined"
      :aria-activedescendant="open && active >= 0 ? optionId(active) : undefined"
      class="flex-1 min-w-0 bg-transparent text-xs text-[#0B0D12] dark:text-white placeholder-[#94A3B8] focus:outline-none"
      :class="mobile ? 'px-2.5' : 'px-3 sm:text-sm'"
      @focus="engaged = true" @input="engaged = true" @click="engaged = true"
      @compositionstart="composing = true" @compositionend="composing = false" @keydown="keydown" />
    <kbd v-if="!mobile" class="hidden md:inline-flex items-center justify-center px-2 py-0.5 mr-1.5 text-[11px] font-mono font-medium text-[#64748B] dark:text-slate-400 bg-white dark:bg-white/5 border border-[#E6E8EC] dark:border-white/10 rounded-md select-none">⌘K</kbd>

    <div v-if="open" class="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#E6E8EC] bg-white p-1 shadow-bento dark:border-white/10 dark:bg-[#151821]">
      <div :id="listId" ref="list" role="listbox" :aria-label="$t('bento.prototype.searchResults')"
        class="overflow-y-auto overscroll-contain max-h-[min(13.75rem,42dvh)] sm:max-h-[min(12.5rem,46dvh)]">
        <RouterLink v-for="(item, i) in matches" :id="optionId(i)" :key="item.slug"
          :to="{ name: 'product-detail', params: { slug: item.slug } }" role="option" tabindex="-1"
          :aria-selected="active === i" :title="item.title" @mousedown.left.prevent @click="dismiss"
          class="flex h-11 sm:h-10 items-center rounded-xl px-3 text-left text-[13px] font-medium text-[#0B0D12] no-underline hover:no-underline hover:bg-[#F7F8FA] dark:text-slate-100 dark:hover:bg-white/5"
          :class="{ 'bg-[#F7F8FA] dark:bg-white/5': active === i }">
          <span class="block min-w-0 truncate">{{ item.title }}</span>
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { onClickOutside } from '@vueuse/core'
import { useLocalized } from '../../../composables/useProduct'
import { catalogRequest, catalogScope } from '../catalogRequests'

const props = defineProps<{ mobile?: boolean; placeholder: string }>()
const text = defineModel<string>({ required: true })
const mode = defineModel<'product' | 'order'>('mode', { required: true })
const emit = defineEmits<{ submit: [] }>()
const router = useRouter()
const route = useRoute()
const { getLocalizedText } = useLocalized()
const shell = ref<HTMLElement>()
const list = ref<HTMLElement>()
const engaged = ref(false)
const composing = ref(false)
const active = ref(-1)
const isProduct = computed(() => mode.value === 'product')
const inputId = computed(() => props.mobile ? 'mobileNavSearchInput' : 'navSearchInput')
const listId = computed(() => inputId.value + '-results')
const optionId = (i: number) => listId.value + '-' + i
const keyword = computed(() => engaged.value && isProduct.value && !composing.value ? text.value.trim() : '')

type SearchProduct = { slug: string; title?: unknown }
const products = shallowRef<SearchProduct[]>([])
const matches = computed(() => products.value.map(p => ({ slug: p.slug, title: getLocalizedText(p.title) || p.slug })))
const open = computed(() => Boolean(keyword.value) && matches.value.length > 0)

watch([keyword, catalogScope], ([search], _, cleanup) => {
  products.value = []
  active.value = -1
  if (!search) return
  let current = true
  const timer = window.setTimeout(async () => {
    const { previous, result } = catalogRequest({ search, auto: false, sorted: false, page: 1 })
    if (previous) products.value = previous.data
    try {
      const data = await result
      if (current) products.value = data.data
    } catch {
      // The full search is still available with Enter if suggestions fail.
    }
  }, 240)
  cleanup(() => { current = false; window.clearTimeout(timer) })
}, { flush: 'sync' })

function dismiss() { engaged.value = false }
onClickOutside(shell, dismiss)
watch([() => route.fullPath, mode], dismiss)
function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !shell.value?.contains(event.relatedTarget)) dismiss()
}
async function keydown(event: KeyboardEvent) {
  if (event.isComposing || composing.value || event.keyCode === 229) return
  if (event.key === 'Escape' || event.key === 'Tab') { dismiss(); return }
  if (event.key === 'Enter') {
    event.preventDefault()
    const selected = open.value ? matches.value[active.value] : undefined
    dismiss()
    if (selected) void router.push({ name: 'product-detail', params: { slug: selected.slug } })
    else emit('submit')
    return
  }
  if (!open.value || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return
  event.preventDefault()
  const count = matches.value.length
  active.value = event.key === 'ArrowDown' ? (active.value + 1) % count : (active.value <= 0 ? count - 1 : active.value - 1)
  await nextTick()
  const row = list.value?.children[active.value]
  if (!row || !list.value) return
  const bounds = list.value.getBoundingClientRect(), selected = row.getBoundingClientRect()
  if (selected.top < bounds.top) list.value.scrollTop += selected.top - bounds.top
  else if (selected.bottom > bounds.bottom) list.value.scrollTop += selected.bottom - bounds.bottom
}
const mobileClass = 'flex items-center bg-[#F7F8FA] dark:bg-[#1A1D27] border border-[#E6E8EC] dark:border-white/10 rounded-full p-1'
const desktopClass = 'hidden sm:flex flex-1 max-w-[480px] items-center bg-[#F7F8FA] dark:bg-[#1A1D27] border border-[#E6E8EC] dark:border-white/10 rounded-full p-1 transition-all focus-within:bg-white dark:focus-within:bg-[#151821] focus-within:border-[#0B0D12]/30 dark:focus-within:border-white/25'
const activeClass = 'px-3 py-1 rounded-full text-xs font-semibold transition-all bg-[#0B0D12] dark:bg-[#FF4F17] text-white shadow-sm'
const inactiveClass = 'px-3 py-1 rounded-full text-xs font-semibold transition-all text-[#64748B] dark:text-slate-400 hover:text-[#0B0D12] dark:hover:text-white'
</script>

<style>
</style>
