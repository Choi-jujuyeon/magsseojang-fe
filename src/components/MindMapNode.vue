<script setup>
// 마인드맵 트리 노드 (재귀) — 컴팩트: 유형 라벨 위 + 텍스트 아래
import SketchBox from './SketchBox.vue'
import { NODE_TYPES } from '../data/demo.js'

const props = defineProps({
  node: { type: Object, required: true },
  depth: { type: Number, default: 0 },
})
const emit = defineEmits(['node'])

const FILTERS = ['wobA', 'wobB', 'wobC', 'wobD', 'wobA']
const m = () => NODE_TYPES[props.node.type]
const hasChildren = () => props.node.children && props.node.children.length > 0
const isMulti = () => props.node.children && props.node.children.length > 1
</script>

<template>
  <div style="display: flex; flex-direction: column; align-items: center; min-width: 130px">
    <button
      class="tap"
      style="border: none; background: none; cursor: pointer; padding: 0; width: 100%; max-width: 160px"
      @click="emit('node', node)"
    >
      <SketchBox :fill="m().soft" :stroke="m().color" :radius="16" :filter="FILTERS[depth % 4]" :sw="2.4">
        <div style="padding: 14px 20px 16px; display: flex; flex-direction: column; align-items: center; gap: 6px">
          <span class="hand" :style="{ fontSize: '13px', fontWeight: 800, color: m().color }">{{ m().ko }}</span>
          <div style="font-size: 17px; font-weight: 700; color: #2f2920; line-height: 1.45; text-align: center">{{ node.text }}</div>
        </div>
      </SketchBox>
    </button>

    <template v-if="hasChildren()">
      <!-- 자식 여러 개: 가로 분기 -->
      <div v-if="isMulti()" style="display: flex; position: relative">
        <div
          v-for="child in node.children" :key="child.id"
          style="display: flex; flex-direction: column; align-items: center; padding: 0 8px"
        >
          <div style="display: flex; flex-direction: column; align-items: center; padding-top: 16px">
            <div style="font-size: 11px; color: var(--ink-soft); font-weight: 700; margin-bottom: 4px; white-space: nowrap">{{ child.rel }}</div>
            <svg width="20" height="28" viewBox="0 0 20 32" style="display: block">
              <path d="M10 2 Q10 16 10 22" fill="none" stroke="#b8a98c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M4 17 L10 24 L16 17" fill="none" stroke="#b8a98c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
          <MindMapNode :node="child" :depth="depth + 1" @node="emit('node', $event)" />
        </div>
      </div>
      <!-- 자식 하나: 세로 연결 -->
      <template v-else>
        <div style="display: flex; flex-direction: column; align-items: center; padding-top: 10px">
          <div style="font-size: 11px; color: var(--ink-soft); font-weight: 700; white-space: nowrap">{{ node.children[0].rel }}</div>
          <svg width="20" height="28" viewBox="0 0 20 32" style="display: block">
            <path d="M10 2 Q10 16 10 22" fill="none" stroke="#b8a98c" stroke-width="2.4" stroke-linecap="round" />
            <path d="M4 17 L10 24 L16 17" fill="none" stroke="#b8a98c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <MindMapNode :node="node.children[0]" :depth="depth + 1" @node="emit('node', $event)" />
      </template>
    </template>
  </div>
</template>
