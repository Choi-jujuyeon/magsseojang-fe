<script setup>
// 하단 토스트 알림
import SketchBox from './SketchBox.vue'
import Doodles from './Doodles.vue'

defineProps({ msg: String })
</script>

<template>
  <div style="position: fixed; left: 0; right: 0; bottom: 34px; z-index: 200; display: flex; justify-content: center; pointer-events: none; animation: popIn .3s both">
    <SketchBox fill="#5aa860" :radius="22" filter="wobB" :sw="2.4">
      <div class="hand" style="padding: 10px 22px; font-size: 20px; color: #fff; display: flex; align-items: center; gap: 8px">
        <Doodles type="check" :size="18" color="#fff" /> {{ msg }}
      </div>
    </SketchBox>
  </div>
</template>
