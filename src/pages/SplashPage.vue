<script setup>
// S01 — 스플래시
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'

const SCATTER = [
  { type: 'sun', size: 92, x: '8%', y: '11%', rot: -8, op: 0.95 },
  { type: 'cloud', size: 118, x: '62%', y: '7%', rot: 0, op: 0.9 },
  { type: 'star', size: 66, color: '#d96cb0', x: '80%', y: '22%', rot: 12, op: 0.9 },
  { type: 'heart', size: 50, x: '15%', y: '31%', rot: -10, op: 0.85 },
  { type: 'sprout', size: 80, x: '10%', y: '72%', rot: 0, op: 0.9 },
  { type: 'spiral', size: 70, x: '78%', y: '68%', rot: 8, op: 0.85 },
  { type: 'squiggle', size: 130, x: '58%', y: '82%', rot: -6, op: 0.8 },
  { type: 'star', size: 50, color: '#5aa860', x: '28%', y: '83%', rot: -14, op: 0.85 },
  { type: 'flower', size: 64, x: '86%', y: '46%', rot: 6, op: 0.8 },
  { type: 'sparkle', size: 44, color: '#e8763c', x: '6%', y: '52%', rot: 0, op: 0.8 },
]
</script>

<template>
  <div class="screen-anim" style="flex: 1; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px">
    <ScatterBg :items="SCATTER" />
    <div style="position: relative; z-index: 2; text-align: center">
      <div style="animation: popIn .6s cubic-bezier(.2,.8,.3,1.2) both">
        <Doodles type="logo" :size="168" />
      </div>
      <div class="hand" style="font-size: 84px; margin-top: 8px; letter-spacing: 3px; animation: popIn .6s .12s cubic-bezier(.2,.8,.3,1.2) both">막써장</div>
      <div style="position: relative; display: inline-block; margin-top: 4px; animation: screenIn .5s .3s both">
        <span class="hand-300" style="font-size: 30px; color: var(--ink-soft); white-space: nowrap">생각을 그냥 던져두는 곳</span>
        <div style="position: absolute; left: 0; right: 0; bottom: -10px">
          <Doodles type="underline" :size="300" color="#e8763c" />
        </div>
      </div>
    </div>
    <div style="position: absolute; bottom: 34px; display: flex; gap: 7px; z-index: 2">
      <span
        v-for="i in 3" :key="i"
        :style="{
          width: '9px', height: '9px', borderRadius: '50%', background: '#3f372c',
          opacity: 0.25, animation: `floaty 1s ${(i - 1) * 0.15}s infinite ease-in-out`,
        }"
      />
    </div>
  </div>
</template>
