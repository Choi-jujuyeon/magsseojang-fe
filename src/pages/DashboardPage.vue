<script setup>
// 대시보드 — 인사 + 히어로 CTA + 오늘의 사고 리포트 + AI가 본 내 사고 버릇
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import Doodles from '../components/Doodles.vue'
import ScatterBg from '../components/ScatterBg.vue'
import mainPen from '../assets/MSJ-character/mainPen.png'
import iconStar from '../assets/MSJ-icon/stars.png'
import iconHeart from '../assets/MSJ-icon/heart.png'
import iconFlower from '../assets/MSJ-icon/flower.png'
import iconSparkle from '../assets/MSJ-icon/sparkle.png'
import iconCloud from '../assets/MSJ-icon/cloud.png'
import iconMusic from '../assets/MSJ-icon/music.png'
import iconBunny from '../assets/MSJ-icon/bunny.png'
import iconApple from '../assets/MSJ-icon/apple.png'
import iconCat from '../assets/MSJ-icon/cat.png'
import iconDucky from '../assets/MSJ-icon/ducky.png'
import iconPallet from '../assets/MSJ-icon/pallet.png'
import iconTree from '../assets/MSJ-icon/tree.png'
import PatLoop from '../components/PatLoop.vue'
import PatEmotion from '../components/PatEmotion.vue'
import PatType from '../components/PatType.vue'
import { computed, onMounted } from 'vue'
import { useDashboardStats } from '../composables/useDashboardStats.js'

const DAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']
const todayLabel = computed(() => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}. ${m}. ${day} ${DAYS[d.getDay()]}`
})

const SCATTER = [
  { src: iconDucky,    size: 124, x: '5%',  y: '3%',  rot: -8,  op: 0.9  },
  { src: iconCloud,    size: 84,  x: '42%', y: '2%',  rot: 5,   op: 0.8  },
  { src: iconBunny,    size: 164, x: '60%', y: '2%',  rot: 0,   op: 0.85 },
  { src: iconPallet,   size: 94,  x: '80%', y: '8%',  rot: 12,  op: 0.85 },
  { src: iconApple,    size: 78,  x: '10%', y: '18%', rot: -10, op: 0.8  },
  { src: iconCat,      size: 92,  x: '72%', y: '16%', rot: -6,  op: 0.8  },
  { src: iconTree,     size: 70,  x: '30%', y: '22%', rot: 0,   op: 0.75 },
  { src: iconStar,     size: 90,  x: '86%', y: '38%', rot: 6,   op: 0.8  },
  { src: iconMusic,    size: 84,  x: '4%',  y: '42%', rot: 5,   op: 0.75 },
  { src: iconSparkle,  size: 80,  x: '55%', y: '44%', rot: -14, op: 0.8  },
  { src: iconBunny,    size: 106, x: '74%', y: '58%', rot: 8,   op: 0.8  },
  { src: iconHeart,    size: 134, x: '12%', y: '62%', rot: -4,  op: 0.8  },
  { src: iconFlower,   size: 90,  x: '88%', y: '68%', rot: -8,  op: 0.8  },
  { src: iconDucky,    size: 80,  x: '45%', y: '76%', rot: 10,  op: 0.75 },
  { src: iconPallet,   size: 72,  x: '6%',  y: '82%', rot: -8,  op: 0.75 },
  { src: iconApple,    size: 66,  x: '78%', y: '84%', rot: 12,  op: 0.75 },
  { src: iconTree,     size: 110, x: '28%', y: '90%', rot: 0,   op: 0.7  },
]

const props = defineProps({ guest: Boolean })
const emit = defineEmits(['new'])

const stats = useDashboardStats()
onMounted(() => { if (!props.guest) stats.load() })

const reportSummary = computed(() => {
  if (stats.error.value) return null
  if (!stats.topEmotionCategoryKo.value) return null
  let text = `이번 주 마음 속 가장 많이 올라온 감정은 '${stats.topEmotionCategoryKo.value}'이에요.`
  if (stats.recentCoreTrigger.value) {
    text += ` '${stats.recentCoreTrigger.value}' 같은 상황이 트리거가 되는 패턴이 보여요.`
  }
  return text
})

const hintText = computed(() => {
  if (stats.error.value) return '데이터를 불러오지 못했어요'
  const ti = stats.topInterpretation.value
  if (!ti) return null
  return `'${ti.label}' 같은 해석이 ${ti.count}회 나타났어요. 다음에 비슷한 순간이 오면, 다른 시각으로 바라보는 연습이 도움될 수 있어요.`
})
</script>

<template>
  <div class="screen-anim" style="position: relative; min-height: calc(100vh - 130px);">
    <ScatterBg :items="SCATTER" full-width />
    <div style="position: relative; z-index: 1; margin-bottom: 6px">
      <h1 class="hand" style="font-size: clamp(32px, 3.6vw, 44px); margin: 0; line-height: 1; background: var(--card); color: var(--ink); border: 2px solid var(--ink); border-radius: 999px; padding: 4px 22px; display: inline-block">대시보드</h1>
    </div>

    <!-- 히어로 CTA -->
    <div style="margin-top: 24px; position: relative; z-index: 1;">
      <SketchBox fill="#fff3d6" :radius="26" filter="wobC" :sw="2.8">
        <div class="dash-hero-inner" style="padding: 30px 34px; position: relative">
          <div style="position: absolute; inset: 0; pointer-events: none; z-index: 2; background-image: repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(160,130,80,0.18) 27px, rgba(160,130,80,0.18) 28px)" />
          <div style="flex: 1; min-width: 0">
            <div class="hand" style="font-size: 24px; color: var(--ink-soft); font-weight: 400; white-space: nowrap">머릿속이 시끄러울 땐</div>
            <div class="hand" style="font-size: clamp(30px, 3.4vw, 42px); margin: 2px 0 18px; white-space: nowrap">그냥 여기다 던져요</div>
            <SketchButton big fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" @click="emit('new')">지금 어때요? →</SketchButton>
          </div>
          <div class="dash-hero-blob" style="flex-shrink: 0; position: absolute; left: 40%; top: 0; bottom: 0; width: 300px; display: flex; align-items: center; justify-content: center;">
            <img :src="mainPen" width="240" height="240" class="float" style="display:block;object-fit:contain;position:relative;z-index:1;left:48px" />
          </div>
        </div>
      </SketchBox>
    </div>

    <!-- AI가 본 내 사고 버릇 -->
    <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="2.6" style="margin-top: 40px; position: relative; z-index: 1;">
    <div style="padding: 24px 28px 26px;">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px">
        <h2 class="hand" style="font-size: 26px; margin: 0; position: relative; display: inline-block">
          AI가 본 내 사고 버릇
          <svg viewBox="0 0 120 6" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="position: absolute; left: 0; bottom: -6px; width: 100%; overflow: visible">
            <path d="M2 4 Q30 1 60 3.5 Q90 6 118 2" stroke="#e8763c" stroke-width="2.5" fill="none" stroke-linecap="round" />
          </svg>
        </h2>
      </div>
      <p class="hand" style="font-size: 17px; color: var(--ink-soft); font-weight: 700; margin: 0 0 16px">
        기록이 쌓일수록 더 또렷해져요.<template v-if="stats.totalCount.value > 0"> 지금은 <span style="font-size: 22px">{{ stats.totalCount.value }}장</span>의 낙서를 바탕으로 분석했어요.</template>
      </p>

      <!-- 기록이 쌓일수록 아래 공책 줄 배경 영역 -->
      <div style="background-image: repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(160,130,80,0.25) 27px, rgba(160,130,80,0.25) 28px); border-radius: 12px; padding: 4px 0 8px; margin-bottom: 4px">

      <!-- 데이터 없을 때 빈 상태 -->
      <template v-if="!stats.loading.value && !stats.error.value && stats.totalCount.value === 0">
        <SketchBox fill="var(--card)" :radius="18" filter="wobB" :sw="2">
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 36px 20px; text-align: center">
            <img :src="mainPen" width="160" height="160" style="display: block; object-fit: contain; opacity: 0.75" />
            <p style="font-size: 12px; color: var(--ink-soft); font-weight: 600; line-height: 1.6; margin: 0">새로 쓰기를 하면<br>AI가 분석한 나만의 사고 버릇이 여기 나타나요</p>
          </div>
        </SketchBox>
      </template>

      <!-- 데이터 있을 때 기존 레이아웃 -->
      <template v-else>
      <!-- 오늘의 사고 리포트 -->
      <div style="margin-bottom: 16px; position: relative; box-shadow: rgba(63,55,44,0.2) 3px 4px 0; border-radius: 18px">
        <SketchBox fill="#fffaf0" :radius="18" filter="wobC" :sw="2.2">
          <div style="padding: 18px 20px 16px">
            <div style="font-size: 14px; font-weight: 700; color: #9a8a72; letter-spacing: 0.08em; margin-bottom: 10px">오늘의 사고 리포트</div>
            <div style="font-size: 13.5px; color: #3f372c; line-height: 1.7; font-weight: 700">
              <template v-if="stats.loading.value">불러오는 중...</template>
              <template v-else-if="stats.error.value">데이터를 불러오지 못했어요</template>
              <template v-else-if="reportSummary">{{ reportSummary }}</template>
              <template v-else>이번 주 아직 기록이 없어요. 지금 떠오르는 생각을 던져봐요.</template>
            </div>
            <div v-if="!stats.loading.value && !stats.error.value && stats.weekEmotionTags.value.length" style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap">
              <span
                v-for="tag in stats.weekEmotionTags.value" :key="tag.cat"
                :style="{
                  background: tag.bg,
                  border: '1.5px solid ' + tag.border,
                  borderRadius: '20px',
                  padding: '5px 13px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: tag.color,
                }"
              >{{ tag.ko }} {{ tag.count }}회</span>
            </div>
          </div>
        </SketchBox>
      </div>

      <div class="pat-grid">
        <div style="grid-column: 1 / -1">
          <PatLoop
            :loop-data="stats.topInterpretation.value"
            :loading="stats.loading.value"
            :error="stats.error.value"
          />
        </div>
        <PatEmotion
          :emotion-mix="stats.emotionMix.value"
          :loading="stats.loading.value"
          :error="stats.error.value"
        />
        <PatType
          :flow-type="stats.dominantFlowType.value"
          :loading="stats.loading.value"
          :error="stats.error.value"
        />
      </div>

      <div style="margin-top: 14px">
        <SketchBox fill="#fff3d6" :radius="16" filter="wobD" :sw="2.2">
          <div style="padding: 14px 16px; display: flex; gap: 10px; align-items: flex-start">
            <span style="font-size: 18px">✦</span>
            <p style="font-size: 14px; line-height: 1.65; margin: 0; font-weight: 600; color: #7a5a1e">
              <template v-if="stats.loading.value">패턴을 분석하는 중...</template>
              <template v-else-if="hintText">{{ hintText }}</template>
              <template v-else>기록이 쌓일수록 나만의 사고 버릇이 보여요. 지금 떠오르는 생각을 던져봐요.</template>
            </p>
          </div>
        </SketchBox>
      </div>
      </template>

      </div><!-- /공책 줄 배경 영역 -->
    </div>
    </SketchBox>
  </div>
</template>
