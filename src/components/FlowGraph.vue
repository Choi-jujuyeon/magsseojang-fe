<script setup>
import { ref, computed } from "vue";
import { NODE_TYPES, NODE_HINTS } from "../data/demo.js";
import { wrapNodeText, findLastMeaningfulNode } from "../utils/graphUtils.js";

const props = defineProps({
  segments:          { type: Array,  default: () => [] },
  relations:         { type: Array,  default: () => [] },
  recommendations:   { type: Array,  default: () => [] },
  showRecommendations: { type: Boolean, default: false },
  triggerSegmentId:  { type: [String, Number], default: null },
  compact:           { type: Boolean, default: false },
});

const popNode = ref(null);

const TYPE_LAYOUT = {
  fact:          { x: 71,  baseY: 85,  step: 95, max: 4 },
  interpretation:{ x: 334, baseY: 65,  step: 95, max: 2 },
  emotion:       { x: 334, baseY: 235, step: 95, max: 2 },
  worry:         { x: 597, baseY: 65,  step: 95, max: 2 },
  action_intent: { x: 597, baseY: 235, step: 95, max: 2 },
  action:        { x: 597, baseY: 235, step: 95, max: 2 },
};

const REC_X     = 860;
const REC_BASE_Y = 40;
const REC_STEP   = 120;

const EMOTION_SUBTYPES = {
  joy:      { ko: "행복",   color: "#f59e0b", soft: "#fef3c7" },
  sadness:  { ko: "슬픔",   color: "#60a5fa", soft: "#dbeafe" },
  anger:    { ko: "분노",   color: "#dc2626", soft: "#fee2e2" },
  fear:     { ko: "불안",   color: "#7c3aed", soft: "#ede9fe" },
  disgust:  { ko: "혐오",   color: "#78716c", soft: "#f5f5f4" },
  surprise: { ko: "놀람",   color: "#0891b2", soft: "#cffafe" },
};

const GRAPH_NODES = computed(() => {
  const byType = {};
  for (const key of Object.keys(TYPE_LAYOUT)) byType[key] = [];
  props.segments
    .filter((s) => s.type && byType[s.type] !== undefined)
    .forEach((s) => byType[s.type].push(s));

  const nodes = [];
  for (const [type, layout] of Object.entries(TYPE_LAYOUT)) {
    (byType[type] || []).slice(0, layout.max).forEach((seg, i) => {
      const emotionMeta = type === "emotion" && seg.subtype ? EMOTION_SUBTYPES[seg.subtype] : null;
      const typeLabel = emotionMeta ? emotionMeta.ko : (NODE_TYPES[type]?.ko ?? type);
      nodes.push({
        id:        seg.id,
        x:         layout.x,
        y:         layout.baseY + i * layout.step,
        lines:     wrapNodeText(seg.content),
        type:      seg.type,
        typeLabel,
        color:     emotionMeta?.color ?? NODE_TYPES[seg.type]?.color ?? "#b8a98c",
        soft:      emotionMeta?.soft  ?? NODE_TYPES[seg.type]?.soft  ?? "#f5ead6",
        hero:      seg.id === props.triggerSegmentId,
        content:   seg.content,
        hint:      NODE_HINTS[seg.type] ?? "",
      });
    });
  }
  return nodes;
});

const REC_NODES = computed(() => {
  if (!props.showRecommendations || !props.recommendations.length) return [];
  return props.recommendations.slice(0, 3).map((rec, i) => ({
    id:      "rec-" + i,
    x:       REC_X,
    y:       REC_BASE_Y + i * REC_STEP,
    lines:   wrapNodeText(rec.title),
    type:    "ai_recommendation",
    color:   NODE_TYPES.ai_recommendation.color,
    soft:    NODE_TYPES.ai_recommendation.soft,
    hero:    false,
    content: rec.title,
    hint:    rec.description,
  }));
});

const LAST_NODE = computed(() => findLastMeaningfulNode(GRAPH_NODES.value, props.relations));

const legendItems = computed(() => {
  const seen = new Set(GRAPH_NODES.value.map((n) => n.type));
  const order = ["fact", "interpretation", "emotion", "worry", "action", "action_intent"];
  const items = order
    .filter((t) => seen.has(t))
    .map((t) => ({ ko: NODE_TYPES[t].ko, color: NODE_TYPES[t].color }));
  if (props.showRecommendations && REC_NODES.value.length) {
    items.push({ ko: NODE_TYPES.ai_recommendation.ko, color: NODE_TYPES.ai_recommendation.color });
  }
  return items;
});

