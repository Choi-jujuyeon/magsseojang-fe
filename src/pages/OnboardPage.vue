<script setup>
// S04~S06 — 온보딩 3단계
import { ref, computed } from 'vue'
import SketchButton from '../components/SketchButton.vue'
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'
import { ONBOARD } from '../data/demo.js'

const emit = defineEmits(['done'])

const i = ref(0)
const o = computed(() => ONBOARD[i.value])
const last = computed(() => i.value === ONBOARD.length - 1)

const SCATTER = [
  { type: 'star', size: 26, color: '#d96cb0', x: '10%', y: '8%', rot: -10, op: 0.7 },
  { type: 'squiggle', size: 60, color: '#6aa9e0', x: '70%', y: '12%', rot: 8, op: 0.6 },
  { type: 'dots', size: 34, color: '#5aa860', x: '84%', y: '60%', op: 0.7 },
]
</script>

<template>
  <div class="screen-anim" style="flex: 1; position: relative; display: flex; flex-direction: column; padding: 0 28px">
    <ScatterBg :items="SCATTER" />

    <!-- 진행 점 -->
    <div style="display: flex; gap: 8px; justify-content: center; padding-top: 26px; z-index: 2">
      <span
        v-for="(_, k) in ONBOARD" :key="k"
        :style="{
          height: '8px', borderRadius: '8px', transition: 'all .3s',
          width: k === i ? '28px' : '8px', background: k === i ? '#e8763c' : '#d8c9a6',
        }"
      />
    </div>

    <div :key="i" class="screen-anim" style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; z-index: 2; gap: 4px">
      <!-- 아트 -->
      <div class="float" style="margin-bottom: 18px">
        <div v-if="o.art === 'blob'" style="position: relative">
          <Doodles type="blob" :size="150" />
          <div style="position: absolute; top: -14px; right: -22px"><Doodles type="sparkle" :size="34" color="#f0b429" /></div>
          <div style="position: absolute; bottom: 4px; left: -26px"><Doodles type="heart" :size="28" /></div>
        </div>
        <svg v-else-if="o.art === 'scribble'" width="190" height="150" viewBox="0 0 190 150">
          <path d="M20 120 Q10 80 40 70 Q70 62 60 40 Q52 22 86 24 Q120 26 110 54 Q104 78 132 74 Q166 70 158 104 Q154 126 120 122" fill="none" stroke="#e2553e" stroke-width="4" stroke-linecap="round" />
          <path d="M40 100 Q70 110 100 96 Q130 84 160 100" fill="none" stroke="#6aa9e0" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="2 10" />
          <circle cx="150" cy="40" r="6" fill="#f0b429" />
          <path d="M30 40 L36 30 M30 30 L36 40" stroke="#5aa860" stroke-width="3" stroke-linecap="round" />
        </svg>
        <svg v-else width="180" height="160" viewBox="0 0 180 160">
          <g v-for="([c, y], k) in [['#4a90d9', 30], ['#e2553e', 70], ['#e7b008', 110]]" :key="k">
            <ellipse :cx="50 + k * 30" :cy="y" rx="26" ry="17" fill="none" :stroke="c" stroke-width="3.5" />
            <path v-if="k < 2" :d="`M${56 + k * 30} ${y + 14} Q${70 + k * 30} ${y + 28} ${78 + k * 30} ${y + 26}`" fill="none" stroke="#3f372c" stroke-width="3" stroke-linecap="round" />
          </g>
          <path d="M120 130 L150 145" stroke="#5aa860" stroke-width="3.5" stroke-linecap="round" />
          <path d="M144 140 L152 147 L150 137" fill="#5aa860" />
        </svg>
      </div>

      <div class="hand" style="font-size: 22px; color: var(--ink-soft); font-weight: 400">{{ o.lead }}</div>
      <div style="position: relative; display: inline-block; margin: 2px 0 6px">
        <span class="hand" style="font-size: 38px; line-height: 1.15">{{ o.big }}</span>
        <div style="position: absolute; left: -4px; right: -4px; bottom: -6px">
          <Doodles type="underline" :size="260" color="#f0b429" />
        </div>
      </div>
      <div v-if="o.tail" class="hand" style="font-size: 26px">{{ o.tail }}</div>
      <p style="white-space: pre-line; font-size: 15.5px; color: var(--ink-soft); line-height: 1.75; margin-top: 16px; font-weight: 500">{{ o.body }}</p>
    </div>

    <div style="padding-bottom: 34px; z-index: 2; display: flex; flex-direction: column; gap: 12px; max-width: 430px; width: 100%; margin: 0 auto">
      <SketchButton
        full big
        :fill="last ? '#5aa860' : '#fff7e6'"
        :color="last ? '#fff' : '#3f372c'"
        stroke="#3f372c" filter="wobB"
        @click="last ? emit('done') : i++"
      >
        {{ last ? '시작하기 ✏️' : '다음' }}
      </SketchButton>
      <button v-if="!last" class="tap" style="border: none; background: none; cursor: pointer; color: var(--ink-soft)" @click="emit('done')">
        <span class="hand" style="font-size: 16px">건너뛰기</span>
      </button>
    </div>
  </div>
</template>
