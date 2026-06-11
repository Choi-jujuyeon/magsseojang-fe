<script setup>
// 크레용 낙서 SVG 모음 — type prop으로 종류 선택
const props = defineProps({
  type: String,
  size: { type: Number, default: 52 },
  color: String,
})

const DEFAULTS = {
  sun: '#f0b429', cloud: '#6aa9e0', star: '#e8763c', sparkle: '#d96cb0',
  heart: '#e2553e', spiral: '#7a64bf', squiggle: '#5aa860', flower: '#d96cb0',
  sprout: '#5aa860', leaf: '#7cb342', blob: '#3f372c', arrowDown: '#3f372c',
  check: '#5aa860', pencil: '#e8763c', underline: '#f0b429', dots: '#e2553e',
  mic: '#3f372c', backArrow: '#3f372c',
}
const c = () => props.color || DEFAULTS[props.type] || '#3f372c'

const sunRays = []
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2 + 0.15
  sunRays.push({
    x1: 50 + Math.cos(a) * 30, y1: 50 + Math.sin(a) * 30,
    x2: 50 + Math.cos(a) * (40 + (i % 2) * 4), y2: 50 + Math.sin(a) * (40 + (i % 2) * 4),
  })
}
const flowerPetals = []
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2
  flowerPetals.push({ cx: 50 + Math.cos(a) * 18, cy: 50 + Math.sin(a) * 18 })
}
</script>

