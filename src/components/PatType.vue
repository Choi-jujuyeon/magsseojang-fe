<script setup>
// 이번 주 가장 잦은 사고 흐름 유형 카드
import SketchBox from './SketchBox.vue'
import Doodles from './Doodles.vue'
import { PATTERN } from '../data/demo.js'

const p = PATTERN
</script>

<template>
  <SketchBox fill="#ede7f7" :radius="18" filter="wobC" :sw="2.4" style="height: 100%">
    <div style="padding: 16px 18px; display: flex; align-items: center; gap: 14px; height: 100%">
      <Doodles type="spiral" :size="46" color="#7a64bf" />
      <div>
        <div style="font-size: 12.5px; color: #6a5a9a; font-weight: 700">이번 주 가장 잦은 흐름</div>
        <div class="hand" style="font-size: 29px; color: #5a4a8a; line-height: 1.1">{{ p.flowType }}</div>
      </div>
    </div>
  </SketchBox>
</template>
