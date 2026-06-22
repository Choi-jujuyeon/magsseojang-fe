<script setup>
// 화면 뒤에 흩어진 떠다니는 낙서들
// items: [{ type, size, color, x, y, rot, op }]
// type이 'img'이면 src 속성으로 이미지 경로를 받음
import Doodles from './Doodles.vue'

defineProps({
  items: { type: Array, default: () => [] },
  fullWidth: { type: Boolean, default: false },
})
</script>

<template>
  <div class="scatter-bg" :style="fullWidth
    ? 'position:absolute;top:0;bottom:0;left:50%;transform:translateX(-50%);width:100vw;overflow:hidden;pointer-events:none;z-index:0'
    : 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0'">
    <div
      v-for="(it, i) in items" :key="i"
      class="float"
      :style="{
        position: 'absolute', left: it.x, top: it.y,
        opacity: it.op ?? 0.9, transform: `rotate(${it.rot || 0}deg)`,
        animationDelay: (i * 0.5) + 's', animationDuration: (4.5 + (i % 3)) + 's',
      }"
    >
      <img v-if="it.src" :src="it.src" :width="it.size" :height="it.size" style="display: block; object-fit: contain" />
      <Doodles v-else :type="it.type" :size="it.size" :color="it.color" />
    </div>
  </div>
</template>
