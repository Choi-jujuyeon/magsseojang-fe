<script setup>
// S03 — 소셜 로그인 진행 중 (1초 후 자동 이동)
import { onMounted, onUnmounted } from 'vue'
import Doodles from '../components/Doodles.vue'

const emit = defineEmits(['done'])

let timer
onMounted(() => { timer = setTimeout(() => emit('done'), 1000) })
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="screen-anim" style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px">
    <div class="float"><Doodles type="logo" :size="84" /></div>
    <div style="display: flex; gap: 7px">
      <span
        v-for="i in 3" :key="i"
        :style="{
          width: '11px', height: '11px', borderRadius: '50%', background: '#e8763c',
          animation: `floaty .9s ${(i - 1) * 0.15}s infinite ease-in-out`,
        }"
      />
    </div>
    <div class="hand" style="font-size: 21px; color: var(--ink-soft)">로그인하는 중…</div>
  </div>
</template>
