<script setup>
// 대시보드 — 인사 + 히어로 CTA + 오늘의 사고 리포트 + AI가 본 내 사고 버릇
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import Doodles from '../components/Doodles.vue'
import PatLoop from '../components/PatLoop.vue'
import PatEmotion from '../components/PatEmotion.vue'
import PatType from '../components/PatType.vue'

defineProps({ guest: Boolean })
const emit = defineEmits(['new'])
</script>

<template>
  <div class="screen-anim">
    <div style="display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 12px">
      <div>
        <div style="font-size: 14px; color: var(--ink-soft); font-weight: 600">2026. 05. 20 화요일</div>
        <h1 class="hand" style="font-size: clamp(34px, 4vw, 46px); margin: 4px 0 0; line-height: 1.1">
          안녕, 오늘은 어떤 생각이 엉켰어요?
        </h1>
      </div>
      <div class="float"><Doodles type="sun" :size="56" /></div>
    </div>

    <!-- 히어로 CTA -->
    <div style="margin-top: 24px">
      <SketchBox fill="#fff3d6" :radius="26" filter="wobC" :sw="2.8">
        <div class="dash-hero-inner" style="padding: 30px 34px">
          <div style="flex: 1; min-width: 0">
            <div class="hand" style="font-size: 24px; color: var(--ink-soft); font-weight: 400; white-space: nowrap">머릿속이 시끄러울 땐</div>
            <div class="hand" style="font-size: clamp(30px, 3.4vw, 42px); margin: 2px 0 18px; white-space: nowrap">그냥 여기다 던져요</div>
            <SketchButton big fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" @click="emit('new')">지금 어때요? →</SketchButton>
          </div>
          <div class="float dash-hero-blob" style="flex-shrink: 0"><Doodles type="blob" :size="108" /></div>
        </div>
      </SketchBox>
    </div>

    <!-- AI가 본 내 사고 버릇 -->
    <div style="margin-top: 40px">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 18px">
        <Doodles type="sparkle" :size="26" color="#7a64bf" />
        <h2 class="hand" style="font-size: 26px; margin: 0">AI가 본 내 사고 버릇</h2>
      </div>
      <p style="font-size: 14px; color: var(--ink-soft); font-weight: 500; margin: 0 0 16px">
        기록이 쌓일수록 더 또렷해져요. 지금은 4장의 낙서를 바탕으로 분석했어요.
      </p>

      <!-- 오늘의 사고 리포트 -->
      <div style="margin-bottom: 16px; position: relative; box-shadow: rgba(63,55,44,0.2) 3px 4px 0; border-radius: 18px">
        <SketchBox fill="#fffaf0" :radius="18" filter="wobC" :sw="2.2">
          <div style="padding: 18px 20px 16px">
            <div style="font-size: 11px; font-weight: 700; color: #9a8a72; letter-spacing: 0.08em; margin-bottom: 10px">오늘의 사고 리포트</div>
            <div style="font-size: 13.5px; color: #3f372c; line-height: 1.7">
              이번 주 마음 속 가장 많이 올라온 감정은 ‘<strong>불안</strong>’이에요.
              ‘친구가 답장 안 함’ 같은 상황이 트리거가 되는 패턴이 보여요.
            </div>
            <div style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap">
              <span style="background: #fff3e0; border: 1.5px solid rgba(255,167,38,0.4); border-radius: 20px; padding: 5px 13px; font-size: 12px; font-weight: 700; color: #e65100">애정 불안 3회</span>
              <span style="background: #e8f5e9; border: 1.5px solid rgba(76,175,80,0.4); border-radius: 20px; padding: 5px 13px; font-size: 12px; font-weight: 700; color: #2e7d32">인식 재구성 2회</span>
              <span style="background: #e3f2fd; border: 1.5px solid rgba(33,150,243,0.4); border-radius: 20px; padding: 5px 13px; font-size: 12px; font-weight: 700; color: #0d47a1">행동 계획 1회</span>
            </div>
          </div>
        </SketchBox>
      </div>

      <div class="pat-grid">
        <div style="grid-column: 1 / -1"><PatLoop /></div>
        <PatEmotion />
        <PatType />
      </div>

      <div style="margin-top: 14px">
        <SketchBox fill="#fff3d6" :radius="16" filter="wobD" :sw="2.2">
          <div style="padding: 14px 16px; display: flex; gap: 10px; align-items: flex-start">
            <span style="font-size: 18px">💡</span>
            <p style="font-size: 14px; line-height: 1.65; margin: 0; font-weight: 600; color: #7a5a1e">
              '상대의 침묵'을 '거절'로 읽는 버릇이 반복돼요. 다음에 비슷한 순간이 오면, '다른 이유 3가지'부터 떠올려 보면 흐름이 달라질 수 있어요.
            </p>
          </div>
        </SketchBox>
      </div>
    </div>
  </div>
</template>
