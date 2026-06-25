<script setup>
// 이번 주 가장 잦은 사고 흐름 유형 카드
import SketchBox from './SketchBox.vue'
import Doodles from './Doodles.vue'

defineProps({
  flowType: String,   // e.g. '해석과다형' | null
  loading: Boolean,
  error: Boolean,
})
</script>

<template>
  <SketchBox fill="#ede7f7" :radius="18" filter="wobC" :sw="2.4" style="height: 100%">
    <div style="padding: 16px 18px; display: flex; align-items: center; gap: 14px; height: 100%">
      <Doodles type="spiral" :size="46" color="#7a64bf" />
      <div>
        <div style="font-size: 12.5px; color: #6a5a9a; font-weight: 700">이번 주 가장 잦은 흐름</div>
        <template v-if="loading">
          <div style="font-size: 13px; color: #6a5a9a">불러오는 중...</div>
        </template>
        <template v-else-if="error || !flowType">
          <div style="font-size: 13px; color: #6a5a9a">데이터를 불러오지 못했어요</div>
        </template>
        <template v-else>
          <div class="hand" style="font-size: 29px; color: #5a4a8a; line-height: 1.1">{{ flowType }}</div>
        </template>
      </div>
    </div>
  </SketchBox>
</template>
