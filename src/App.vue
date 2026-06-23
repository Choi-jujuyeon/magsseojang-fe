<script setup>
// 앱 라우터 — splash → login → (oauth → onboard) → 웹 앱 셸
import { ref, onMounted, onUnmounted } from 'vue'
import WobbleDefs from './components/WobbleDefs.vue'
import AppShell from './components/AppShell.vue'
import ToastMsg from './components/ToastMsg.vue'
import CardModal from './components/CardModal.vue'
import CardDetailView from './components/CardDetailView.vue'
import TalismanReveal from './components/TalismanReveal.vue'
import FriendAcceptReveal from './components/FriendAcceptReveal.vue'
import SplashPage from './pages/SplashPage.vue'
import LoginPage from './pages/LoginPage.vue'
import SignupPage from './pages/SignupPage.vue'
import OAuthPage from './pages/OAuthPage.vue'
import OnboardPage from './pages/OnboardPage.vue'
import DashboardPage from './pages/DashboardPage.vue'
import WorkspacePage from './pages/WorkspacePage.vue'
import RecordsPage from './pages/RecordsPage.vue'
import CommunityPage from './pages/CommunityPage.vue'
import SettingsPage from './pages/SettingsPage.vue'
import { PAST_CARDS } from './data/demo.js'
import { useAuthStore } from './stores/auth'
import { logout as logoutApi } from './api/auth'
import { sendHeartbeat, fetchFriendRequests, acceptFriendRequest, rejectFriendRequest } from './api/community'

const auth = useAuthStore()

const screen = ref('splash')   // splash | login | signup | oauth | onboard | app
const route = ref('dash')      // dash | workspace | records | community | settings
const guest = ref(false)
const userName = ref('')        // 로그인한 사용자 닉네임
const signupEmail = ref('')     // 가입 완료 후 로그인 페이지에 프리필할 이메일
const cards = ref([...PAST_CARDS])
const toast = ref(null)
const openCard = ref(null)
const detailOpen = ref(false)  // 상세보기 리포트
const prefillText = ref('')    // 사이드바 빠른 던지기 → 워크스페이스

// 받은 부적 (데모: 채린이 보낸 부적이 도착해 있음)
const incomingTalisman = ref({ from: '채린', note: '오늘도 잘 버텼어!', color: '#ffd6e4', accent: '#e2553e' })
const friendRequest = ref(null)
const friendAccepted = ref(null)
function acceptFriend(req) {
  friendAccepted.value = req
  friendRequest.value = null
}
async function handleSidebarAccept(req) {
  if (req?.id) {
    try { await acceptFriendRequest(req.id) } catch { /* 실패해도 상태 정리 */ }
  }
  acceptFriend(req)
  loadFriendRequests()
}
async function handleSidebarReject(req) {
  if (req?.id) {
    try { await rejectFriendRequest(req.id) } catch { /* 실패해도 상태 정리 */ }
  }
  friendRequest.value = null
  loadFriendRequests()
}
async function loadFriendRequests() {
  if (guest.value || !auth.isAuthenticated) return
  try {
    const { data } = await fetchFriendRequests()
    const list = Array.isArray(data) ? data : []
    friendRequest.value = list.length > 0 ? { id: list[0].id, from: list[0].requesterNickname } : null
  } catch {
    friendRequest.value = null
  }
}
const revealing = ref(false)
function checkTalisman() {
  route.value = 'community'
  revealing.value = true
}
function collectTalisman() {
  revealing.value = false
  incomingTalisman.value = null
}

// 활동상태(presence) heartbeat — 로그인 상태에서 30초마다 호출해 친구들의 isActive 판단 근거가 된다.
let heartbeatTimer = null
function startHeartbeat() {
  if (guest.value || !auth.isAuthenticated) return
  stopHeartbeat()
  sendHeartbeat().catch(() => {})            // 진입 즉시 1회 (실패는 조용히 무시 — 401이면 인터셉터가 처리)
  heartbeatTimer = setInterval(() => { sendHeartbeat().catch(() => {}) }, 30000)
}
function stopHeartbeat() {
  if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null }
}

let splashTimer
onMounted(() => {
  window.addEventListener('msj:unauthorized', handleUnauthorized)
  // 새로고침/재진입 시 저장된 토큰이 있으면 스플래시/로그인을 건너뛰고 바로 앱으로 복귀.
  if (auth.isAuthenticated) {
    userName.value = auth.user?.nickname || ''
    screen.value = 'app'; route.value = 'dash'
    startHeartbeat()
    loadFriendRequests()
    return
  }
  splashTimer = setTimeout(() => { if (screen.value === 'splash') screen.value = 'login' }, 2100)
})
onUnmounted(() => {
  clearTimeout(splashTimer)
  stopHeartbeat()
  window.removeEventListener('msj:unauthorized', handleUnauthorized)
})

