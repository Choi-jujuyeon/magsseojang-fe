<script setup>
// 이번 주 감정 비율 카드
import SketchBox from './SketchBox.vue'
import { PATTERN } from '../data/demo.js'

const p = PATTERN
</script>

<template>
  <SketchBox fill="var(--card)" :radius="18" filter="wobB" :sw="2.4" style="height: 100%">
    <div style="padding: 16px 18px">
      <div style="font-size: 12.5px; color: var(--ink-soft); font-weight: 700; margin-bottom: 12px">이번 주 감정 비율</div>
      <div style="display: flex; height: 26px; border-radius: 8px; overflow: hidden; border: 2px solid #3f372c">
        <div v-for="(e, i) in p.emotionMix" :key="i" :style="{ width: e.pct + '%', background: e.color }" />
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 7px 14px; margin-top: 12px">
        <span v-for="(e, i) in p.emotionMix" :key="i" class="dotchip" style="font-weight: 600">
          <span :style="{ width: '11px', height: '11px', borderRadius: '50%', background: e.color }" />
          <span style="font-size: 13px">{{ e.ko }} {{ e.pct }}%</span>
        </span>
      </div>
    </div>
  </SketchBox>
</template>
