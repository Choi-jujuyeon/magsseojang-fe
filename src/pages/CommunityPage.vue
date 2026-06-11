<script setup>
// 커뮤니티 — 친구들의 활동 엿보기
import SketchBox from '../components/SketchBox.vue'
import Doodles from '../components/Doodles.vue'

const FRIENDS = [
  { name: '채린', mood: '오늘도 낙서 중..', color: '#ffd6e4', accent: '#e2553e', active: true, deco: 'heart' },
  { name: '민준', mood: '생각 정리됐어요', color: '#d6eaff', accent: '#4a90d9', active: true, deco: 'sparkle' },
  { name: '서연', mood: '기분 맑음 ☀️', color: '#d6f5d8', accent: '#5aa860', active: true, deco: 'sprout' },
  { name: '유진', mood: '좀 복잡하네..', color: '#ece6ff', accent: '#7a64bf', active: false, deco: 'spiral' },
  { name: '태희', mood: '산책하고 싶다', color: '#fff3d6', accent: '#e8763c', active: false, deco: 'sun' },
  { name: '지우', mood: '기분이 묘해', color: '#fde8f5', accent: '#d96cb0', active: false, deco: 'sparkle' },
]
const CARD_FILTERS = ['wobA', 'wobC', 'wobB', 'wobD', 'wobA', 'wobC']
</script>

<template>
  <div class="screen-anim" style="position: relative">
    <!-- 배경 낙서 -->
    <div style="position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0">
      <div class="float" style="position: absolute; top: 10px; right: 60px; opacity: 0.18; transform: rotate(12deg)"><Doodles type="sun" :size="80" /></div>
      <div class="float" style="position: absolute; top: 80px; right: 20px; opacity: 0.15; transform: rotate(-6deg); animation-delay: 0.6s"><Doodles type="sparkle" :size="44" color="#d96cb0" /></div>
      <div class="float" style="position: absolute; top: 200px; right: 40px; opacity: 0.13; animation-delay: 1.1s"><Doodles type="spiral" :size="56" /></div>
      <div class="float" style="position: absolute; bottom: 80px; left: 20px; opacity: 0.15; transform: rotate(-8deg); animation-delay: 0.3s"><Doodles type="heart" :size="50" /></div>
    </div>

    <div style="position: relative; z-index: 1">
      <!-- 헤더 -->
      <div style="display: flex; align-items: flex-end; gap: 12px; margin-bottom: 6px">
        <div style="position: relative">
          <Doodles type="blob" :size="58" />
          <div style="position: absolute; top: -8px; right: -10px"><Doodles type="sparkle" :size="22" color="#f0b429" /></div>
        </div>
        <div>
          <p class="hand" style="font-size: 13px; color: var(--ink-soft); margin: 0 0 2px; letter-spacing: 0.08em">WITH FRIENDS</p>
          <h1 class="hand" style="font-size: clamp(32px, 3.6vw, 44px); margin: 0; line-height: 1">커뮤니티</h1>
        </div>
      </div>
      <p style="font-size: 14.5px; color: var(--ink-soft); font-weight: 500; margin: 10px 0 22px; line-height: 1.6">
        친구들이 지금 어떤 생각을 쓰고 있는지 살짝 엿봐요 👀
      </p>

      <!-- 지금 활동 중 배너 -->
      <SketchBox fill="#fef3e2" :radius="20" filter="wobB" :sw="2.6">
        <div style="padding: 14px 20px; display: flex; align-items: center; gap: 14px">
          <div class="float" style="flex-shrink: 0"><Doodles type="sun" :size="36" color="#e8763c" /></div>
          <div>
            <p class="hand" style="font-size: 20px; margin: 0 0 2px">지금 활동 중!</p>
            <p style="font-size: 13px; color: var(--ink-soft); margin: 0; font-weight: 600">
              <b style="color: #e8763c">3명</b>의 친구가 막써장에서 생각을 정리하고 있어요
            </p>
          </div>
          <div style="margin-left: auto; display: flex">
            <div
              v-for="(c, i) in ['#ffd6e4', '#d6eaff', '#d6f5d8']" :key="i"
              :style="{
                width: '28px', height: '28px', borderRadius: '50%', background: c,
                border: '2.5px solid var(--card)', marginLeft: i > 0 ? '-8px' : 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }"
            >
              <Doodles type="blob" :size="22" />
            </div>
          </div>
        </div>
      </SketchBox>

      <!-- 친구 그리드 -->
      <div class="friends-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 20px">
        <SketchBox
          v-for="(f, i) in FRIENDS" :key="i"
          fill="var(--card)" :radius="22" :filter="CARD_FILTERS[i]" :sw="2.6"
        >
          <div style="padding: 20px 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 10px">
            <!-- 아바타 -->
            <div style="position: relative">
              <div :style="{
                width: '72px', height: '72px', borderRadius: '50%', background: f.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2.5px dashed ' + f.accent,
              }">
                <Doodles type="blob" :size="58" />
              </div>
              <div style="position: absolute; top: -8px; right: -10px">
                <Doodles :type="f.deco" :size="18" :color="f.accent" />
              </div>
              <div :style="{
                position: 'absolute', bottom: '3px', right: '3px', width: '14px', height: '14px',
                borderRadius: '50%', background: f.active ? '#5aa860' : '#ccc',
                border: '2.5px solid var(--card)',
              }" />
            </div>
            <p class="hand" style="font-size: 22px; margin: 0; line-height: 1">{{ f.name }}</p>
            <p style="font-size: 12.5px; color: var(--ink-soft); margin: 0; text-align: center; font-weight: 500; line-height: 1.45">{{ f.mood }}</p>
            <div :style="{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              background: f.active ? f.color : 'var(--paper-2)', borderRadius: '30px',
              padding: '4px 12px', border: '1.5px solid ' + (f.active ? f.accent : 'var(--line)'),
            }">
              <div :style="{ width: '7px', height: '7px', borderRadius: '50%', background: f.active ? f.accent : '#aaa' }" />
              <span class="hand" :style="{ fontSize: '13px', color: f.active ? f.accent : 'var(--ink-soft)' }">{{ f.active ? '활동 중' : '최근 기록' }}</span>
            </div>
          </div>
        </SketchBox>
      </div>

      <!-- 친구 초대 -->
      <div style="margin-top: 20px">
        <SketchBox fill="#f0eaff" :radius="20" filter="wobA" :sw="2.4">
          <div style="padding: 18px 20px; display: flex; gap: 16px; align-items: center">
            <div class="float" style="flex-shrink: 0">
              <Doodles type="heart" :size="42" color="#7a64bf" />
            </div>
            <div style="flex: 1">
              <p class="hand" style="font-size: 22px; margin: 0 0 4px; color: #5a48a0">친구를 초대해봐요</p>
              <p style="font-size: 13px; color: #8a78c0; margin: 0; font-weight: 500; line-height: 1.5">친구가 합류하면 서로 응원할 수 있어요 ✉️</p>
            </div>
            <SketchBox fill="#7a64bf" :radius="30" filter="wobD" :sw="2">
              <button style="all: unset; cursor: pointer; color: #fff; padding: 9px 18px; font-size: 14px; font-weight: 700; display: block">초대하기</button>
            </SketchBox>
          </div>
        </SketchBox>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media (max-width: 800px) {
  .friends-grid { grid-template-columns: repeat(2, 1fr) !important; }
}
@media (max-width: 520px) {
  .friends-grid { grid-template-columns: 1fr !important; }
}
</style>
