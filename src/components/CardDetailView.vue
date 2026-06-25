<script setup>
import { computed, ref, onMounted, onUnmounted } from "vue";
import SketchBox from "./SketchBox.vue";
import SketchButton from "./SketchButton.vue";
import FlowGraph from "./FlowGraph.vue";
import { NODE_TYPES } from "../data/demo.js";
import { fetchFlowRecommendations } from "../api/flow.js";

const props = defineProps({
  flow: { type: Object, required: true },
});

const emit = defineEmits(["close", "bookmark"]);

const scrollEl = ref(null);

// --- 추천 API 상태 ---
const recLoading = ref(false);
const recError = ref(false);
const recommendations = ref([]);

onMounted(async () => {
  document.body.style.overflow = "hidden";
  recLoading.value = true;
  recError.value = false;
  try {
    const res = await fetchFlowRecommendations(props.flow.id);
    recommendations.value = res.data?.recommendations ?? [];
    if (recommendations.value.length) {
      localStorage.setItem('msj-latest-recommendations', JSON.stringify(recommendations.value));
    }
  } catch {
    recError.value = true;
  } finally {
    recLoading.value = false;
  }
});

onUnmounted(() => { document.body.style.overflow = ""; });

const starred = computed(() => props.flow.bookmarked ?? false);

function toggleBookmark() {
  emit("bookmark", {
    ...props.flow,
    bookmarked: !starred.value,
  });
}

function shortText(value, max) {
  if (max === undefined) max = 24;
  const clean = (value ?? "").trim().replace(/\s+/g, " ");
  return clean.length > max ? clean.slice(0, max) + "..." : clean;
}

function formatDate(value) {
  if (!value) return "";
  return value.slice(0, 10).replaceAll("-", ".");
}

const segments = computed(() => props.flow.segments ?? []);
const relations = computed(() => props.flow.relations ?? []);

// Node 유형 비율: 문장 유형 기준 (segment type count / total segments)
const NODE_RATIO = computed(() => {
  const counts = {};
  segments.value.forEach((segment) => {
    if (!segment.type) return;
    counts[segment.type] = (counts[segment.type] || 0) + 1;
  });
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const order = ["interpretation", "worry", "fact", "emotion", "action_intent"];
  const koOverride = { action_intent: "행동" };
  return order
    .map((type) => ({
      type,
      ko: koOverride[type] ?? NODE_TYPES[type]?.ko ?? type,
      pct: total ? Math.round((counts[type] || 0) / total * 100) : 0,
      count: counts[type] || 0,
      total,
      color: NODE_TYPES[type]?.color ?? "#b8a98c",
    }))
    .filter((r) => r.pct > 0)
    .sort((a, b) => b.pct - a.pct);
});

const NODE_RATIO_ACTIVE = computed(() => NODE_RATIO.value.filter((r) => r.count > 0));

const dominantType = computed(() => {
  return (
    NODE_RATIO_ACTIVE.value[0] ?? {
      type: "interpretation",
      ko: "해석",
      pct: 0,
      count: 0,
      color: NODE_TYPES.interpretation.color,
    }
  );
});

const RAW_SEGMENTS = computed(() => {
  if (segments.value.length) {
    return segments.value.map((segment) => ({
      t: segment.content,
      type: segment.type,
    }));
  }
  if (props.flow.dumpText) return [{ t: props.flow.dumpText, type: null }];
  return [];
});

const TIMELINE = computed(() => {
  return segments.value.map((segment) => segment.type).filter(Boolean);
});

