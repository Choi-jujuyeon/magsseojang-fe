<script setup>
// 앱 라우터 — splash → login → (oauth → onboard) → 웹 앱 셸
import { ref, onMounted, onUnmounted } from 'vue'
import WobbleDefs from './components/WobbleDefs.vue'
import AppShell from './components/AppShell.vue'
import ToastMsg from './components/ToastMsg.vue'
import CardModal from './components/CardModal.vue'
import CardDetailView from './components/CardDetailView.vue'
import SplashPage from './pages/SplashPage.vue'
import LoginPage from './pages/LoginPage.vue'
import OAuthPage from './pages/OAuthPage.vue'
import OnboardPage from './pages/OnboardPage.vue'
import DashboardPage from './pages/DashboardPage.vue'
import WorkspacePage from './pages/WorkspacePage.vue'
import RecordsPage from './pages/RecordsPage.vue'
import CommunityPage from './pages/CommunityPage.vue'
import SettingsPage from './pages/SettingsPage.vue'
import { PAST_CARDS } from './data/demo.js'

const screen = ref('splash')   // splash | login | oauth | onboard | app
const route = ref('dash')      // dash | workspace | records | community | settings
const guest = ref(false)
const cards = ref([...PAST_CARDS])
const toast = ref(null)
const openCard = ref(null)
const detailOpen = ref(false)  // 상세보기 리포트
const prefillText = ref('')    // 사이드바 빠른 던지기 → 워크스페이스

let splashTimer
onMounted(() => {
  splashTimer = setTimeout(() => { if (screen.value === 'splash') screen.value = 'login' }, 2100)
})
onUnmounted(() => clearTimeout(splashTimer))

function showToast(m) {
  toast.value = m
  setTimeout(() => { toast.value = null }, 1800)
}

function login() { guest.value = false; screen.value = 'oauth' }
function enterGuest() { guest.value = true; screen.value = 'app'; route.value = 'dash' }
function logout() { guest.value = false; screen.value = 'login'; route.value = 'dash' }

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
    <LoginPage v-else-if="screen === 'login'" @login="login" @guest="enterGuest" />
    <OAuthPage v-else-if="screen === 'oauth'" @done="screen = 'onboard'" />
    <OnboardPage v-else-if="screen === 'onboard'" @done="screen = 'app'; route = 'dash'" />
  </div>

  <!-- 메인 웹 앱 -->
  <template v-else>
    <AppShell
      :route="route" :guest="guest"
      @set-route="setRoute"
      @logout="guest ? (screen = 'login') : (route = 'settings')"
      @quick-throw="quickThrow"
    >
      <DashboardPage v-if="route === 'dash'" :guest="guest" @new="route = 'workspace'" />
      <WorkspacePage v-else-if="route === 'workspace'" :key="prefillText" :guest="guest" :initial-text="prefillText" @end="detailOpen = true" />
      <RecordsPage v-else-if="route === 'records'" :cards="cards" @open-card="openCard = $event" />
      <CommunityPage v-else-if="route === 'community'" />
      <SettingsPage v-else-if="route === 'settings'" :guest="guest" @logout="logout" />
    </AppShell>

    <CardModal v-if="openCard" :card="openCard" @close="openCard = null" @save="openCard = null; detailOpen = true" @bookmark="c => { const idx = cards.findIndex(x => x.id === c.id); if (idx > -1) cards[idx] = { ...cards[idx], bookmarked: c.bookmarked } }" />
    <CardDetailView v-if="detailOpen" @close="detailOpen = false; route = 'records'" @bookmark="cards.unshift({ id: Date.now(), date: '2026년 5월 20일', title: '오늘은 사실보다 해석이 지배했어요', remember: '해석 42% · 핵심 트리거: 친구가 답장 안 했다', mood: 'interpretation', bookmarked: true })" />
    <ToastMsg v-if="toast" :msg="toast" />
  </template>
</template>
