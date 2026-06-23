<script setup>
// 웹 앱 셸 — 네이비 탑바 + 사이드바(메뉴·빠른 던지기) + 메인
import { ref, computed } from 'vue'
import SketchBox from './SketchBox.vue'
import SketchButton from './SketchButton.vue'
import Doodles from './Doodles.vue'
import mainPen from '../assets/MSJ-character/mainPen.png'

const props = defineProps({
  route: String,
  guest: Boolean,
  userName: { type: String, default: '' },
  incomingTalisman: { type: Object, default: null },
  friendRequest: { type: Object, default: null },
})
const emit = defineEmits(['setRoute', 'logout', 'quickThrow', 'checkTalisman', 'acceptFriend', 'rejectFriend'])

const NAV = [
  { key: 'dash', label: '대시보드', ico: 'home' },
  { key: 'workspace', label: '새로 쓰기', ico: 'write' },
  { key: 'records', label: '내 기록', ico: 'book' },
  { key: 'community', label: '커뮤니티', ico: 'spark' },
]

/* 사이드바 빠른 던지기 */
const sideText = ref('')
const sideValid = computed(() => sideText.value.trim().length >= 6)
function sideSubmit() {
  if (!sideValid.value) return
  emit('quickThrow', sideText.value.trim())
  sideText.value = ''
}
</script>

