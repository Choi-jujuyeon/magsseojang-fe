<script setup>
// 상세보기 — 세션 분석 리포트 (손그림 낙서 스타일)
import { ref, onMounted, onUnmounted } from 'vue'
import SketchBox from './SketchBox.vue'
import SketchButton from './SketchButton.vue'
import { NODE_TYPES, ACTIONS } from '../data/demo.js'

const emit = defineEmits(['close', 'bookmark'])

const scrollEl = ref(null)
const starred = ref(false)

onMounted(() => { document.body.style.overflow = 'hidden' })
onUnmounted(() => { document.body.style.overflow = '' })

/* Node 유형 비율 */
const NODE_RATIO = [
  { ko: '해석', pct: 42, avg: 31, color: NODE_TYPES.interpretation.color },
  { ko: '걱정', pct: 28, avg: 26, color: NODE_TYPES.worry.color },
  { ko: '사실', pct: 20, avg: 33, color: NODE_TYPES.fact.color },
  { ko: '감정', pct: 10, avg: 10, color: NODE_TYPES.emotion.color },
]

/* 입력 원문 하이라이트 */
const RAW_SEGMENTS = [
  { t: '오늘 친구가 답장을 안 했다.', type: 'fact' },
  { t: ' ' },
  { t: '나를 무시하는 것 같다.', type: 'interpretation' },
  { t: ' ' },
  { t: '자격증 시험이 며칠 안 남았는데', type: 'fact' },
  { t: ' ' },
  { t: '공부도 못 하고 있고', type: 'worry' },
  { t: ' ' },
  { t: '다 짜증난다.', type: 'emotion' },
  { t: ' ' },
  { t: '가족들도 내가 시간이 되는 것처럼 말한다.', type: 'fact' },
  { t: ' ' },
  { t: '뭘 어떻게 하라는 건지 모르겠다.', type: 'worry' },
]
const TIMELINE = ['fact', 'interpretation', 'fact', 'worry', 'emotion', 'fact', 'worry']

/* 사고 흐름 그래프 노드 */
const GRAPH_NODES = [
  { x: 8, y: 26, text: '친구가 답장 안 했다', type: 'fact', hero: true },
  { x: 8, y: 116, text: '자격증 시험이 며칠 안 남음', type: 'fact' },
  { x: 8, y: 206, text: '가족이 시간이 되는 것처럼 말함', type: 'fact' },
  { x: 256, y: 62, text: '나를 무시하는 것 같다', type: 'interpretation' },
  { x: 256, y: 158, text: '내 결정이 안 중요한 듯', type: 'interpretation' },
  { x: 458, y: 104, text: '다 짜증난다', type: 'emotion' },
  { x: 500, y: 208, text: '10분 뒤 다시 확인', type: 'action' },
]
const LEGEND = [
  { ko: '사실', color: NODE_TYPES.fact.color },
  { ko: '해석', color: NODE_TYPES.interpretation.color },
  { ko: '감정', color: NODE_TYPES.emotion.color },
  { ko: '걱정', color: NODE_TYPES.worry.color },
  { ko: '행동', color: NODE_TYPES.action.color },
]
const TL_TYPES = { fact: NODE_TYPES.fact, interpretation: NODE_TYPES.interpretation, emotion: NODE_TYPES.emotion, worry: NODE_TYPES.worry }
</script>

