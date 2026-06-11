<script setup>
// 가장 자주 반복된 해석 카드
import SketchBox from './SketchBox.vue'
import { PATTERN } from '../data/demo.js'

const p = PATTERN
</script>

<template>
  <SketchBox fill="var(--card)" :radius="18" filter="wobA" :sw="2.4" style="height: 100%">
    <div style="padding: 16px 18px">
      <div style="font-size: 12.5px; color: var(--ink-soft); font-weight: 700; margin-bottom: 8px">가장 자주 반복된 해석</div>
      <div style="display: flex; align-items: center; gap: 10px">
        <span class="hand" style="font-size: 24px; color: #e2553e; flex: 1; line-height: 1.2">{{ p.loop.label }}</span>
        <SketchBox fill="#fadfd9" :radius="20" filter="wobD" :sw="2">
          <span class="hand" style="display: block; padding: 3px 13px; font-size: 18px; color: #e2553e">{{ p.loop.count }}회</span>
        </SketchBox>
      </div>
      <div style="display: flex; gap: 5px; margin-top: 14px">
        <div
          v-for="i in 6" :key="i"
          :style="{
            flex: 1, height: '30px', borderRadius: '6px',
            background: i <= p.loop.count ? '#e2553e' : '#f0e2c8',
            opacity: i <= p.loop.count ? (0.5 + (i - 1) * 0.1) : 1,
          }"
        />
      </div>
    </div>
  </SketchBox>
</template>
