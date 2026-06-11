<script setup>
// 노드 상세 팝업 모달
import SketchBox from './SketchBox.vue'
import SketchButton from './SketchButton.vue'
import { NODE_TYPES, NODE_HINTS } from '../data/demo.js'

const props = defineProps({
  node: { type: Object, required: true },
})
const emit = defineEmits(['close'])

const m = () => NODE_TYPES[props.node.type]
const hint = () => NODE_HINTS[props.node.type]
</script>

<template>
  <div class="modal-bg" @click="emit('close')">
    <div style="width: 100%; max-width: 460px; animation: popIn .3s cubic-bezier(.2,.8,.3,1.2) both" @click.stop>
      <SketchBox fill="var(--card)" :stroke="m().color" :radius="22" filter="wobC" :sw="3">
        <div style="padding: 24px 24px 26px">
          <div style="display: flex; align-items: center; gap: 9px; margin-bottom: 12px">
            <span :style="{
              width: '18px', height: '18px', borderRadius: '50%', background: m().color,
              border: node.type === 'action' ? '2px solid #3f372c' : 'none',
            }" />
            <span class="hand" :style="{ fontSize: '25px', color: m().color, whiteSpace: 'nowrap' }">{{ m().ko }}</span>
          </div>
          <div v-if="node.q" class="hand" style="font-size: 19px; color: var(--ink-soft); margin-bottom: 4px">{{ node.q }}</div>
          <p style="font-size: 18px; line-height: 1.5; font-weight: 600; margin: 0 0 16px">{{ node.text }}</p>
          <div style="border-top: 2px dashed var(--line); padding-top: 14px">
            <p style="font-size: 14.5px; line-height: 1.65; margin: 0; color: var(--ink-soft); font-weight: 500">💬 {{ hint() }}</p>
          </div>
          <div style="margin-top: 18px">
            <SketchButton full :fill="m().soft" filter="wobB" @click="emit('close')">닫기</SketchButton>
          </div>
        </div>
      </SketchBox>
    </div>
  </div>
</template>
