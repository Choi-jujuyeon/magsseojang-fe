<script setup>
// 손그림 버튼 — 누를 수 있는 wobbly 필
defineProps({
  fill:     { type: String, default: '#fff7e6' },
  stroke:   { type: String, default: '#3f372c' },
  color:    { type: String, default: '#3f372c' },
  radius:   { type: Number, default: 16 },
  sw:       { type: Number, default: 2.6 },
  filter:   { type: String, default: 'wobB' },
  disabled: { type: Boolean, default: false },
  full:     { type: Boolean, default: false },
  big:      { type: Boolean, default: false },
})
const emit = defineEmits(['click'])
</script>

<template>
  <button
    class="sketch-btn"
    :disabled="disabled"
    :style="{
      position: 'relative', border: 'none', background: 'none',
      cursor: disabled ? 'default' : 'pointer',
      padding: big ? '16px 26px' : '11px 20px', color,
      fontFamily: `'Gaegu', cursive`, fontWeight: 700,
      fontSize: (big ? 22 : 18) + 'px',
      width: full ? '100%' : 'auto', opacity: disabled ? 0.4 : 1,
      transition: 'transform .12s ease',
    }"
    @click="!disabled && emit('click')"
  >
    <span
      class="sketch-bg"
      :style="{
        position: 'absolute', inset: 0, background: fill,
        border: `${sw}px solid ${stroke}`, borderRadius: radius + 'px',
        filter: `url(#${filter})`, zIndex: 0,
      }"
    />
    <span style="position: relative; z-index: 1; display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; white-space: nowrap">
      <slot />
    </span>
  </button>
</template>