// 핵심 트리거: 연결 관계 기준 — 백엔드에서 저장된 coreTrigger / coreTriggerRatio 사용
// (프론트에서 relations로 fallback 계산)
const triggerSegment = computed(() => {
  if (props.flow.coreTrigger) return null; // 백엔드 값 사용
  if (!segments.value.length) return null;
  if (!relations.value.length) return segments.value[0];
  const connCounts = {};
  relations.value.forEach((rel) => {
    connCounts[rel.from] = (connCounts[rel.from] || 0) + 1;
  });
  const triggerId = Object.entries(connCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  return segments.value.find((s) => s.id === triggerId) ?? segments.value[0];
});

const triggerText = computed(() => props.flow.coreTrigger || triggerSegment.value?.content || null);
const triggerPct = computed(() => {
  if (props.flow.coreTriggerRatio != null) return props.flow.coreTriggerRatio;
  if (!relations.value.length || !triggerSegment.value) return 0;
  const connCounts = {};
  relations.value.forEach((rel) => {
    connCounts[rel.from] = (connCounts[rel.from] || 0) + 1;
  });
  const count = connCounts[triggerSegment.value.id] || 0;
  return Math.round((count / relations.value.length) * 100);
});

const SEGMENT_LEGEND = [
  { ko: "사실", color: NODE_TYPES.fact.color },
  { ko: "해석", color: NODE_TYPES.interpretation.color },
  { ko: "감정", color: NODE_TYPES.emotion.color },
  { ko: "걱정", color: NODE_TYPES.worry.color },
  { ko: "행동", color: NODE_TYPES.action_intent.color },
];

const reportTitle = computed(() => {
  return "오늘은 " + dominantType.value.ko + "이 가장 많이 보였어요";
});

function buildAnalysisSummary(flow, segs) {
  if (!segs || segs.length === 0) {
    return flow.summary || "아직 분석할 내용이 충분하지 않아요.";
  }
  const byType = {};
  for (const seg of segs) {
    if (!byType[seg.type]) byType[seg.type] = [];
    byType[seg.type].push(seg.content);
  }
  const parts = [];
  if (byType.fact?.length) parts.push('"' + shortText(byType.fact[0], 20) + '" 상황에서 출발했어요.');
  if (byType.interpretation?.length) {
    parts.push('"' + shortText(byType.interpretation[0], 20) + '"라는 해석이 이어졌고,');
    if (byType.interpretation.length > 1) parts.push('"' + shortText(byType.interpretation[1], 18) + '"까지 뻗어나갔어요.');
    else parts.push("그 해석이 여러 감정을 불러왔어요.");
  }
  if (byType.worry?.length) parts.push('"' + shortText(byType.worry[0], 20) + '" 하는 걱정도 함께였어요.');
  if (byType.emotion?.length) parts.push('"' + shortText(byType.emotion[0], 18) + '"의 감정이 올라왔어요.');
  if (byType.action?.length) parts.push('"' + shortText(byType.action[0], 20) + '"를 생각해봤어요.');
  if (!parts.length) return flow.summary || "기록을 바탕으로 한 분석을 불러올 수 없어요.";
  return parts.join(" ");
}

const reportSummary = computed(() =>
  buildAnalysisSummary(props.flow, segments.value)
);

const reportCallout = computed(() => {
  if (!triggerText.value) return "아직 핵심 트리거를 찾을 수 없어요.";
  return '"' + shortText(triggerText.value, 28) + '"에서 여러 생각이 이어졌어요.';
});
</script>

<template>
  <div class="modal-bg" @click="emit('close')">
    <div class="detail-wrap" @click.stop>
      <button class="dt-close hand" @click="emit('close')">&#x2715;</button>
      <!-- 북마크 탭 -->
      <div class="detail-modal">
        <div class="dm-border" />
        <button
          class="dt-star dt-bookmark-tab"
          :class="{ on: starred }"
          @click.stop="toggleBookmark"
        >
          <svg width="32" height="46" viewBox="0 0 24 36" fill="none">
            <path
              d="M3 0 L21 0 Q23 0 23 2 L23 35 L12 27 L1 35 L1 2 Q1 0 3 0 Z"
              :fill="starred ? '#e8763c' : 'var(--card)'"
              :stroke="starred ? '#e8763c' : '#3f372c'"
              stroke-width="2"
              stroke-linejoin="round"
              stroke-linecap="round"
            />
          </svg>
        </button>

        <div ref="scrollEl" class="dt-scroll">
          <div class="dt-in">
            <!-- ⓪ 분석 리포트 타이틀 -->
            <div style="position: relative; display: flex; justify-content: center; align-items: center; margin-bottom: 4px">
              <SketchBox fill="var(--card)" :radius="18" filter="wobB" :sw="2.4" style="display: inline-flex">
                <div class="dt-titlebar">
                  <span class="hand dt-report-label">분석 리포트</span>
                </div>
              </SketchBox>
            </div>

            <!-- ① 헤더 카드 — 타이틀 + Node 유형 비율(좌) / 핵심 트리거(우) -->
            <SketchBox fill="var(--card)" :radius="22" filter="wobC" :sw="2.6">
              <div class="dt-head">
                <div class="dt-head-left">
                  <div class="dt-session hand">{{ formatDate(flow.createdAt) }} · 기록 #{{ flow.id }}</div>
                  <h1 class="dt-title hand">{{ reportTitle }}</h1>
                  <div class="dt-ratio-block">
                    <div class="dt-card-label">Node 유형 비율</div>
                    <div class="dt-card-sublabel">문장 유형 기준</div>
                    <template v-if="segments.length">
                      <div class="dt-bar">
                        <div v-for="r in NODE_RATIO" :key="r.ko" :style="{ width: r.pct + '%', background: r.color }" />
                      </div>
                      <div class="dt-ratio-list">
                        <div v-for="r in NODE_RATIO" :key="r.ko" class="dt-ratio-row">
                          <span class="dt-dot" :style="{ background: r.color }" />
                          <span class="dt-ratio-name">{{ r.ko }}</span>
                          <span class="dt-ratio-pct">{{ r.pct }}%</span>
                          <span class="dt-ratio-avg">{{ r.count }}/{{ r.total }}</span>
                        </div>
                      </div>
                    </template>
                    <p v-else style="font-size: 13px; color: var(--ink-soft); font-weight: 500; margin: 0">아직 분류된 생각 조각이 없어요.</p>
                  </div>
                </div>
                <div class="dt-head-divider" />
                <div class="dt-head-right">
                  <div class="dt-card-title hand">핵심 트리거</div>
                  <div class="dt-card-sublabel">연결 관계 기준</div>
                  <template v-if="!relations.length && !flow.coreTrigger">
                    <p class="dt-trigger-desc" style="margin-top: 8px">아직 연결 정보가 부족해요. 생각 조각들이 더 연결되면 핵심 트리거를 찾을 수 있어요.</p>
                  </template>
                  <template v-else>
                    <div class="dt-trigger-num hand">
                      {{ flow.coreTriggerRatio ?? triggerPct }}
                      <span class="pct">%</span>
                    </div>
                    <div class="dt-trigger-quote hand">"{{ flow.coreTrigger || triggerSegment?.content }}"</div>
                    <p class="dt-trigger-desc">이 표현에서 여러 생각 조각이 이어졌어요. 전체 연결 중 {{ flow.coreTriggerRatio ?? triggerPct }}%가 이 지점과 닿아 있어요.</p>
                  </template>
                </div>
              </div>
            </SketchBox>

            <!-- ② 사고 흐름 구조 -->
            <SketchBox fill="var(--card)" :radius="20" filter="wobA" :sw="2.4">
              <div class="dt-pad">
                <div class="dt-card-title hand">사고 흐름 구조</div>
                <div class="dt-card-sub">AI가 추론한 Node·Relation 연결 지도 · 노드를 누르면 자세히 볼 수 있어요</div>
                <div style="border-bottom: 2px solid #e8e0d4; margin: 10px 0 14px" />
                <FlowGraph
                  :segments="segments"
                  :relations="relations"
                  :recommendations="recommendations"
                  :show-recommendations="true"
                  :trigger-segment-id="triggerSegment?.id"
                />
              </div>
            </SketchBox>

            <!-- ③ 입력 원문 / AI 분석 요약 -->
            <div class="dt-row3">
              <SketchBox fill="var(--card)" :radius="20" filter="wobC" :sw="2.4">
                <div class="dt-pad">
                  <div class="dt-card-title hand">입력 원문·표현 유형 분류</div>
                  <template v-if="RAW_SEGMENTS.length && RAW_SEGMENTS.some((s) => s.t)">
                    <div class="dt-raw-wrap">
                      <p class="dt-raw">
                        <template v-for="(s, i) in RAW_SEGMENTS" :key="i">
                          <span v-if="!s.type">{{ s.t }}</span>
                          <span
                            v-else
                            :style="{
                              background: NODE_TYPES[s.type] ? NODE_TYPES[s.type].soft : '#f5ead6',
                              borderRadius: '6px',
                              padding: '2px 4px',
                              borderBottom: '2.5px solid ' + (NODE_TYPES[s.type] ? NODE_TYPES[s.type].color : '#b8a98c'),
                            }"
                          >{{ s.t }}</span>
                        </template>
                      </p>
                    </div>
                    <div class="dt-legend" style="margin-top: 10px">
                      <span v-for="l in SEGMENT_LEGEND" :key="l.ko" class="dotchip" style="font-weight: 600">
                        <span class="dt-dot" :style="{ background: l.color }" />
                        <span style="font-size: 13px">{{ l.ko }}</span>
                      </span>
                    </div>
                    <div class="dt-timeline">
                      <div class="dt-tl-bar">
                        <div v-for="(t, i) in TIMELINE" :key="i" :style="{ flex: 1, background: NODE_TYPES[t]?.color ?? '#b8a98c' }" />
                      </div>
                      <div class="dt-tl-labels hand">
                        <span>처음 &#x2190;</span>
                        <span>&#x2192; 끝</span>
                      </div>
                    </div>
                  </template>
                  <p v-else style="font-size: 13px; color: var(--ink-soft); font-weight: 500; margin: 0; line-height: 1.7">아직 분류된 내용이 없어요. 기록이 분석되면 여기에 표현 유형이 표시돼요.</p>
                </div>
              </SketchBox>

              <div style="position: relative; display: flex; flex-direction: column">
                <SketchBox fill="var(--card)" :radius="20" filter="wobA" :sw="2.4">
                  <div class="dt-pad">
                    <div class="dt-card-title hand">AI 분석 요약</div>
                    <div class="dt-raw-wrap">
                      <p class="dt-summary">
                        {{ reportSummary }}
                      </p>
                    </div>
                    <div style="margin-top: 10px; background: rgba(184, 169, 140, 0.15); border-radius: 14px;">
                      <div class="dt-callout">{{ reportCallout }}</div>
                    </div>
                  </div>
                </SketchBox>
              </div>
            </div>

            <!-- ④ 이만큼만 해볼까요 -->
            <SketchBox fill="var(--card)" :radius="20" filter="wobA" :sw="2.4">
              <div class="dt-pad">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px">
                  <svg width="20" height="20" viewBox="0 0 100 100">
                    <path d="M50 90 L50 44" fill="none" stroke="#5aa860" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M50 58 Q26 56 22 32 Q48 30 50 56" fill="none" stroke="#5aa860" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M50 50 Q74 46 80 24 Q54 24 50 48" fill="none" stroke="#5aa860" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <span class="hand" style="font-size: 20px">이만큼만 해볼까요?</span>
                </div>
                <p style="font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 0 0 14px">
                  머리가 복잡할수록 작게.
                  <b style="color: #5aa860">딱 하나만</b>
                  골라도 충분해요.
                </p>
                <div style="display: flex; flex-direction: column; gap: 10px">
                  <p v-if="recLoading" style="font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 0">추천을 고르는 중이에요...</p>
                  <p v-else-if="recError" style="font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 0">추천을 불러오지 못했어요.</p>
                  <template v-else>
                    <div v-for="a in recommendations" :key="a.title" style="display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 12px; background: rgba(184, 169, 140, 0.15)">
                      <div>
                        <div class="hand" style="font-size: 16px; font-weight: 700; color: var(--ink)">{{ a.title }}</div>
                        <div style="font-size: 13px; color: var(--ink-soft); margin-top: 2px; font-weight: 500">{{ a.description }}</div>
                      </div>
                    </div>
                  </template>
                </div>
              </div>
            </SketchBox>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-wrap {
  position: relative;
  width: 100%;
  max-width: 980px;
  max-height: calc(100% - 32px);
  display: flex;
  flex-direction: column;
  animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both;
}
.detail-modal {
  position: relative;
  width: 100%;
  max-height: 100%;
  background: var(--paper);
  border-radius: 24px;
  box-shadow: 6px 7px 0 rgba(63, 55, 44, 0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: var(--body);
  color: var(--ink);
  word-break: keep-all;
}
.dm-border {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  border: 3px solid var(--ink);
  border-radius: 24px;
  filter: url(#wobC);
}
.dt-titlebar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
}
.dt-report-label {
  font-size: 28px;
  font-weight: 700;
  color: var(--ink);
}
.dt-star {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  line-height: 0;
  transition: transform 0.15s;
}
.dt-star:hover {
}
.dt-star.on svg path {
  filter: drop-shadow(0 0 4px rgba(232, 118, 60, 0.4));
}
.dt-bookmark-tab {
  position: absolute;
  top: 0px;
  right: 50px;
  z-index: 10;
  filter: drop-shadow(1px 2px 3px rgba(0, 0, 0, 0.2));
}

.dt-close {
  position: absolute;
  top: -19px;
  right: -19px;
  z-index: 10;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2.2px solid var(--ink);
  background: var(--card);
  color: var(--ink);
  font-size: 16px;
  cursor: pointer;
}
.dt-close:hover {
  background: #f0e8d4;
}
.dt-scroll {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}
.dt-scroll::-webkit-scrollbar {
  width: 8px;
}
.dt-scroll::-webkit-scrollbar-thumb {
  background: rgba(63, 55, 44, 0.18);
  border-radius: 8px;
}
.dt-in {
  padding: 26px 26px 36px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  background-image: repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(180, 160, 120, 0.18) 31px, rgba(180, 160, 120, 0.18) 32px);
  background-attachment: local;
}

