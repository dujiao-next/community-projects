<template>
  <div class="relative min-w-0">
    <input
      v-bind="$attrs"
      :id="inputId"
      v-model="password"
      :type="visible ? 'text' : 'password'"
      :spellcheck="false"
      autocapitalize="none"
      class="ledger-password-input block w-full"
    />
    <button
      type="button"
      :aria-controls="inputId"
      :aria-label="$t(visible ? 'auth.common.hidePassword' : 'auth.common.showPassword')"
      class="absolute inset-y-0 end-0 flex w-10 items-center justify-center rounded-xl text-slate-500 hover:text-[#FF4F17] focus-visible:outline-2 focus-visible:outline-[#FF4F17] dark:text-slate-400"
      @mousedown.prevent
      @click="visible = !visible"
    >
      <component :is="visible ? EyeOff : Eye" :size="16" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ id?: string }>()
const password = defineModel<string>({ required: true })
const generatedId = useId()
const inputId = computed(() => props.id ?? generatedId)
const visible = ref(false)
</script>

<style scoped>
.ledger-password-input {
  padding-inline-end: 2.5rem;
}

.ledger-password-input::-ms-reveal {
  display: none;
}
</style>