<template>
  <div class="shell">
    <div class="topbar">
      <div class="brand" @click="emit('setRoute', 'dash')">
        <img :src="mainPen" width="40" height="40" style="display:block;object-fit:contain" />
        <span class="bt">막써장</span>
      </div>
      <div class="tb-spacer" />
      <div v-if="guest" class="tb-pill tb-guest" @click="emit('logout')">로그인</div>
      <div v-else class="tb-greet hand">
        <b>{{ userName || '막써' }}</b>님, 어서오세요
      </div>
      <div class="tb-pill" @click="emit('setRoute', 'settings')">
        <SketchBox fill="#fff3d6" :radius="40" filter="wobA" :sw="2.2" style="width: 40px; height: 40px">
          <div style="display: flex; align-items: center; justify-content: center; height: 40px">
            <Doodles type="blob" :size="28" />
          </div>
        </SketchBox>
      </div>
    </div>

    <!-- 모바일 네비 (<900px) -->
    <div class="mobile-nav">
      <div
        v-for="n in NAV" :key="n.key"
        class="mnav-item" :class="{ on: route === n.key }"
        @click="emit('setRoute', n.key)"
      >
        <svg v-if="n.ico === 'home'" width="22" height="22" viewBox="0 0 40 40"><path d="M8 20 L20 8 L32 20 M11 18 L11 32 L29 32 L29 18" fill="none" :stroke="route === n.key ? '#3f372c' : '#8a8070'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
        <svg v-else-if="n.ico === 'write'" width="22" height="22" viewBox="0 0 40 40"><path d="M10 30 L26 12 L31 17 L15 35 L9 36 Z" fill="none" :stroke="route === n.key ? '#3f372c' : '#8a8070'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /><path d="M24 14 L29 19" :stroke="route === n.key ? '#3f372c' : '#8a8070'" stroke-width="3" stroke-linecap="round" /></svg>
        <svg v-else-if="n.ico === 'book'" width="22" height="22" viewBox="0 0 40 40"><path d="M9 9 Q20 6 20 11 L20 32 Q20 28 9 31 Z M31 9 Q20 6 20 11 L20 32 Q20 28 31 31 Z" fill="none" :stroke="route === n.key ? '#3f372c' : '#8a8070'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
        <svg v-else width="22" height="22" viewBox="0 0 40 40"><path d="M20 6 Q22 18 34 20 Q22 22 20 34 Q18 22 6 20 Q18 18 20 6 Z" fill="none" :stroke="route === n.key ? '#3f372c' : '#8a8070'" stroke-width="3" stroke-linejoin="round" /></svg>
        {{ n.label }}
      </div>
    </div>

    <div class="shell-body">
      <aside class="sidebar">
        <div class="sb-label">메뉴</div>
        <div
          v-for="n in NAV" :key="n.key"
          class="nav-item" :class="{ on: route === n.key }"
          @click="emit('setRoute', n.key)"
        >
          <span v-if="route === n.key" style="position: relative; display: inline-flex">
            <span style="position: absolute; inset: -7px; background: #fbe2cf; border-radius: 10px; filter: url(#wobD); z-index: 0" />
            <span style="position: relative; z-index: 1; display: inline-flex">
              <svg v-if="n.ico === 'home'" width="22" height="22" viewBox="0 0 40 40"><path d="M8 20 L20 8 L32 20 M11 18 L11 32 L29 32 L29 18" fill="none" stroke="#3f372c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <svg v-else-if="n.ico === 'write'" width="22" height="22" viewBox="0 0 40 40"><path d="M10 30 L26 12 L31 17 L15 35 L9 36 Z" fill="none" stroke="#3f372c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /><path d="M24 14 L29 19" stroke="#3f372c" stroke-width="3" stroke-linecap="round" /></svg>
              <svg v-else-if="n.ico === 'book'" width="22" height="22" viewBox="0 0 40 40"><path d="M9 9 Q20 6 20 11 L20 32 Q20 28 9 31 Z M31 9 Q20 6 20 11 L20 32 Q20 28 31 31 Z" fill="none" stroke="#3f372c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <svg v-else width="22" height="22" viewBox="0 0 40 40"><path d="M20 6 Q22 18 34 20 Q22 22 20 34 Q18 22 6 20 Q18 18 20 6 Z" fill="none" stroke="#3f372c" stroke-width="3" stroke-linejoin="round" /></svg>
            </span>
          </span>
          <template v-else>
            <svg v-if="n.ico === 'home'" width="22" height="22" viewBox="0 0 40 40"><path d="M8 20 L20 8 L32 20 M11 18 L11 32 L29 32 L29 18" fill="none" stroke="#8a8070" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
            <svg v-else-if="n.ico === 'write'" width="22" height="22" viewBox="0 0 40 40"><path d="M10 30 L26 12 L31 17 L15 35 L9 36 Z" fill="none" stroke="#8a8070" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /><path d="M24 14 L29 19" stroke="#8a8070" stroke-width="3" stroke-linecap="round" /></svg>
            <svg v-else-if="n.ico === 'book'" width="22" height="22" viewBox="0 0 40 40"><path d="M9 9 Q20 6 20 11 L20 32 Q20 28 9 31 Z M31 9 Q20 6 20 11 L20 32 Q20 28 31 31 Z" fill="none" stroke="#8a8070" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
            <svg v-else width="22" height="22" viewBox="0 0 40 40"><path d="M20 6 Q22 18 34 20 Q22 22 20 34 Q18 22 6 20 Q18 18 20 6 Z" fill="none" stroke="#8a8070" stroke-width="3" stroke-linejoin="round" /></svg>
          </template>
          {{ n.label }}
        </div>

        <div class="sb-spacer" />

        <!-- 부적 도착 알림 -->
        <div v-if="incomingTalisman" style="padding: 0 6px; margin-bottom: 12px">
          <SketchBox fill="#fff3d6" :radius="16" filter="wobB" :sw="2.4">
            <button class="sb-charm" @click="emit('checkTalisman')">
              <div class="sb-charm-ico">
                <span class="sb-charm-glow" />
                <Doodles type="talisman" :size="34" />
              </div>
              <div style="flex: 1; text-align: left">
                <div class="hand" style="font-size: 16px; line-height: 1.2">부적이 도착했어요!</div>
                <div style="font-size: 12px; color: var(--ink-soft); font-weight: 600; margin-top: 1px">
                  {{ incomingTalisman.from }}님이 보냈어요
                </div>
              </div>
              <span class="hand sb-charm-cta">부적 확인하기 →</span>
            </button>
          </SketchBox>
        </div>

        <!-- 친구 요청 알림 -->
        <div v-if="friendRequest" style="padding: 0 6px; margin-bottom: 12px">
          <SketchBox fill="#fff3d6" :radius="16" filter="wobB" :sw="2.4">
            <div class="sb-charm">
              <div class="sb-charm-ico">
                <span class="sb-charm-glow" />
                <Doodles type="heart" :size="34" color="#e8763c" />
              </div>
              <div style="flex: 1; text-align: left">
                <div class="hand" style="font-size: 16px; line-height: 1.2">친구 요청이 왔어요!</div>
                <div style="font-size: 12px; color: var(--ink-soft); font-weight: 600; margin-top: 1px">
                  <b style="font-weight: 800; color: var(--ink)">{{ friendRequest.from }}</b>님이 보냈어요
                </div>
              </div>
              <div style="display: flex; gap: 6px; width: 100%; margin-top: 2px">
                <button class="sb-friend-btn sb-friend-accept hand" @click="emit('acceptFriend', friendRequest)">수락</button>
                <button class="sb-friend-btn sb-friend-reject hand" @click="emit('rejectFriend', friendRequest)">거절</button>
              </div>
            </div>
          </SketchBox>
        </div>
      </aside>

      <main class="main">
        <div class="main-in">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.tb-greet {
  color: #fff; font-size: 18px; margin-right: 14px; white-space: nowrap;
  opacity: .95;
}
.tb-greet b { color: #ffd98a; font-weight: 700; }
@media (max-width: 560px) {
  .tb-greet { display: none; }
}

.sb-charm {
  all: unset; cursor: pointer; box-sizing: border-box; width: 100%;
  display: flex; align-items: center; gap: 10px; padding: 11px 12px;
  flex-wrap: wrap;
  animation: sbCharmIn .45s cubic-bezier(.2,.8,.3,1.4) both;
}
.sb-charm:hover { filter: brightness(1.02) }
.sb-charm:active { transform: scale(.98) }
@keyframes sbCharmIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }

.sb-charm-ico { position: relative; line-height: 0; flex-shrink: 0 }
.sb-charm-glow {
  position: absolute; inset: -8px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,200,90,.6), rgba(255,200,90,0) 70%);
  animation: sbGlow 2s ease-in-out infinite;
}
@keyframes sbGlow {
  0%, 100% { opacity: .5; transform: scale(.9) }
  50% { opacity: 1; transform: scale(1.12) }
}
.sb-charm-cta {
  width: 100%; text-align: center; font-size: 14px; color: #fff;
  background: #e8763c; border-radius: 12px; padding: 6px 0; margin-top: 2px;
}
.sb-friend-btn {
  flex: 1; border: 2px solid #3f372c; border-radius: 12px;
  padding: 6px 0; font-size: 15px; cursor: pointer; font-weight: 700;
  transition: transform .1s;
}
.sb-friend-btn:active { transform: scale(.96) }
.sb-friend-accept { background: #5aa860; color: #fff; border-color: #5aa860 }
.sb-friend-reject { background: transparent; color: var(--ink-soft); border-color: var(--line) }
</style>
