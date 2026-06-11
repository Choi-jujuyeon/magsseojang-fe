<script setup>
// 마인드맵 트리 컨테이너 (가로 스크롤)
import MindMapNode from './MindMapNode.vue'
import { TREE } from '../data/demo.js'

const emit = defineEmits(['node'])
</script>

<template>
  <div style="overflow-x: auto; padding-bottom: 8px">
    <div style="display: inline-flex; justify-content: center; min-width: 100%">
      <MindMapNode :node="TREE" :depth="0" @node="emit('node', $event)" />
    </div>
  </div>
</template>