.dt-pad {
  padding: 20px 22px;
}

/* ① 헤더 */
.dt-head {
  display: flex;
  gap: 26px;
  align-items: stretch;
  padding: 26px 30px;
}
.dt-head-left {
  flex: 1.3;
  min-width: 0;
}
.dt-head-right {
  flex: 1;
  max-width: 320px;
}
.dt-head-divider {
  width: 0;
  border-left: 2px dashed var(--line);
  align-self: stretch;
}
.dt-session {
  color: #e8763c;
  font-size: 18px;
  margin-bottom: 8px;
}
.dt-title {
  font-size: 36px;
  line-height: 1.2;
  margin: 0;
  color: var(--ink);
}
.dt-ratio-block {
  margin-top: 20px;
  max-width: 400px;
}
.dt-card-title {
  font-size: 23px;
  color: var(--ink);
}
.dt-card-sub {
  font-size: 12.5px;
  color: var(--ink-soft);
  font-weight: 600;
  margin: 2px 0 12px;
}
.dt-card-label {
  font-size: 12.5px;
  font-weight: 700;
  color: #9a8a72;
  letter-spacing: 0.06em;
  margin-bottom: 2px;
}
.dt-card-sublabel {
  font-size: 11px;
  font-weight: 600;
  color: #b8a98c;
  letter-spacing: 0.04em;
  margin-bottom: 10px;
}
.dt-legend {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}
.dt-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.dt-graph-wrap {
  width: 100%;
  height: 370px;
  position: relative;
  overflow-x: auto;
  margin-top: 14px;
}