<template>
  <div class="modal-bg" @click="emit('close')">
    <div class="detail-wrap" @click.stop>
      <button class="dt-close hand" @click="emit('close')">✕</button>
      <!-- 북마크 — 모달 오른쪽 가장자리에 걸침 -->
      <button class="dt-star dt-bookmark-tab" :class="{ on: starred }" @click.stop="starred = !starred; if (starred) emit('bookmark')">
        <svg width="32" height="46" viewBox="0 0 24 36" fill="none">
          <path d="M3 0 L21 0 Q23 0 23 2 L23 35 L12 27 L1 35 L1 2 Q1 0 3 0 Z"
            :fill="starred ? '#e8763c' : 'var(--card)'"
            :stroke="starred ? '#e8763c' : '#3f372c'"
            stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        </svg>
      </button>
      <div class="detail-modal">
      <div class="dm-border" />

      <div ref="scrollEl" class="dt-scroll">
        <div class="dt-in">

          <!-- ⓪ 분석 리포트 타이틀 -->
          <div style="display: flex; justify-content: center; margin-bottom: 4px">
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
                <div class="dt-session hand">2026년 5월 20일 · 세션 #12</div>
                <h1 class="dt-title hand">오늘은 사실보다<br />해석이 지배했어요</h1>
                <div class="dt-ratio-block">
                  <div class="dt-card-label">Node 유형 비율</div>
                  <div class="dt-bar">
                    <div
                      v-for="r in NODE_RATIO" :key="r.ko"
                      :style="{ width: r.pct + '%', background: r.color }"
                    />
                  </div>
                  <div class="dt-ratio-list">
                    <div v-for="r in NODE_RATIO" :key="r.ko" class="dt-ratio-row">
                      <span class="dt-dot" :style="{ background: r.color }" />
                      <span class="dt-ratio-name">{{ r.ko }}</span>
                      <span class="dt-ratio-pct">{{ r.pct }}%</span>
                      <span class="dt-ratio-avg">평균 {{ r.avg }}%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="dt-head-divider" />
              <div class="dt-head-right">
                <div class="dt-card-label">핵심 트리거</div>
                <div class="dt-trigger-num hand">60<span class="pct">%</span></div>
                <div class="dt-trigger-quote hand">“친구가 답장 안 했다”</div>
                <p class="dt-trigger-desc">
                  이 사실 하나에서 해석 2개·감정 1개가 뻗어나왔어요. 전체
                  Relation의 60%를 유발한 시작점이에요.
                </p>
              </div>
            </div>
          </SketchBox>

          <!-- ② 사고 흐름 구조 -->
          <SketchBox fill="var(--card)" :radius="20" filter="wobA" :sw="2.4">
            <div class="dt-pad">
              <div class="dt-card-title hand">사고 흐름 구조</div>
              <div class="dt-card-sub">AI가 추론한 Node·Relation 연결 지도</div>
              <div class="dt-legend">
                <span v-for="l in LEGEND" :key="l.ko" class="dotchip" style="font-weight: 600">
                  <span class="dt-dot" :style="{ background: l.color }" /><span style="font-size: 13px">{{ l.ko }}</span>
                </span>
              </div>
              <div class="dt-graph-wrap">
                <div class="dt-graph">
                  <svg width="640" height="270" viewBox="0 0 640 270" fill="none">
                    <path d="M160 44 C 205 44, 212 76, 254 76" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                    <path d="M160 48 C 215 64, 200 160, 254 172" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                    <path d="M175 220 C 215 216, 218 186, 254 178" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                    <path d="M180 132 C 330 138, 390 122, 456 120" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                    <path d="M398 78 C 430 82, 440 100, 456 114" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                    <path d="M520 134 C 530 168, 520 192, 540 206" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                    <text x="196" y="38" class="dt-edge-label hand">해석유형</text>
                    <text x="186" y="110" class="dt-edge-label hand">해석유형</text>
                    <text x="208" y="200" class="dt-edge-label hand">해석유형</text>
                    <text x="310" y="125" class="dt-edge-label hand">감정유형</text>
                    <text x="416" y="88" class="dt-edge-label hand">감정유형</text>
                    <text x="532" y="176" class="dt-edge-label hand">행동의도</text>
                  </svg>
                  <div
                    v-for="(n, i) in GRAPH_NODES" :key="i"
                    class="dt-gnode"
                    :class="{ hero: n.hero }"
                    :style="{
                      left: n.x + 'px', top: n.y + 'px',
                      background: NODE_TYPES[n.type].soft,
                      borderColor: NODE_TYPES[n.type].color,
                    }"
                  >{{ n.text }}</div>
                </div>
              </div>
            </div>
          </SketchBox>

          <!-- ③ 입력 원문 / AI 분석 요약 -->
          <div class="dt-row3">
            <SketchBox fill="var(--card)" :radius="20" filter="wobC" :sw="2.4">
              <div class="dt-pad">
                <div class="dt-card-label">입력 원문·표현 유형 분류</div>
                <p class="dt-raw">
                  <template v-for="(s, i) in RAW_SEGMENTS" :key="i">
                    <span v-if="!s.type">{{ s.t }}</span>
                    <span
                      v-else
                      :style="{
                        background: NODE_TYPES[s.type].soft, borderRadius: '6px', padding: '2px 4px',
                        borderBottom: `2.5px solid ${NODE_TYPES[s.type].color}`,
                      }"
                    >{{ s.t }}</span>
                  </template>
                </p>
                <div class="dt-legend" style="margin-top: 14px">
                  <span v-for="l in LEGEND.slice(0, 4)" :key="l.ko" class="dotchip" style="font-weight: 600">
                    <span class="dt-dot" :style="{ background: l.color }" /><span style="font-size: 13px">{{ l.ko }}</span>
                  </span>
                </div>
                <div class="dt-timeline">
                  <div class="dt-tl-bar">
                    <div v-for="(t, i) in TIMELINE" :key="i" :style="{ flex: 1, background: TL_TYPES[t].color }" />
                  </div>
                  <div class="dt-tl-labels hand"><span>처음 ←</span><span>→ 끝</span></div>
                </div>
              </div>
            </SketchBox>

            <div style="position: relative; display: flex; flex-direction: column;">
              <SketchBox fill="var(--card)" :radius="20" filter="wobA" :sw="2.4">
                <div class="dt-pad">
                  <div class="dt-card-label">AI 분석 요약</div>
                  <p class="dt-summary">
                    오늘 사고 흐름의 시작은 친구의 답장이었지만, 실제로 복잡하게 만든 건 여러 일정이 겹친 상황이었어요.
                  </p>
                  <SketchBox fill="#ede7f7" :radius="14" filter="wobD" :sw="2">
                    <div class="dt-callout">
                      답장 안 함 → 무시당함처럼 상황을 빠르게 해석으로 연결하는 패턴이 오늘 두드러졌어요.
                    </div>
                  </SketchBox>
                </div>
              </SketchBox>
            </div>
          </div>

          <!-- ④ 이만큼만 해볼까요 -->
          <SketchBox fill="var(--card)" :radius="20" filter="wobA" :sw="2.4">
            <div class="dt-pad">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px">
                <svg width="20" height="20" viewBox="0 0 100 100"><path d="M50 90 L50 44" fill="none" stroke="#5aa860" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 58 Q26 56 22 32 Q48 30 50 56" fill="none" stroke="#5aa860" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 50 Q74 46 80 24 Q54 24 50 48" fill="none" stroke="#5aa860" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <span class="hand" style="font-size: 20px">이만큼만 해볼까요?</span>
              </div>
              <p style="font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 0 0 14px">머리가 복잡할수록 작게. <b style="color: #5aa860">딱 하나만</b> 골라도 충분해요.</p>
              <div style="display: flex; flex-direction: column; gap: 10px">
                <div v-for="a in ACTIONS" :key="a.title" style="display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 12px; background: rgba(184,169,140,0.15)">
                  <div>
                    <div class="hand" style="font-size: 16px; font-weight: 700; color: var(--ink)">{{ a.title }}</div>
                    <div style="font-size: 13px; color: var(--ink-soft); margin-top: 2px; font-weight: 500">{{ a.desc }}</div>
                  </div>
                </div>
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
  width: 100%; max-width: 980px;
  max-height: calc(100% - 32px);
  display: flex; flex-direction: column;
  animation: popIn .3s cubic-bezier(.2,.8,.3,1.2) both;
  overflow: visible;
}
.detail-modal {
  position: relative;
  width: 100%;
  max-height: 100%;
  background: var(--paper);
  border-radius: 24px;
  box-shadow: 6px 7px 0 rgba(63,55,44,.3);
  display: flex; flex-direction: column;
  overflow: hidden;
  font-family: var(--body);
  color: var(--ink);
  word-break: keep-all;
}
/* 모달 외곽 손그림 테두리 */
.dm-border {
  position: absolute; inset: 0; z-index: 5; pointer-events: none;
  border: 3px solid var(--ink); border-radius: 24px;
  filter: url(#wobC);
}
.dt-titlebar {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 18px;
}
.dt-report-label {
  font-size: 28px; font-weight: 700; color: var(--ink);
}
.dt-star {
  background: none; border: none; cursor: pointer; padding: 0; line-height: 0;
  transition: transform .15s;
}
.dt-star:hover { transform: scale(1.08); }
.dt-star.on svg path { filter: drop-shadow(0 0 4px rgba(232,118,60,.4)); }
.dt-bookmark-tab {
  position: absolute; top: 0px; right: 50px; z-index: 10;
  filter: drop-shadow(1px 2px 3px rgba(0,0,0,0.2));
}

.dt-close {
  position: absolute; top: -19px; right: -19px; z-index: 10;
  width: 38px; height: 38px; border-radius: 50%;
  border: 2.2px solid var(--ink); background: var(--card); color: var(--ink);
  font-size: 16px; cursor: pointer;
}
.dt-close:hover { background: #f0e8d4; }
.dt-scroll { flex: 1; overflow-y: auto; min-height: 0; }
.dt-scroll::-webkit-scrollbar { width: 8px; }
.dt-scroll::-webkit-scrollbar-thumb { background: rgba(63,55,44,.18); border-radius: 8px; }
.dt-in {
  padding: 26px 26px 36px; display: flex; flex-direction: column; gap: 18px;
  background-image: repeating-linear-gradient(
    to bottom,
    transparent,
    transparent 31px,
    rgba(180, 160, 120, 0.18) 31px,
    rgba(180, 160, 120, 0.18) 32px
  );
  background-attachment: local;
}

.dt-pad { padding: 20px 22px; }

/* ① 헤더 */
.dt-head { display: flex; gap: 26px; align-items: stretch; padding: 26px 30px; }
.dt-head-left { flex: 1.3; min-width: 0; }
.dt-head-right { flex: 1; max-width: 320px; }
.dt-head-divider { width: 0; border-left: 2px dashed var(--line); align-self: stretch; }
.dt-session { color: #e8763c; font-size: 18px; margin-bottom: 8px; }
.dt-title { font-size: 36px; line-height: 1.2; margin: 0; color: var(--ink); }
.dt-ratio-block { margin-top: 20px; max-width: 400px; }
.dt-card-title { font-size: 23px; color: var(--ink); }
.dt-card-sub { font-size: 12.5px; color: var(--ink-soft); font-weight: 600; margin: 2px 0 12px; }
.dt-card-label { font-size: 12.5px; font-weight: 700; color: #9a8a72; letter-spacing: .06em; margin-bottom: 10px; }
.dt-legend { display: flex; gap: 14px; flex-wrap: wrap; }
.dt-dot { width: 11px; height: 11px; border-radius: 50%; display: inline-block; flex-shrink: 0; }

.dt-graph-wrap { overflow-x: auto; margin-top: 14px; }
.dt-graph { position: relative; width: 640px; height: 270px; }
.dt-gnode {
  position: absolute; max-width: 170px;
  padding: 7px 11px; border-radius: 10px; border: 2px solid;
  font-size: 12px; font-weight: 600; line-height: 1.4; color: #2f2920;
}
.dt-gnode.hero { border-width: 2.6px; box-shadow: 3px 3px 0 rgba(63,55,44,.18); }
.dt-edge-label { font-size: 12px; fill: var(--ink-soft); }

.dt-trigger-num { font-size: 44px; color: #4a90d9; line-height: 1.1; }
.dt-trigger-num .pct { font-size: 24px; }
.dt-trigger-quote { font-size: 22px; color: var(--ink); margin: 6px 0 8px; }
.dt-trigger-desc { font-size: 13.5px; line-height: 1.65; color: var(--ink-soft); margin: 0; font-weight: 500; }

.dt-bar { display: flex; height: 22px; border-radius: 8px; overflow: hidden; margin-bottom: 14px; border: 2px solid var(--ink); }
.dt-ratio-list { display: flex; flex-direction: column; gap: 9px; }
.dt-ratio-row { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.dt-ratio-name { font-weight: 600; color: var(--ink-soft); flex: 1; }
.dt-ratio-pct { font-weight: 800; color: var(--ink); }
.dt-ratio-avg { font-size: 12px; color: #a59a84; font-weight: 500; min-width: 56px; text-align: right; }

/* ③ — 두 상자 높이 동일 */
.dt-row3 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: stretch; }
.dt-row3 > .sketch-box { height: 100%; }
.dt-row3 .dt-pad { height: 100%; }
.dt-raw { font-size: 14.5px; line-height: 2; margin: 0; color: #2f2920; font-weight: 500; }
.dt-timeline { margin-top: 16px; }
.dt-tl-bar { display: flex; height: 14px; border-radius: 7px; overflow: hidden; gap: 2px; border: 2px solid var(--ink); }
.dt-tl-labels { display: flex; justify-content: space-between; font-size: 15px; color: var(--ink-soft); margin-top: 6px; }
.dt-summary { font-size: 14.5px; line-height: 1.75; color: #2f2920; margin: 0 0 16px; font-weight: 500; }
.dt-save-btn {
  border: 1.5px solid #e8763c; background: none; border-radius: 10px;
  padding: 7px 16px; font-size: 13px; font-weight: 700; color: #e8763c;
  cursor: pointer; font-family: var(--body);
}
.dt-save-btn:hover { background: rgba(232,118,60,.08); }

.dt-callout {
  padding: 14px 16px; font-size: 13.5px; line-height: 1.65; font-weight: 600;
  color: #5a4a8a;
}

@media (max-width: 900px) {
  .dt-head { flex-direction: column; }
  .dt-head-right { max-width: none; }
  .dt-head-divider { width: auto; border-left: none; border-top: 2px dashed var(--line); }
  .dt-row3 { grid-template-columns: 1fr; }
}
</style>