function showToast(m) {
  toast.value = m
  setTimeout(() => { toast.value = null }, 1800)
}

function login() { guest.value = false; screen.value = 'oauth' }
function emailLogin(user) {
  // LoginPage가 /user/me 응답(user 객체)을 넘겨줌
  guest.value = false
  userName.value = user?.nickname || ''
  screen.value = 'app'; route.value = 'dash'
  startHeartbeat()
  loadFriendRequests()
}
function signupDone(payload) {
  // 가입 직후 토큰 발급 없음 → 로그인 페이지로 (이메일 프리필)
  signupEmail.value = payload?.email || ''
  screen.value = 'login'
}
function enterGuest() { guest.value = true; userName.value = ''; screen.value = 'app'; route.value = 'dash' }
async function logout() {
  stopHeartbeat()
  // 서버에서 refreshToken을 먼저 무효화 (네트워크 실패해도 로컬 정리는 진행).
  try { if (auth.refreshToken) await logoutApi({ refreshToken: auth.refreshToken }) } catch { /* 서버 무효화 실패는 무시 */ }
  auth.clearAuth(); guest.value = false; userName.value = ''; screen.value = 'login'; route.value = 'dash'
}

function handleUnauthorized() {
  // 토큰 만료(401): axios 인터셉터가 토큰을 비우고 이 이벤트를 발생 → 로그인 화면으로
  stopHeartbeat()
  guest.value = false
  userName.value = ''
  screen.value = 'login'
  route.value = 'dash'
}

function setRoute(r) {
  if (r !== 'workspace') prefillText.value = ''
  route.value = r
}

function quickThrow(text) {
  prefillText.value = text
  route.value = 'workspace'
}
</script>

<template>
  <WobbleDefs />

  <!-- 진입 화면 (앱 진입 전) -->
  <div v-if="screen !== 'app'" class="entry" style="display: flex; flex-direction: column; height: 100%; position: relative; z-index: 1">
    <SplashPage v-if="screen === 'splash'" />
    <LoginPage v-else-if="screen === 'login'" :initial-email="signupEmail" @login="login" @submit="emailLogin" @signup="signupEmail = ''; screen = 'signup'" @guest="enterGuest" />
    <SignupPage v-else-if="screen === 'signup'" @done="signupDone" @login="screen = 'login'" />
    <OAuthPage v-else-if="screen === 'oauth'" @done="screen = 'onboard'" />
    <OnboardPage v-else-if="screen === 'onboard'" @done="screen = 'app'; route = 'dash'" />
  </div>

  <!-- 메인 웹 앱 -->
  <template v-else>
    <AppShell
      :route="route" :guest="guest"
      :user-name="userName"
      :incoming-talisman="incomingTalisman"
      :friend-request="friendRequest"
      @set-route="setRoute"
      @logout="guest ? (screen = 'login') : (route = 'settings')"
      @quick-throw="quickThrow"
      @check-talisman="checkTalisman"
      @accept-friend="handleSidebarAccept"
      @reject-friend="handleSidebarReject"
    >
      <DashboardPage v-if="route === 'dash'" :guest="guest" @new="route = 'workspace'" />
      <WorkspacePage v-else-if="route === 'workspace'" :key="prefillText" :guest="guest" :initial-text="prefillText" @end="detailOpen = true" />
      <RecordsPage v-else-if="route === 'records'" :cards="cards" @open-card="openCard = $event" />
      <CommunityPage v-else-if="route === 'community'" :guest="guest" :friend-request="friendRequest" @accept-friend="acceptFriend($event); loadFriendRequests()" @reject-friend="loadFriendRequests()" />
      <SettingsPage v-else-if="route === 'settings'" :guest="guest" @logout="logout" />
    </AppShell>

    <CardModal v-if="openCard" :card="openCard" @close="openCard = null" @save="openCard = null; detailOpen = true" @bookmark="c => { const idx = cards.findIndex(x => x.id === c.id); if (idx > -1) cards[idx] = { ...cards[idx], bookmarked: c.bookmarked } }" />
    <CardDetailView v-if="detailOpen" @close="detailOpen = false; route = 'records'" @bookmark="cards.unshift({ id: Date.now(), date: '2026년 5월 20일', title: '오늘은 사실보다 해석이 지배했어요', remember: '해석 42% · 핵심 트리거: 친구가 답장 안 했다', mood: 'interpretation', bookmarked: true })" />
    <TalismanReveal v-if="revealing && incomingTalisman" :talisman="incomingTalisman" @close="collectTalisman" />
    <FriendAcceptReveal v-if="friendAccepted" :friend="friendAccepted" @close="friendAccepted = null" />
    <ToastMsg v-if="toast" :msg="toast" />
  </template>
</template>