.dt-graph {
  width: 100%;
  height: 100%;
  display: block;
}

.dt-gnode {
  position: absolute;
  max-width: 170px;
  padding: 7px 11px;
  border-radius: 10px;
  border: 2px solid;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  color: #2f2920;
}
.dt-gnode.hero {
  border-width: 2.6px;
  box-shadow: 3px 3px 0 rgba(63, 55, 44, 0.18);
}

.dt-trigger-num {
  font-size: 44px;
  color: #4a90d9;
  line-height: 1.1;
}
.dt-trigger-num .pct {
  font-size: 24px;
}
.dt-trigger-quote {
  font-size: 22px;
  color: var(--ink);
  margin: 6px 0 8px;
}
.dt-trigger-desc {
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--ink-soft);
  margin: 0;
  font-weight: 500;
}

.dt-bar {
  display: flex;
  height: 22px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 14px;
  border: 2px solid var(--ink);
}
.dt-ratio-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.dt-ratio-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}
.dt-ratio-name {
  font-weight: 600;
  color: var(--ink-soft);
  flex: 1;
}
.dt-ratio-pct {
  font-weight: 800;
  color: var(--ink);
}
.dt-ratio-avg {
  font-size: 12px;
  color: #a59a84;
  font-weight: 500;
  min-width: 56px;
  text-align: right;
}