const vbWidth  = computed(() => props.showRecommendations && REC_NODES.value.length ? 1100 : 860);
const vbHeight = computed(() => {
  const allNodes = [...GRAPH_NODES.value, ...REC_NODES.value];
  if (!allNodes.length) return 400;
  const maxY = Math.max(...allNodes.map(n => n.y + (n.lines?.length > 1 ? 72 : 58)));
  return Math.max(400, maxY + 30);
});
const viewBoxStr = computed(() => `0 0 ${vbWidth.value} ${vbHeight.value}`);

// Edge path between two graph nodes (node center coords)
function edgePath(from, to) {
  const dx = to.x - from.x;
  if (Math.abs(dx) < 60) {
    const sx = from.x + 96, ex = to.x + 96;
    const midY = (from.y + to.y) / 2;
    return `M ${sx} ${from.y + 36} C ${sx} ${midY} ${ex} ${midY} ${ex} ${to.y - 38}`;
  } else if (dx > 0) {
    return `M ${from.x + 192} ${from.y} C ${from.x + 240} ${from.y} ${to.x - 48} ${to.y} ${to.x + 2} ${to.y}`;
  } else {
    return `M ${from.x} ${from.y} C ${from.x - 48} ${from.y} ${to.x + 240} ${to.y} ${to.x + 190} ${to.y}`;
  }
}

// Dashed edge from last main node to recommendation node
function recEdgePath(from, to) {
  return `M ${from.x + 192} ${from.y} C ${from.x + 260} ${from.y} ${to.x - 60} ${to.y} ${to.x + 2} ${to.y}`;
}

function openModal(node) {
  popNode.value = node;
}
function closeModal() {
  popNode.value = null;
}
</script>

