<script setup>
// 웹 앱 셸 — 네이비 탑바 + 사이드바(메뉴·빠른 던지기) + 메인
import { ref, computed } from 'vue'
import SketchBox from './SketchBox.vue'
import SketchButton from './SketchButton.vue'
import Doodles from './Doodles.vue'
import mainPen from '../assets/MSJ-character/mainPen.png'
import spring from '../assets/MSJ-icon/Group-spring-bigger.png'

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

/* 알림 드롭다운 */
const showNotif = ref(false)
const notifCount = computed(() => (props.incomingTalisman ? 1 : 0) + (props.friendRequest ? 1 : 0))
function closeNotif() { showNotif.value = false }
</script>

<template>
  <div class="shell">
    <!-- 맨 위: 스프링 스트립 (로그인 페이지와 동일) -->
    <div class="topbar-spring" :style="{ backgroundImage: `url(${spring}), linear-gradient(to bottom, var(--paper-2) 40%, var(--paper) 40%)` }" />

    <!-- 네비게이션 바 (브랜드 · 메뉴 · 알림/로그인/프로필) -->
    <div class="nav-bar">
      <div class="tb-center">
        <!-- 왼쪽: 브랜드 -->
        <div class="brand" @click="emit('setRoute', 'dash')">
          <img :src="mainPen" width="54" height="54" style="display:block;object-fit:contain" />
          <span class="bt hand" style="position:relative">
            막써장
            <svg style="position:absolute;left:0;bottom:-6px;width:100%;overflow:visible" viewBox="0 0 80 6" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 4 Q20 1 40 3.5 Q60 6 78 2" stroke="#e8763c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            </svg>
          </span>
        </div>

        <!-- 가운데: 네비 메뉴 -->
        <nav class="tb-nav">
          <div
            v-for="n in NAV" :key="n.key"
            class="tb-nav-item hand" :class="{ on: route === n.key }"
            @click="emit('setRoute', n.key)"
          >{{ n.label }}</div>
        </nav>

        <!-- 네비 필 바로 옆: 알림 -->
        <div v-if="notifCount" class="tb-notif-wrap" @mouseleave="closeNotif">
          <button class="tb-notif-btn" @click="showNotif = !showNotif">
            <svg width="20" height="20" viewBox="0 0 40 40" fill="none">
              <path d="M20 6 Q28 6 30 16 L32 28 L8 28 L10 16 Q12 6 20 6 Z" stroke="#3f372c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M16 28 Q16 33 20 33 Q24 33 24 28" stroke="#3f372c" stroke-width="2.8" stroke-linecap="round"/>
            </svg>
            <span class="tb-notif-badge">{{ notifCount }}</span>
          </button>
          <div v-if="showNotif" class="tb-notif-drop">
            <div class="tb-notif-arrow" />
            <div v-if="incomingTalisman" class="tb-notif-item" @click="emit('checkTalisman'); closeNotif()">
              <div class="tb-notif-ico"><Doodles type="talisman" :size="30" /></div>
              <div>
                <div class="hand" style="font-size:15px; line-height:1.2">부적이 도착했어요!</div>
                <div style="font-size:12px; color:var(--ink-soft); font-weight:600; margin-top:2px">{{ incomingTalisman.from }}님이 보냈어요</div>
                <div class="hand tb-notif-cta">부적 확인하기 →</div>
              </div>
            </div>
            <div v-if="friendRequest" class="tb-notif-item">
              <div class="tb-notif-ico"><Doodles type="heart" :size="30" color="#e8763c" /></div>
              <div style="flex:1">
                <div class="hand" style="font-size:15px; line-height:1.2">친구 요청이 왔어요!</div>
                <div style="font-size:12px; color:var(--ink-soft); font-weight:600; margin-top:2px"><b style="color:var(--ink)">{{ friendRequest.from }}</b>님이 보냈어요</div>
                <div style="display:flex; gap:6px; margin-top:8px">
                  <button class="tb-fr-btn tb-fr-accept hand" @click="emit('acceptFriend', friendRequest); closeNotif()">수락</button>
                  <button class="tb-fr-btn tb-fr-reject hand" @click="emit('rejectFriend', friendRequest); closeNotif()">거절</button>
                </div>
              </div>
            </div>
          </div>
          <div v-if="showNotif" style="position:fixed; inset:0; z-index:49" @click="closeNotif" />
        </div>

        <!-- 오른쪽: 로그인/인사 · 프로필 -->
        <div class="tb-right">
          <div v-if="guest" class="tb-pill tb-guest" @click="emit('logout')">로그인</div>
          <div v-else class="tb-greet hand"><b>{{ userName || '막써' }}</b>님, 어서오세요</div>

          <div class="tb-pill" @click="emit('setRoute', 'settings')">
            <SketchBox fill="#fff3d6" :radius="40" filter="wobA" :sw="2.2" style="width: 52px; height: 52px">
              <div style="display: flex; align-items: center; justify-content: center; height: 52px">
                <Doodles type="blob" :size="36" />
              </div>
            </SketchBox>
          </div>
        </div>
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
      <main class="main">
        <div class="main-in">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