.dt-row3 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  align-items: stretch;
}
.dt-row3 > .sketch-box,
.dt-row3 > div > .sketch-box {
  height: 320px;
}
.dt-row3 .dt-pad {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.dt-raw-wrap {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin-top: 10px;
  border: 2px solid #3f372c;
  border-radius: 12px;
  padding: 10px 12px;
  box-sizing: border-box;
}
.dt-raw {
  font-size: 14.5px;
  line-height: 2;
  margin: 0;
  color: #2f2920;
  font-weight: 500;
}
.dt-timeline {
  margin-top: 16px;
}
.dt-tl-bar {
  display: flex;
  height: 14px;
  border-radius: 7px;
  overflow: hidden;
  gap: 2px;
  border: 2px solid var(--ink);
}
.dt-tl-labels {
  display: flex;
  justify-content: space-between;
  font-size: 15px;
  color: var(--ink-soft);
  margin-top: 6px;
}
.dt-summary {
  font-size: 14.5px;
  line-height: 1.75;
  color: #2f2920;
  margin: 0 0 16px;
  font-weight: 500;
}
.dt-save-btn {
  border: 1.5px solid #e8763c;
  background: none;
  border-radius: 10px;
  padding: 7px 16px;
  font-size: 13px;
  font-weight: 700;
  color: #e8763c;
  cursor: pointer;
  font-family: var(--body);
}
.dt-save-btn:hover {
  background: rgba(232, 118, 60, 0.08);
}

.dt-callout {
  padding: 14px 16px;
  font-size: 13.5px;
  line-height: 1.65;
  font-weight: 600;
  color: var(--ink);
}

.dt-node-type {
  font-size: 13px;
  font-weight: 900;
  font-family: inherit;
}

.dt-node-text {
  font-size: 13px;
  font-weight: 800;
  fill: #3f3528;
  font-family: inherit;
}

@media (max-width: 900px) {
  .dt-head {
    flex-direction: column;
  }
  .dt-head-right {
    max-width: none;
  }
  .dt-head-divider {
    width: auto;
    border-left: none;
    border-top: 2px dashed var(--line);
  }
  .dt-row3 {
    grid-template-columns: 1fr;
  }
}
</style>
