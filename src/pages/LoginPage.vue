<script setup>
// S02 — 로그인 (두 컬럼: 왼쪽 스플래시 카피 · 오른쪽 로그인 카드)
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'

const emit = defineEmits(['login', 'guest'])

const SCATTER = [
  { type: 'sun', size: 92, x: '8%', y: '11%', rot: -8, op: 0.95 },
  { type: 'cloud', size: 118, x: '52%', y: '7%', rot: 0, op: 0.9 },
  { type: 'star', size: 66, color: '#d96cb0', x: '60%', y: '60%', rot: 12, op: 0.9 },
  { type: 'heart', size: 50, x: '15%', y: '31%', rot: -10, op: 0.85 },
  { type: 'sprout', size: 80, x: '10%', y: '72%', rot: 0, op: 0.9 },
  { type: 'squiggle', size: 130, x: '40%', y: '82%', rot: -6, op: 0.8 },
  { type: 'sparkle', size: 44, color: '#e8763c', x: '6%', y: '52%', rot: 0, op: 0.8 },
]
</script>

<template>
  <div class="screen-anim login-split">
    <!-- 왼쪽: 스플래시 카피 (팝인 루프) -->
    <div class="login-splash">
      <ScatterBg :items="SCATTER" />
      <div style="position: relative; z-index: 2; text-align: center">
        <div style="animation: mssjPopCycle 4s cubic-bezier(.2,.8,.3,1.2) infinite">
          <Doodles type="logo" :size="150" />
        </div>
        <div class="hand" style="font-size: 84px; margin-top: 8px; letter-spacing: 3px; animation: mssjPopCycle 4s cubic-bezier(.2,.8,.3,1.2) infinite">막써장</div>
        <div style="position: relative; display: inline-block; margin-top: 4px; animation: mssjSlideCycle 4s ease-out infinite">
          <span class="hand-300" style="font-size: 30px; color: var(--ink-soft); white-space: nowrap">생각을 그냥 던져두는 곳</span>
          <div style="position: absolute; left: 0; right: 0; bottom: -10px">
            <Doodles type="underline" :size="300" color="#e8763c" />
          </div>
        </div>
      </div>
    </div>

    <!-- 오른쪽: 로그인 카드 패널 -->
    <div class="login-panel">
      <div style="position: relative; z-index: 2; width: 100%; max-width: 384px">
        <SketchBox fill="var(--card)" :radius="28" filter="wobC" :sw="2.8" style="box-shadow: 0 26px 60px -38px rgba(63,55,44,.5)">
          <div style="padding: 38px 34px 34px; text-align: center">
            <div class="float" style="display: inline-block"><Doodles type="logo" :size="104" /></div>
            <div class="hand" style="font-size: 52px; margin-top: 6px">막써장</div>
            <p style="font-size: 16.5px; color: var(--ink-soft); line-height: 1.65; margin: 12px 0 28px; font-weight: 500">
              엉킨 생각을 그냥 던지면<br />AI가 흐름을 따라가며 같이 풀어줘요.
            </p>

            <div style="display: flex; flex-direction: column; gap: 13px">
              <SketchButton full big fill="#FEE500" filter="wobB" style="font-size: 20px" @click="emit('login')">
                <svg width="22" height="22" viewBox="0 0 40 40"><ellipse cx="20" cy="18" rx="15" ry="12" fill="#3f372c" /><path d="M12 28 L10 35 L18 29" fill="#3f372c" /></svg>
                카카오로 시작하기
              </SketchButton>
              <SketchButton full big fill="#ffffff" filter="wobA" style="font-size: 20px" @click="emit('login')">
                <svg width="20" height="20" viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#4a90d9" stroke-width="4" stroke-linecap="round" stroke-dasharray="58 20" transform="rotate(-20 20 20)" /><path d="M20 20 L34 20" stroke="#e2553e" stroke-width="4" stroke-linecap="round" /></svg>
                구글로 시작하기
              </SketchButton>

              <div style="display: flex; align-items: center; gap: 10px; margin: 8px 4px; opacity: 0.6">
                <div style="flex: 1; border-top: 2px dashed var(--line)" />
                <span class="hand" style="font-size: 16px; color: var(--ink-soft)">또는</span>
                <div style="flex: 1; border-top: 2px dashed var(--line)" />
              </div>

              <button class="tap" style="border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 6px" @click="emit('guest')">
                <span class="hand" style="font-size: 20px; color: var(--ink-soft); text-decoration: underline; text-decoration-style: wavy; text-underline-offset: 5px; text-decoration-color: #e8763c">
                  로그인 없이 한 번 체험해보기
                </span>
              </button>
            </div>
          </div>
        </SketchBox>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-split {
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  min-height: 100%;
}
.login-splash {
  flex: 1 1 0%;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  overflow: hidden;
}
.login-panel {
  flex-shrink: 0;
  width: 480px;
  max-width: 480px;
  padding: 60px 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: var(--paper-2);
  border-left: 2px solid var(--line);
  overflow: hidden;
}
@media (max-width: 900px) {
  .login-split { flex-direction: column; }
  .login-splash { display: none; }
  .login-panel { width: 100%; max-width: none; border-left: none; flex: 1; min-height: 0; }
}
</style>