<template>
  <!-- Sun -->
  <svg v-if="type === 'sun'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M28 42 Q40 26 58 30 Q78 34 72 56 Q66 76 44 72 Q24 68 28 42 Z" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
    <line v-for="(r, i) in sunRays" :key="i" v-bind="r" :stroke="c()" stroke-width="3.4" stroke-linecap="round" />
  </svg>

  <!-- Cloud -->
  <svg v-else-if="type === 'cloud'" :width="size" :height="size * 0.66" viewBox="0 0 120 80">
    <path d="M24 60 Q6 60 10 44 Q14 32 30 36 Q30 16 52 18 Q74 18 74 38 Q96 32 100 50 Q104 62 86 62 Z" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Star -->
  <svg v-else-if="type === 'star'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M50 14 L60 40 L88 42 L66 60 L74 88 L50 71 L26 88 L34 60 L12 42 L40 40 Z" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Sparkle -->
  <svg v-else-if="type === 'sparkle'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M50 12 Q54 44 88 50 Q54 56 50 88 Q46 56 12 50 Q46 44 50 12 Z" fill="none" :stroke="c()" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Heart -->
  <svg v-else-if="type === 'heart'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M50 82 Q16 56 16 36 Q16 18 34 18 Q47 18 50 34 Q53 18 66 18 Q84 18 84 36 Q84 56 50 82 Z" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Spiral -->
  <svg v-else-if="type === 'spiral'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M52 50 Q52 42 60 42 Q70 42 70 54 Q70 70 52 70 Q30 70 30 48 Q30 22 58 22 Q88 22 86 56" fill="none" :stroke="c()" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Squiggle (size = width) -->
  <svg v-else-if="type === 'squiggle'" :width="size" :height="size * 0.22" viewBox="0 0 200 44">
    <path d="M6 24 Q26 4 46 24 Q66 44 86 24 Q106 4 126 24 Q146 44 166 24 Q182 8 194 22" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Flower -->
  <svg v-else-if="type === 'flower'" :width="size" :height="size" viewBox="0 0 100 100">
    <circle v-for="(p, i) in flowerPetals" :key="i" :cx="p.cx" :cy="p.cy" r="13" fill="none" :stroke="c()" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="50" cy="50" r="10" fill="#f0b429" stroke="#f0b429" />
  </svg>

  <!-- Sprout -->
  <svg v-else-if="type === 'sprout'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M50 90 L50 44" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M50 58 Q26 56 22 32 Q48 30 50 56" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M50 50 Q74 46 80 24 Q54 24 50 48" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Leaf -->
  <svg v-else-if="type === 'leaf'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M22 78 Q20 30 78 22 Q82 70 30 76" fill="none" :stroke="c()" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M30 70 Q50 50 72 32" fill="none" :stroke="c()" stroke-width="2.6" stroke-linecap="round" />
  </svg>

  <!-- Blob: 웃는 얼굴 캐릭터 -->
  <svg v-else-if="type === 'blob'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M22 70 Q14 40 34 26 Q56 12 74 30 Q90 46 80 70 Q78 80 64 80 L36 80 Q24 80 22 70 Z" fill="#fffaf0" :stroke="c()" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="40" cy="50" r="3.4" :fill="c()" />
    <circle cx="62" cy="50" r="3.4" :fill="c()" />
    <path d="M40 62 Q51 70 62 60" fill="none" :stroke="c()" stroke-width="3" stroke-linecap="round" />
    <path d="M30 80 L30 90 M44 80 L44 92 M58 80 L58 90 M70 80 L70 88" :stroke="c()" stroke-width="3" stroke-linecap="round" />
  </svg>

  <!-- ArrowDown (size = height) -->
  <svg v-else-if="type === 'arrowDown'" :width="size * 0.6" :height="size" viewBox="0 0 36 70">
    <path d="M18 6 Q10 26 20 44" fill="none" :stroke="c()" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M11 36 L20 48 L29 34" fill="none" :stroke="c()" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Check -->
  <svg v-else-if="type === 'check'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M18 52 L42 76 L84 24" fill="none" :stroke="c()" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
  </svg>

  <!-- Pencil -->
  <svg v-else-if="type === 'pencil'" :width="size" :height="size" viewBox="0 0 100 100">
    <path d="M22 78 L64 30 L76 42 L34 90 L18 92 Z" fill="none" :stroke="c()" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M60 34 L72 46" fill="none" :stroke="c()" stroke-width="3.2" stroke-linecap="round" />
    <path d="M22 78 L34 90" fill="none" :stroke="c()" stroke-width="3.2" stroke-linecap="round" />
  </svg>

  <!-- Underline scribble (size = width) -->
  <svg v-else-if="type === 'underline'" :width="size" :height="size * 0.06" viewBox="0 0 200 20" preserveAspectRatio="none" style="display: block">
    <path d="M4 12 Q60 4 110 11 Q160 18 196 8" fill="none" :stroke="c()" stroke-width="5" stroke-linecap="round" />
  </svg>

  <!-- Dots burst -->
  <svg v-else-if="type === 'dots'" :width="size" :height="size" viewBox="0 0 100 100">
    <circle cx="24" cy="30" r="4" :fill="c()" />
    <circle cx="60" cy="18" r="4" :fill="c()" />
    <circle cx="78" cy="48" r="4" :fill="c()" />
    <circle cx="40" cy="66" r="4" :fill="c()" />
    <circle cx="72" cy="78" r="4" :fill="c()" />
  </svg>

  <!-- Mic -->
  <svg v-else-if="type === 'mic'" :width="size" :height="size" viewBox="0 0 100 100">
    <rect x="38" y="14" width="24" height="44" rx="12" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M26 48 Q26 74 50 74 Q74 74 74 48" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" />
    <path d="M50 74 L50 88 M36 90 L64 90" fill="none" :stroke="c()" stroke-width="3.4" stroke-linecap="round" />
  </svg>

  <!-- Talisman 부적: 손그림 금빛 종이 + 붉은 기호 -->
  <svg v-else-if="type === 'talisman'" :width="size" :height="size" viewBox="0 0 100 100">
    <!-- 종이 (살짝 기울고 우는 외곽선) -->
    <path d="M37 11 Q51 9 65 13 Q63 50 61 89 Q49 91 35 87 Q36 49 37 11 Z" fill="#f6d36b" stroke="#3f372c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <!-- 붉은 기호 (휘갈긴 부적 글씨) -->
    <path d="M49 21 L49 42" stroke="#d6452e" stroke-width="3" stroke-linecap="round" />
    <path d="M41 28 Q49 26 57 29 M42 37 Q50 35 56 38" fill="none" stroke="#d6452e" stroke-width="2.6" stroke-linecap="round" />
    <path d="M43 50 Q57 49 54 60 Q52 68 43 64" fill="none" stroke="#d6452e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M42 75 Q49 73 57 76" fill="none" stroke="#d6452e" stroke-width="2.6" stroke-linecap="round" />
    <!-- 반짝임 -->
    <path d="M70 24 Q72 30 78 31 Q72 33 70 39 Q68 33 62 31 Q68 30 70 24 Z" fill="#f0b429" stroke="#f0b429" stroke-width="1" stroke-linejoin="round" />
  </svg>

  <!-- 막써장 로고: 낙서 루프 + 연필촉 + 얼굴 -->
  <svg v-else-if="type === 'logo'" :width="size" :height="size" viewBox="0 0 120 120">
    <path d="M30 84 Q14 70 24 50 Q36 28 64 30 Q92 32 96 56 Q98 74 80 80 Q66 84 60 72 Q56 62 66 58 Q76 56 78 66" fill="none" stroke="#e8763c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M86 86 L104 104" fill="none" stroke="#f0b429" stroke-width="5" stroke-linecap="round" />
    <path d="M99 99 L108 108 L110 96 Z" fill="#f0b429" stroke="#f0b429" stroke-linejoin="round" />
    <circle cx="44" cy="48" r="3.5" fill="#3f372c" />
    <circle cx="62" cy="46" r="3.5" fill="#3f372c" />
    <path d="M44 60 Q54 68 64 58" fill="none" stroke="#3f372c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>
