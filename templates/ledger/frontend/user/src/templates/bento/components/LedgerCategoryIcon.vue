<template>
  <img v-if="imageUrl && imageUrl !== failedUrl" :src="imageUrl" alt="" :style="{ width: size + 'px', height: size + 'px' }"
    class="inline-block shrink-0 align-middle object-contain" @error="failedUrl = imageUrl" />
  <component v-else :is="product ? Package : Folder" :size="size" class="inline-block shrink-0 align-middle" aria-hidden="true" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Folder, Package } from 'lucide-vue-next'
import { getFirstImageUrl, getImageUrl } from '../../../utils/image'

const props = withDefaults(defineProps<{ source?: string | null; size?: number; product?: boolean; productImages?: string[] | { images: string[] } | null }>(), { size: 16 })
const failedUrl = ref('')
const imageUrl = computed(() => {
  if (props.product) return getFirstImageUrl(props.productImages)
  const value = props.source?.trim() || ''
  return /^(?:https?:\/\/|\/(?!\/)|uploads\/)/i.test(value) ? getImageUrl(value) : ''
})
</script>

<style>
</style>
