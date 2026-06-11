<script setup>
// 행동 추천용 손그림 아이콘 (timer | list | send)
defineProps({
  kind: String,
  color: { type: String, default: '#3f372c' },
})
</script>

<template>
  <svg v-if="kind === 'timer'" width="34" height="34" viewBox="0 0 48 48">
    <circle cx="24" cy="27" r="15" fill="none" :stroke="color" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M24 27 L24 18 M24 27 L31 30" fill="none" :stroke="color" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M19 8 L29 8 M24 8 L24 12" fill="none" :stroke="color" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
  <svg v-else-if="kind === 'list'" width="34" height="34" viewBox="0 0 48 48">
    <path d="M16 14 L36 14 M16 24 L36 24 M16 34 L30 34" fill="none" :stroke="color" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M9 14 L11 14 M9 24 L11 24 M9 34 L11 34" fill="none" :stroke="color" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
  <svg v-else width="34" height="34" viewBox="0 0 48 48">
    <path d="M8 24 L40 10 L30 40 L24 27 Z" fill="none" :stroke="color" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M24 27 L40 10" fill="none" :stroke="color" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>
