<template>
  <div ref="root" class="relative" @focusout="leave">
    <button ref="trigger" type="button" aria-haspopup="listbox" :aria-expanded="open" :aria-controls="listId"
      :aria-label="[$t('bento.variantLabel'), current?.name].filter(Boolean).join(' · ')"
      class="flex w-full items-center gap-2 rounded-xl border border-[#E6E8EC] bg-[#F7F8FA] px-3.5 py-2.5 text-left text-xs font-semibold text-[#0B0D12] focus-visible:outline-[#FF4F17] dark:border-white/10 dark:bg-white/5 dark:text-white"
      @click="open ? close() : show()" @keydown.down.prevent="show()">
      <span class="min-w-0 flex-1 truncate">{{ current?.name || $t('bento.variantLabel') }}</span>
      <span v-if="current" class="shrink-0 font-mono tabular-nums opacity-80">{{ formatMoney(current.price) }}</span>
      <ChevronDown :size="14" aria-hidden="true" class="shrink-0 transition-transform" :class="{ 'rotate-180': open }" />
    </button>
    <div v-if="open" class="bento-panel absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden p-2">
      <div class="flex items-center gap-2 rounded-xl border border-[#E6E8EC] bg-[#F7F8FA] px-3 focus-within:border-[#FF4F17]/60 dark:border-white/10 dark:bg-white/5">
        <Search :size="14" class="shrink-0 text-[#64748B]" aria-hidden="true" />
        <input ref="search" v-model="query" role="combobox" aria-autocomplete="list" aria-expanded="true"
          :aria-controls="listId" :aria-activedescendant="activeId ? optionId(activeId) : undefined"
          :placeholder="$t('ledger.searchVariant')" :aria-label="$t('ledger.searchVariant')" autocomplete="off"
          class="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-[#0B0D12] outline-none dark:text-white"
          @keydown="onKey" />
      </div>
      <div :id="listId" role="listbox" :aria-label="$t('bento.variantLabel')" class="mt-1 max-h-[min(15rem,35dvh)] overflow-y-auto overscroll-contain">
        <button v-for="s in matches" :id="optionId(s.id)" :key="s.id" type="button" role="option" tabindex="-1"
          :disabled="!s.available" :aria-selected="s.id === modelValue" @mousedown.prevent @click="choose(s.id)"
          class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#0B0D12] hover:bg-[#F7F8FA] disabled:opacity-45 dark:text-slate-200 dark:hover:bg-white/5"
          :class="{ 'bg-[#F7F8FA] dark:bg-white/5': s.id === activeId }">
          <Check :size="14" aria-hidden="true" class="shrink-0 text-[#FF4F17]" :class="{ invisible: s.id !== modelValue }" />
          <span class="min-w-0 flex-1 break-words">{{ s.name }}</span>
          <span v-if="!s.available" class="text-[11px] text-[#64748B]">{{ s.stock }}</span>
          <span class="shrink-0 font-mono tabular-nums">{{ formatMoney(s.price) }}</span>
        </button>
      </div>
      <p v-if="!matches.length" role="status" class="px-3 py-3 text-xs text-[#64748B]">{{ $t('ledger.noMatchingVariants') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { Check, ChevronDown, Search } from 'lucide-vue-next'
import { useLedger } from '../ledgerContext'

interface Variant { id: number; name: string; price: string; stock: string; available: boolean }
const props = defineProps<{ options: Variant[]; modelValue?: number | null }>()
const emit = defineEmits<{ select: [id: number] }>()
const { formatMoney } = useLedger()
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const search = ref<HTMLInputElement>()
const open = ref(false)
const query = ref('')
const activeId = ref<number>()
const listId = useId()
const optionId = (id: number) => listId + '-option-' + id
const current = computed(() => props.options.find(s => s.id === props.modelValue))
const matches = computed(() => {
  const text = query.value.trim().normalize('NFKC').toLocaleLowerCase()
  return props.options.filter(s => s.name.normalize('NFKC').toLocaleLowerCase().includes(text))
})
const available = computed(() => matches.value.filter(s => s.available))
watch(available, rows => {
  if (!rows.some(s => s.id === activeId.value)) activeId.value = rows[0]?.id
})
function show() {
  open.value = true
  query.value = ''
  activeId.value = current.value?.available ? current.value.id : available.value[0]?.id
  nextTick(() => {
    search.value?.focus({ preventScroll: true })
    revealActive()
  })
}
function revealActive() {
  if (!activeId.value) return
  const option = document.getElementById(optionId(activeId.value))
  const list = option?.parentElement
  if (!option || !list) return
  const bounds = list.getBoundingClientRect()
  const row = option.getBoundingClientRect()
  if (row.top < bounds.top) list.scrollTop -= bounds.top - row.top
  else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom
}
function close(restoreFocus = false) {
  open.value = false
  if (restoreFocus) trigger.value?.focus({ preventScroll: true })
}
function leave(event: FocusEvent) {
  if (event.relatedTarget && !root.value?.contains(event.relatedTarget as Node)) close()
}
onClickOutside(root, () => close())
function choose(id: number) {
  emit('select', id)
  close(true)
}
function onKey(event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'Escape') { event.preventDefault(); close(true); return }
  if (event.key === 'Enter') {
    event.preventDefault()
    if (activeId.value != null) choose(activeId.value)
    return
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  const rows = available.value
  if (!rows.length) return
  const index = rows.findIndex(s => s.id === activeId.value)
  activeId.value = rows[Math.max(0, Math.min(rows.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))]?.id
  revealActive()
}
</script>

<style scoped>
</style>
