<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  data: any
  open?: boolean
}>()
const start = computed(() => (Array.isArray(props.data) ? '[' : '{'))
const end = computed(() => (Array.isArray(props.data) ? ']' : '}'))
</script>

<template>
  <span class="op70">{{ start }}{{ open ? '' : '&nbsp;' }}</span>
  <slot />
  <span class="op70">{{ open ? '' : '&nbsp;' }}{{ end }}</span>
</template>
