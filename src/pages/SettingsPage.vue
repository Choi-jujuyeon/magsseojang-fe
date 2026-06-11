<script setup>
// 설정 — 프로필 + 알림 + 계정
import { ref } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import Doodles from '../components/Doodles.vue'

defineProps({ guest: Boolean })
const emit = defineEmits(['logout'])

const push = ref(false)
</script>

<template>
  <div class="screen-anim" style="max-width: 640px; margin: 0 auto">
    <h1 class="hand" style="font-size: clamp(30px, 3.4vw, 40px); margin: 0 0 22px">설정</h1>

    <!-- 프로필 -->
    <SketchBox fill="var(--card)" :radius="20" filter="wobC" :sw="2.6">
      <div style="padding: 20px 22px; display: flex; align-items: center; gap: 16px">
        <SketchBox fill="#fff3d6" :radius="50" filter="wobA" :sw="2.2" style="width: 62px; height: 62px">
          <div style="display: flex; align-items: center; justify-content: center; height: 62px">
            <Doodles type="blob" :size="44" />
          </div>
        </SketchBox>
        <div style="flex: 1">
          <div class="hand" style="font-size: 26px">{{ guest ? '체험 손님' : '오늘도 막써요' }}</div>
          <div style="font-size: 13.5px; color: var(--ink-soft); font-weight: 500">
            {{ guest ? '로그인하면 기록을 저장할 수 있어요' : 'kakao · maksseo@today.me' }}
          </div>
        </div>
        <span v-if="!guest" class="hand" style="font-size: 16px; color: #7a64bf; text-decoration: underline; text-underline-offset: 3px">수정</span>
      </div>
    </SketchBox>

    <!-- 알림 -->
    <div style="margin-top: 26px">
      <div class="hand" style="font-size: 19px; color: var(--ink-soft); margin-bottom: 2px">알림</div>
      <div style="width: 100%; padding: 16px 4px; display: flex; align-items: center; justify-content: space-between; border-bottom: 2px dashed var(--line)">
        <span style="font-size: 16px; font-weight: 600; color: #3f372c">기록 리마인드 푸시</span>
        <button style="border: none; background: none; cursor: pointer; padding: 0" @click="push = !push">
          <div :style="{
            width: '52px', height: '30px', borderRadius: '20px',
            background: push ? '#5aa860' : '#d8c9a6',
            border: '2.5px solid #3f372c', position: 'relative', transition: 'background .2s',
          }">
            <div :style="{
              position: 'absolute', top: '1.5px', left: push ? '23px' : '2px',
              width: '21px', height: '21px', borderRadius: '50%',
              background: '#fffaf0', border: '2px solid #3f372c', transition: 'left .2s',
            }" />
          </div>
        </button>
      </div>
      <div style="font-size: 12.5px; color: #a59a84; padding: 6px 4px">※ 푸시 알림은 곧 찾아올 기능이에요. (Post-MVP)</div>
    </div>

    <!-- 계정 -->
    <div style="margin-top: 18px">
      <div class="hand" style="font-size: 19px; color: var(--ink-soft); margin-bottom: 2px">계정</div>
      <button
        class="tap"
        style="border: none; background: none; cursor: pointer; width: 100%; padding: 16px 4px; display: flex; align-items: center; justify-content: space-between; border-bottom: 2px dashed var(--line)"
        @click="emit('logout')"
      >
        <span style="font-size: 16px; font-weight: 600; color: #3f372c">{{ guest ? '로그인하기' : '로그아웃' }}</span>
        <span style="color: #b8a98c; font-size: 18px">›</span>
      </button>
    </div>

    <div style="text-align: center; margin-top: 44px; opacity: 0.7">
      <Doodles type="logo" :size="54" />
      <div class="hand" style="font-size: 18px; margin-top: 4px">막써장</div>
      <div style="font-size: 12px; color: #a59a84">v0.1 · 생각을 그냥 던져두는 곳</div>
    </div>
  </div>
</template>
