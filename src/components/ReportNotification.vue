<script setup>
// 리포트 완성 알림 — 이름 끝에서 흘러나와 구름으로 이어지는 생각 풍선
// (작은 방울 → 조금 큰 방울 → 부적이 담긴 큰 구름)
import Doodles from './Doodles.vue'

defineProps({
  hint: { type: String, default: '부적을 보내볼까?' },
})
const emit = defineEmits(['click'])

// 손그림 구름 외곽선 (방울/큰 구름 공용)
const CLOUD = 'M28 66 Q11 66 13 50 Q9 34 27 35 Q27 17 47 21 Q57 9 68 21 Q88 14 91 34 Q110 34 106 52 Q108 67 91 66 Q79 73 63 66 Q46 73 28 66 Z'
</script>

<template>
  <button class="rn" @click.stop="emit('click')" type="button">
    <span class="rn-cloud">
      <svg width="103" height="101" viewBox="0 -36 180 176" aria-hidden="true">
        <g filter="url(#wobC)">
          <!-- ① 첫 방울 (가장 작음 · 이름 끝, 아래쪽) -->
          <g transform="translate(6,117) scale(0.12)">
            <path class="rn-line" :d="CLOUD" fill="#fffaf0" stroke="#3f372c" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" />
          </g>
          <!-- ② 둘째 방울 (조금 더 큼 · 작은 방울 위로 한 칸) -->
          <g transform="translate(39,78) scale(0.19)">
            <path class="rn-line" :d="CLOUD" fill="#fffaf0" stroke="#3f372c" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
          </g>
          <!-- ③ 큰 생각 구름 (가장 높은 곳, 위로 쌓임) -->
          <g transform="translate(55,-23) scale(1.0)">
            <path class="rn-line" :d="CLOUD" fill="#fffaf0" stroke="#3f372c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          </g>
        </g>
      </svg>
      <!-- 부적 (큰 구름 안) -->
      <span class="rn-talisman"><Doodles type="talisman" :size="25" /></span>
      <!-- 손글씨 힌트 (구름 아래 · hover 시 등장) -->
      <span class="rn-hint hand">{{ hint }}</span>
    </span>
  </button>
</template>

<style scoped>
.rn {
  all: unset; cursor: pointer; position: relative;
  display: inline-block; line-height: 0;
}

/* 구름 묶음: 등장 + 둥실둥실 */
.rn-cloud {
  position: relative; display: inline-block;
  transform-origin: 64% 31%;
  animation:
    rnAppear .5s cubic-bezier(.2,.8,.3,1.4) both,
    rnBob 4s ease-in-out 0.5s infinite;
  transition: transform .25s cubic-bezier(.2,.8,.3,1.4);
}
@keyframes rnAppear {
  0%   { opacity: 0; transform: translateY(6px) scale(.7); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes rnBob {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-4px); }
}

/* 부적 — 큰 구름 중앙 */
.rn-talisman {
  position: absolute; left: 64%; top: 31%;
  transform: translate(-50%, -50%);
  transform-origin: center bottom;
  line-height: 0;
}

/* 손글씨 힌트 — 구름 아래, 평소 숨김 */
.rn-hint {
  position: absolute; bottom: 86%; top: auto; left: 64%;
  transform: translateX(-50%) rotate(-2deg);
  white-space: nowrap; font-size: 13px; color: var(--ink);
  background: #fff3d6; padding: 3px 9px; border-radius: 12px;
  border: 2px solid #3f372c; filter: url(#wobB);
  opacity: 0; pointer-events: none; z-index: 2;
  transition: opacity .2s, transform .2s cubic-bezier(.2,.8,.3,1.4);
}

/* HOVER: 구름 떠오름 + 확대 / 부적 살랑 / 선 다시 그리기 / 힌트 등장 */
.rn:hover .rn-cloud { transform: translateY(-4px) scale(1.08); animation-play-state: paused; }
.rn:hover .rn-talisman { animation: rnWiggle .6s ease-in-out infinite; }
.rn:hover .rn-hint { opacity: 1; transform: translateX(-50%) translateY(-2px) rotate(-2deg); }
.rn:hover .rn-line {
  stroke-dasharray: 330;
  animation: rnRedraw .7s ease forwards;
}
.rn:active .rn-cloud { transform: translateY(-1px) scale(1.02); }

@keyframes rnWiggle {
  0%, 100% { transform: translate(-50%, -50%) rotate(0); }
  30%      { transform: translate(-50%, -50%) rotate(-9deg); }
  70%      { transform: translate(-50%, -50%) rotate(9deg); }
}
@keyframes rnRedraw {
  from { stroke-dashoffset: 330; }
  to   { stroke-dashoffset: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .rn-cloud, .rn:hover .rn-talisman, .rn:hover .rn-line { animation: none; }
}
</style>