<template>
  <div style="position: relative">
    <!-- Legend -->
    <div v-if="legendItems.length" style="display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 14px">
      <span v-for="l in legendItems" :key="l.ko" class="fg-dotchip">
        <span class="fg-dot" :style="{ background: l.color }" />
        <span style="font-size: 13px; font-weight: 600">{{ l.ko }}</span>
      </span>
    </div>

    <!-- Graph -->
    <div class="fg-wrap">
      <template v-if="GRAPH_NODES.length">
        <svg
          :class="['fg-svg', { compact }]"
          :viewBox="viewBoxStr"
          role="img"
          aria-label="사고 흐름 구조 그래프"
        >
          <defs>
            <marker id="fg-arrow" markerWidth="7" markerHeight="10" refX="6" refY="5" orient="auto">
              <path d="M1,1 L6,5 L1,9" fill="none" stroke="#b8a98c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="fg-arrow-rec" markerWidth="7" markerHeight="10" refX="6" refY="5" orient="auto">
              <path d="M1,1 L6,5 L1,9" fill="none" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
          </defs>

          <!-- Main edges -->
          <template v-for="rel in relations" :key="rel.from + '-' + rel.to">
            <path
              v-if="GRAPH_NODES.some((n) => n.id === rel.from) && GRAPH_NODES.some((n) => n.id === rel.to)"
              :d="edgePath(GRAPH_NODES.find((n) => n.id === rel.from), GRAPH_NODES.find((n) => n.id === rel.to))"
              fill="none"
              stroke="#b8a98c"
              stroke-width="2.4"
              stroke-linecap="round"
              marker-end="url(#fg-arrow)"
            />
          </template>

          <!-- Recommendation edges (dashed, green) -->
          <template v-if="showRecommendations && LAST_NODE && REC_NODES.length">
            <path
              v-for="(rn, i) in REC_NODES"
              :key="'re-' + i"
              :d="recEdgePath(LAST_NODE, rn)"
              fill="none"
              stroke="#22c55e"
              stroke-width="2"
              stroke-dasharray="6 4"
              stroke-linecap="round"
              marker-end="url(#fg-arrow-rec)"
            />
          </template>

          <!-- Main graph nodes -->
          <g
            v-for="(n, i) in GRAPH_NODES"
            :key="n.id ?? i"
            :transform="`translate(${n.x},${n.y - 36})`"
            style="cursor: pointer"
            @click="openModal(n)"
          >
            <rect
              x="0" y="0" width="192"
              :height="n.lines.length > 1 ? 72 : 58"
              rx="20"
              :fill="n.soft" :stroke="n.color"
              :stroke-width="n.hero ? 3.4 : 2.6"
            />
            <circle cx="20" cy="29" r="7" :fill="n.color" />
            <text x="35" :y="n.lines.length > 1 ? 23 : 25" class="fg-node-type" :fill="n.color">
              {{ n.typeLabel }}
            </text>
            <text x="35" :y="n.lines.length > 1 ? 41 : 44" class="fg-node-text">
              <tspan v-for="(line, li) in n.lines" :key="li" :x="35" :dy="li === 0 ? 0 : 16">{{ line }}</tspan>
            </text>
          </g>

          <!-- Recommendation nodes -->
          <g
            v-for="(n, i) in REC_NODES"
            :key="n.id"
            :transform="`translate(${n.x},${n.y - 36})`"
            style="cursor: pointer"
            @click="openModal(n)"
          >
            <rect
              x="0" y="0" width="192"
              :height="n.lines.length > 1 ? 72 : 58"
              rx="20"
              :fill="n.soft" :stroke="n.color"
              stroke-width="2.6"
              stroke-dasharray="6 3"
            />
            <circle cx="20" cy="29" r="7" :fill="n.color" />
            <text x="35" :y="n.lines.length > 1 ? 23 : 25" class="fg-node-type" :fill="n.color">
              {{ NODE_TYPES.ai_recommendation.ko }}
            </text>
            <text x="35" :y="n.lines.length > 1 ? 41 : 44" class="fg-node-text">
              <tspan v-for="(line, li) in n.lines" :key="li" :x="35" :dy="li === 0 ? 0 : 16">{{ line }}</tspan>
            </text>
          </g>
        </svg>
      </template>
      <p v-else class="fg-empty">아직 연결할 생각 조각이 없어요.</p>
    </div>

    <!-- Node detail modal -->
    <div
      v-if="popNode"
      class="fg-modal-bg"
      @click="closeModal"
    >
      <div class="fg-modal-inner" @click.stop>
        <div class="fg-modal-box" :style="{ borderColor: popNode.color }">
          <div style="padding: 22px 22px 24px">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px">
              <span :style="{ width: '16px', height: '16px', borderRadius: '50%', background: popNode.color, flexShrink: 0 }" />
              <span class="hand fg-modal-type" :style="{ color: popNode.color }">{{ NODE_TYPES[popNode.type]?.ko ?? popNode.type }}</span>
            </div>
            <p class="fg-modal-content">{{ popNode.content }}</p>
            <div class="fg-modal-divider" />
            <p class="fg-modal-hint">{{ popNode.hint }}</p>
            <button class="fg-modal-close tap" :style="{ background: popNode.soft }" @click="closeModal">닫기</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fg-wrap {
  width: 100%;
  overflow-x: auto;
  margin-top: 4px;
}
.fg-svg {
  width: 100%;
  height: auto;
  display: block;
  min-width: 480px;
}
.fg-empty {
  font-size: 13px;
  color: var(--ink-soft, #a59a84);
  font-weight: 500;
  margin: 16px 0 0;
}
.fg-dotchip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.fg-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}
.fg-node-type {
  font-size: 13px;
  font-weight: 900;
  font-family: inherit;
}
.fg-node-text {
  font-size: 13px;
  font-weight: 800;
  fill: #3f3528;
  font-family: inherit;
}

/* Modal */
.fg-modal-bg {
  position: absolute;
  inset: 0;
  z-index: 10;
  background: rgba(28, 22, 16, 0.75);
  border-radius: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.fg-modal-inner {
  width: 100%;
  max-width: 400px;
  animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both;
}
.fg-modal-box {
  background: var(--card, #fffaf0);
  border: 3px solid;
  border-radius: 20px;
  box-shadow: 4px 5px 0 rgba(63, 55, 44, 0.18);
}
.fg-modal-type {
  font-size: 22px;
  font-family: var(--body, inherit);
}
.fg-modal-content {
  font-size: 17px;
  line-height: 1.5;
  font-weight: 600;
  margin: 0 0 14px;
  color: var(--ink, #3f372c);
}
.fg-modal-divider {
  border-top: 2px dashed var(--line, #c8b89a);
  padding-top: 12px;
  margin-bottom: 12px;
}
.fg-modal-hint {
  font-size: 13.5px;
  line-height: 1.65;
  margin: 0 0 16px;
  color: var(--ink-soft, #a59a84);
  font-weight: 500;
}
.fg-modal-close {
  width: 100%;
  padding: 10px;
  border-radius: 12px;
  border: none;
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
  color: var(--ink, #3f372c);
  font-family: var(--body, inherit);
}
</style>
