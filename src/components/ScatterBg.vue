<script setup>
// 화면 뒤에 흩어진 떠다니는 낙서들
// items: [{ type, size, color, x, y, rot, op }]
import Doodles from './Doodles.vue'

defineProps({
  items: { type: Array, default: () => [] },
})
</script>

<template>
  <div class="scatter-bg" style="position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0">
    <div
      v-for="(it, i) in items" :key="i"
      class="float"
      :style="{
        position: 'absolute', left: it.x, top: it.y,
        opacity: it.op ?? 0.9, transform: `rotate(${it.rot || 0}deg)`,
        animationDelay: (i * 0.5) + 's', animationDuration: (4.5 + (i % 3)) + 's',
      }"
    >
      <Doodles :type="it.type" :size="it.size" :color="it.color" />
    </div>
  </div>
</template>