/* 맨 위 스프링 스트립 — 로그인 페이지와 동일 설정(2560px 기준 고정, 화면 줄여도 잘림) */
.topbar-spring {
  flex-shrink: 0;
  height: 70px;
  background-repeat: no-repeat;
  background-size: 2560px auto;
  background-position: left center;
}

/* 네비게이션 바 */
.nav-bar {
  flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  height: 62px; padding: 0 24px;
  background: var(--paper);   /* 아래 콘텐츠와 같은 색 — 이어지게 (구분선 제거) */
  position: relative; z-index: 15; overflow: visible;
}
.tb-center {
  display: flex; align-items: center; gap: 14px; width: 100%;
}
/* 가운데 pill은 내용만큼만, 양옆을 균등하게 늘려 중앙 정렬 */
.tb-center nav { flex: 0 0 auto; display: flex; justify-content: center; }
.tb-center .brand { flex: 1 1 0; }

/* 브랜드 색상 — 밝은 배경에 맞게 (네이비 바 시절 흰색 → 어두운 잉크) */
.nav-bar .brand .bt { color: var(--ink); font-size: 38px; }

/* 오른쪽 그룹: 알림 · 로그인/인사 · 프로필 */
.tb-right { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex: 1 1 0; }
.tb-notif-wrap { position: relative; display: flex; align-items: center; }

/* 알림 버튼 */
.tb-notif-btn {
  all: unset; cursor: pointer; position: relative;
  display: flex; align-items: center; justify-content: center;
  width: 38px; height: 38px; border-radius: 50%;
  background: var(--card); border: 2px solid #3f372c;
  box-shadow: 0 3px 10px rgba(0,0,0,0.14);
  transition: background .15s;
}
.tb-notif-btn:hover { background: #fff3d6; }
.tb-notif-badge {
  position: absolute; top: -4px; right: -4px;
  min-width: 17px; height: 17px; border-radius: 999px;
  background: #e2553e; color: #fff; font-size: 10px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  border: 2px solid var(--card); padding: 0 3px;
}
.tb-notif-drop {
  position: absolute; top: calc(100% + 10px); right: 0;
  width: 280px; background: #fffaf0;
  border: 2px solid #3f372c; border-radius: 18px;
  padding: 12px; z-index: 50;
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
}
.tb-notif-arrow {
  position: absolute; top: -8px; right: 14px;
  width: 14px; height: 14px; background: #fffaf0;
  transform: rotate(45deg);
  border-left: 2px solid #3f372c; border-top: 2px solid #3f372c;
}
.tb-notif-item {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 10px; border-radius: 12px; cursor: pointer;
  transition: background .12s;
}
.tb-notif-item + .tb-notif-item {
  border-top: 1.5px dashed var(--line); margin-top: 6px; padding-top: 14px;
}
.tb-notif-item:hover { background: #fff3d6; }
.tb-notif-ico { line-height: 0; flex-shrink: 0; }
.tb-notif-cta {
  font-size: 13px; color: #fff; background: #e8763c;
  border-radius: 10px; padding: 4px 10px; margin-top: 6px; display: inline-block;
}
.tb-fr-btn {
  flex: 1; border-radius: 10px; padding: 5px 0;
  font-size: 14px; font-weight: 700; cursor: pointer; border: 2px solid #3f372c;
}
.tb-fr-accept { background: #5aa860; color: #fff; border-color: #5aa860; }
.tb-fr-reject { background: transparent; color: var(--ink-soft); }

/* 네비 메뉴 — pill로 감싸기 */
.tb-nav {
  display: flex; align-items: center; gap: 4px;
  background: var(--card);
  border: 2.4px solid var(--line);
  border-radius: 999px;
  padding: 5px 7px;
}
.tb-nav-item {
  font-size: 17px; color: var(--ink-soft);
  padding: 7px 26px; cursor: pointer; border-radius: 999px;
  transition: color .15s, background .15s; white-space: nowrap;
  font-weight: 700;
}
.tb-nav-item:hover { color: var(--ink); }
.tb-nav-item.on {
  color: #fff;
  background: #3f372c;
}
.tb-greet {
  color: var(--ink-soft); font-size: 22px; white-space: nowrap;
}
.tb-greet b { color: #e8763c; font-weight: 700; }
/* 게스트 로그인 pill — 밝은 배경에 맞게 (전역 .tb-guest 흰색 계열 덮어쓰기) */
.tb-guest { color: #e8763c !important; font-size: 20px; }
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
