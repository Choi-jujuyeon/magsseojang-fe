<script setup>
// 손그림 테두리 박스 — sketch-bg 레이어에 wobble 필터 적용
defineProps({
  fill:   { type: String, default: '#fffaf0' },
  stroke: { type: String, default: '#3f372c' },
  radius: { type: Number, default: 18 },
  sw:     { type: Number, default: 2.6 },
  filter: { type: String, default: 'wobA' },   // wobA | wobB | wobC | wobD
})
</script>

<template>
  <div class="sketch-box" style="position: relative">
    <div
      class="sketch-bg"
      :style="{
        position: 'absolute', inset: 0, background: fill,
        border: `${sw}px solid ${stroke}`, borderRadius: radius + 'px',
        filter: `url(#${filter})`, pointerEvents: 'none', zIndex: 0,
      }"
    />
    <div style="position: relative; z-index: 1; height: 100%">
      <slot />
    </div>
  </div>
</template>
