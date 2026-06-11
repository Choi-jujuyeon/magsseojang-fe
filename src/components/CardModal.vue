<script setup>
// 인사이트 카드 모달 — 상세보기(왼쪽) / 닫기(오른쪽)
import SketchBox from './SketchBox.vue'
import SketchButton from './SketchButton.vue'
import TagChip from './TagChip.vue'
import Doodles from './Doodles.vue'
import { NODE_TYPES } from '../data/demo.js'

const props = defineProps({
  card: { type: Object, required: true },
})
const emit = defineEmits(['save', 'close'])

const m = () => NODE_TYPES[props.card.mood]
</script>

<template>
  <div class="modal-bg" @click="emit('close')">
    <div style="width: 100%; max-width: 440px; animation: popIn .35s cubic-bezier(.2,.8,.3,1.2) both" @click.stop>
      <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
        <div style="padding: 24px 24px 26px; position: relative; overflow: hidden">
          <div style="position: absolute; right: -10px; top: -8px; opacity: 0.25">
            <Doodles type="spiral" :size="70" :color="m().color" />
          </div>
          <div style="text-align: center; margin-bottom: 16px">
            <span class="hand" style="font-size: 22px">오늘의 한 장</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center">
            <span class="hand" style="font-size: 19px; color: var(--ink-soft)">{{ card.date }}</span>
            <span :style="{ width: '16px', height: '16px', borderRadius: '50%', background: m().color }" />
          </div>
          <div style="display: flex; gap: 7px; flex-wrap: wrap; margin: 12px 0 14px">
            <TagChip v-for="t in card.tags" :key="t" color="#7a64bf">{{ t }}</TagChip>
          </div>
          <span style="font-size: 12.5px; color: var(--ink-soft); font-weight: 700; white-space: nowrap">오늘의 사고 패턴 한 줄</span>
          <p class="hand" style="font-size: 27px; line-height: 1.35; margin: 6px 0 20px">“{{ card.oneLine }}”</p>
          <SketchBox fill="#fff3d6" :radius="14" filter="wobD" :sw="2.2">
            <div style="padding: 12px 14px; display: flex; gap: 9px; align-items: center">
              <span style="font-size: 20px">💡</span>
              <div>
                <div style="font-size: 12px; color: #b8852a; font-weight: 700">기억할 것</div>
                <div class="hand" style="font-size: 21px; color: #7a5a1e">{{ card.remember }}</div>
              </div>
            </div>
          </SketchBox>
          <div style="display: flex; gap: 10px; margin-top: 20px">
            <div style="flex: 1.4">
              <SketchButton full fill="#5aa860" color="#fff" stroke="#3f372c" filter="wobB" @click="emit('save')">상세보기</SketchButton>
            </div>
            <div style="flex: 1">
              <SketchButton full fill="var(--card)" filter="wobA" @click="emit('close')">닫기</SketchButton>
            </div>
          </div>
        </div>
      </SketchBox>
    </div>
  </div>
</template>
