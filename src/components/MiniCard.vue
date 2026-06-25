<script setup>
// 홈/기록에서 쓰는 작은 인사이트 카드
import SketchBox from "./SketchBox.vue";
import TagChip from "./TagChip.vue";
import { NODE_TYPES } from "../data/demo.js";

const props = defineProps({
  card: { type: Object, required: true },
  clickable: { type: Boolean, default: false },
});
const emit = defineEmits(["click"]);
const mood = () => NODE_TYPES[props.card.mood] || NODE_TYPES.interpretation;

const TAG_COLORS = { '#행복': '#e8b800', '#분노': '#e2553e', '#혐오': '#4caf72', '#불안': '#7a64bf', '#슬픔': '#4a90d9', '#놀람': '#e8763c' };
function tagColor(t) { return TAG_COLORS[t] ?? '#7a64bf'; }
</script>

<template>
  <div :class="{ tap: clickable }" :style="{ cursor: clickable ? 'pointer' : 'default' }" @click="clickable && emit('click')">
    <SketchBox fill="var(--card)" :radius="18" filter="wobA" :sw="2.4">
      <div style="padding: 14px 16px; height: 189px; box-sizing: border-box; overflow: hidden">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px">
          <span style="font-size: 13px; color: var(--ink-soft); font-weight: 700">{{ card.date }}</span>
          <img v-if="card.emotionImage" :src="card.emotionImage" alt="" style="width: 28px; height: 28px; object-fit: contain" />
          <span v-else :style="{ width: '12px', height: '12px', borderRadius: '50%', background: mood().color }" />
        </div>
        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px">
          <TagChip v-for="t in card.tags" :key="t" :color="tagColor(t)">{{ t }}</TagChip>
        </div>
        <p class="hand" style="font-size: 20px; line-height: 1.3; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden">{{ card.oneLine }}</p>
        <div style="display: flex; align-items: center; gap: 6px; margin-top: 8px; color: #b8852a">
          <span style="font-size: 14px">✦</span>
          <span style="font-size: 13.5px; font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden">{{ card.remember }}</span>
        </div>
      </div>
    </SketchBox>
  </div>
</template>
