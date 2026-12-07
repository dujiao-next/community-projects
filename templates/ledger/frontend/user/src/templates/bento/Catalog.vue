<template>
  <Search v-if="typeof route.query.q === 'string' && route.query.q.trim()" />
  <Category v-else-if="route.name === 'category-products'" />
  <Home v-else />
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import Category from './Category.vue'
import Home from './Home.vue'
import Search from './Search.vue'
const route = useRoute()
</script>
