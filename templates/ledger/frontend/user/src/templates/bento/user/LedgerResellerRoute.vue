<template>
  <UserCenterLayout v-if="ledgerLanding" />
  <ResellerConsoleLayout v-else />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getActiveTemplate } from '../../registry'
import UserCenterLayout from './UserCenterLayout.vue'
import ResellerConsoleLayout from '../../../views/reseller/ResellerConsoleLayout.vue'
const route = useRoute()
const ledgerLanding = computed(() => getActiveTemplate() === 'bento' && route.name === 'reseller-dashboard')
</script>

<style>
</style>
