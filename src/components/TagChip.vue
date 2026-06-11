<script setup>
// 작은 태그 칩
defineProps({
  color: { type: String, default: '#7a64bf' },
})
</script>

<template>
  <span
    class="hand"
    :style="{
      fontSize: '15px', color, padding: '1px 9px', borderRadius: '20px',
      border: `2px solid ${color}`, lineHeight: 1.4, whiteSpace: 'nowrap',
      background: color + '14',
    }"
  ><slot /></span>
</template>
