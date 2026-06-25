<script setup>
// 앱 라우터 — splash → login → (oauth → onboard) → 웹 앱 셸
import { ref, onMounted, onUnmounted } from "vue";
import { deleteFlow, fetchFlowDetail, updateFlow } from "./api/flow";
import WobbleDefs from "./components/WobbleDefs.vue";
import AppShell from "./components/AppShell.vue";
import ToastMsg from "./components/ToastMsg.vue";
import CardModal from "./components/CardModal.vue";
import CardDetailView from "./components/CardDetailView.vue";
import TalismanReveal from "./components/TalismanReveal.vue";
import FriendAcceptReveal from "./components/FriendAcceptReveal.vue";
import SplashPage from "./pages/SplashPage.vue";
import LoginPage from "./pages/LoginPage.vue";
import SignupPage from "./pages/SignupPage.vue";
import OAuthPage from "./pages/OAuthPage.vue";
import OnboardPage from "./pages/OnboardPage.vue";
import DashboardPage from "./pages/DashboardPage.vue";
import WorkspacePage from "./pages/WorkspacePage.vue";
import RecordsPage from "./pages/RecordsPage.vue";
import CommunityPage from "./pages/CommunityPage.vue";
import SettingsPage from "./pages/SettingsPage.vue";
import { PAST_CARDS } from "./data/demo.js";
import { useAuthStore } from "./stores/auth";
import { logout as logoutApi } from "./api/auth";
import { sendHeartbeat, fetchFriendRequests, acceptFriendRequest, rejectFriendRequest, fetchUnreadTalismans } from "./api/community";

const auth = useAuthStore();

const screen = ref("splash"); // splash | login | signup | oauth | onboard | app
const route = ref("dash"); // dash | workspace | records | community | settings
const guest = ref(false);
const userName = ref(""); // 로그인한 사용자 닉네임
const signupEmail = ref(""); // 가입 완료 후 로그인 페이지에 프리필할 이메일
const cards = ref([...PAST_CARDS]);
const toast = ref(null);
const openCard = ref(null);
const detailOpen = ref(false);
const detailFlow = ref(null);
const recordsReloadKey = ref(0);

const prefillText = ref(""); // 사이드바 빠른 던지기 → 워크스페이스

const incomingTalisman = ref(null);
const friendRequest = ref({ from: "지수" });
const friendAccepted = ref(null);
function acceptFriend(req) {
  friendAccepted.value = req;
  friendRequest.value = null;
}
const revealing = ref(false);
async function handleSidebarAccept(req) {
  if (req?.id) {
    try {
      await acceptFriendRequest(req.id);
    } catch {
      /* 실패해도 상태 정리 */
    }
  }
  acceptFriend(req);
  loadFriendRequests();
}
async function handleSidebarReject(req) {
  if (req?.id) {
    try {
      await rejectFriendRequest(req.id);
    } catch {
      /* 실패해도 상태 정리 */
    }
  }
  friendRequest.value = null;
  loadFriendRequests();
}
async function loadFriendRequests() {
  if (guest.value || !auth.isAuthenticated) return;
  try {
    const { data } = await fetchFriendRequests();
    const list = Array.isArray(data) ? data : [];
    friendRequest.value = list.length > 0 ? { id: list[0].id, from: list[0].requesterNickname } : null;
  } catch {
    friendRequest.value = null;
  }
}
const talismanRevealQueue = [];
function enqueueTalisman(item) {
  talismanRevealQueue.push(item);
  if (!revealing.value) showNextTalisman();
}
function showNextTalisman() {
  if (!talismanRevealQueue.length) return;
  incomingTalisman.value = talismanRevealQueue.shift();
}
function checkTalisman() {
  revealing.value = true;
}
function collectTalisman() {
  revealing.value = false;
  incomingTalisman.value = null;
  showNextTalisman();
}

// 활동상태(presence) heartbeat — 로그인 상태에서 30초마다 호출해 친구들의 isActive 판단 근거가 된다.
let heartbeatTimer = null;
function startHeartbeat() {
  if (guest.value || !auth.isAuthenticated) return;
  stopHeartbeat();
  sendHeartbeat().catch(() => {}); // 진입 즉시 1회 (실패는 조용히 무시 — 401이면 인터셉터가 처리)
  heartbeatTimer = setInterval(() => {
    sendHeartbeat().catch(() => {});
  }, 30000);
}
function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

// 부적 알람 — 로그인 상태에서 /talismans/unread를 폴링한다.
//   · count → 부적북 배지(unreadTalismanCount, CommunityPage로 내려줌)
//   · 새로 도착한 item마다 "○○님이 부적을 보냈어요" 토스트 (발송될 때마다 계속 뜸)
const unreadTalismanCount = ref(0);
const seenTalismanKeys = new Set(); // 이미 토스트로 알린 부적(중복 알림 방지)
let talismanTimer = null;
function talismanItemKey(it) {
  return it?.id ?? `${it?.senderName ?? it?.fromNickname ?? it?.nickname ?? ""}|${it?.date ?? it?.createdAt ?? ""}`;
}
async function pollTalismans(silent = false) {
  // silent=true → 배지만 갱신하고 토스트는 띄우지 않음(진입 직후 기존 미읽음 시드용)
  if (guest.value || !auth.isAuthenticated) return;
  try {
    const { data } = await fetchUnreadTalismans();
    const items = Array.isArray(data?.items) ? data.items : [];
    unreadTalismanCount.value = data?.count ?? items.length;
    for (const it of items) {
      const key = talismanItemKey(it);
      if (seenTalismanKeys.has(key)) continue;
      seenTalismanKeys.add(key);
      if (!silent) {
        const name = it?.senderName ?? it?.fromNickname ?? it?.nickname ?? "친구";
        showToast(`${name}님이 부적을 보냈어요`);
        enqueueTalisman({
          from: name,
          note: it?.message ?? "",
          emotionCategory: it?.emotionCategory ?? "",
        });
      }
    }
  } catch {
    /* 조용히 무시 — 401이면 인터셉터가 처리 */
  }
}
function startTalismanPoll() {
  if (guest.value || !auth.isAuthenticated) return;
  stopTalismanPoll();
  pollTalismans(true); // 진입 시: 기존 미읽음은 배지에만 반영(토스트 X)
  talismanTimer = setInterval(() => pollTalismans(false), 20000);
}
function stopTalismanPoll() {
  if (talismanTimer) {
    clearInterval(talismanTimer);
    talismanTimer = null;
  }
}
function resetTalismanAlarm() {
  stopTalismanPoll();
  unreadTalismanCount.value = 0;
  seenTalismanKeys.clear();
}
// 부적북에서 읽음 처리됨 → 서버 기준으로 배지를 즉시 다시 맞춘다.
function onTalismansRead() {
  pollTalismans(true);
}

let splashTimer;
onMounted(() => {
  window.addEventListener("msj:unauthorized", handleUnauthorized);
  // 새로고침/재진입 시 저장된 토큰이 있으면 스플래시/로그인을 건너뛰고 바로 앱으로 복귀.
  if (auth.isAuthenticated) {
    userName.value = auth.user?.nickname || "";
    screen.value = "app";
    route.value = "dash";
    startHeartbeat();
    startTalismanPoll();
    loadFriendRequests();
    return;
  }
  splashTimer = setTimeout(() => {
    if (screen.value === "splash") screen.value = "login";
  }, 2100);
});
onUnmounted(() => {
  clearTimeout(splashTimer);
  stopHeartbeat();
  stopTalismanPoll();
  window.removeEventListener("msj:unauthorized", handleUnauthorized);
});

// 토스트 — 여러 부적이 한 번에 들어와도 순서대로 하나씩 보여준다(덮어쓰기 방지).
const toastQueue = []
let toastShowing = false
function showToast(m) {
  toastQueue.push(m);
  if (!toastShowing) drainToasts();
}
function drainToasts() {
  if (!toastQueue.length) {
    toastShowing = false;
    return;
  }
  toastShowing = true;
  toast.value = toastQueue.shift();
  setTimeout(() => {
    toast.value = null;
    setTimeout(drainToasts, 220);
  }, 1800);
}
async function openFlowDetail(card) {
  const flowId = card?.flowId ?? card?.id;

  if (!flowId) {
    showToast("기록 ID를 찾지 못했어요.");
    return;
  }

  try {
    const { data } = await fetchFlowDetail(flowId);

    detailFlow.value = data;
    openCard.value = null;
    detailOpen.value = true;
  } catch (error) {
    console.error(error);
    showToast("상세 기록을 불러오지 못했어요.");
  }
}
function login() {
  guest.value = false;
  screen.value = "oauth";
}
function emailLogin(user) {
  // LoginPage가 /user/me 응답(user 객체)을 넘겨줌
  guest.value = false;
  userName.value = user?.nickname || "";
  screen.value = "app";
  route.value = "dash";
  startHeartbeat();
  startTalismanPoll();
  loadFriendRequests();
}
function signupDone(payload) {
  // 가입 직후 토큰 발급 없음 → 로그인 페이지로 (이메일 프리필)
  signupEmail.value = payload?.email || "";
  screen.value = "login";
}
function enterGuest() {
  guest.value = true;
  userName.value = "";
  screen.value = "app";
  route.value = "dash";
}
async function logout() {
  stopHeartbeat();
  resetTalismanAlarm();
  // 서버에서 refreshToken을 먼저 무효화 (네트워크 실패해도 로컬 정리는 진행).
  try {
    if (auth.refreshToken) await logoutApi({ refreshToken: auth.refreshToken });
  } catch {
    /* 서버 무효화 실패는 무시 */
  }
  auth.clearAuth();
  guest.value = false;
  userName.value = "";
  screen.value = "login";
  route.value = "dash";
}

function handleUnauthorized() {
  // 토큰 만료(401): axios 인터셉터가 토큰을 비우고 이 이벤트를 발생 → 로그인 화면으로
  stopHeartbeat();
  resetTalismanAlarm();
  guest.value = false;
  userName.value = "";
  screen.value = "login";
  route.value = "dash";
}

function setRoute(r) {
  if (r !== "workspace") prefillText.value = "";
  route.value = r;
}

function quickThrow(text) {
  prefillText.value = text;
  route.value = "workspace";
}

async function handleCardBookmark(card) {
  const flowId = card.flowId ?? card.id;
  if (!flowId) return;

  const previousBookmarked = openCard.value?.bookmarked ?? false;

  if (openCard.value) {
    openCard.value.bookmarked = card.bookmarked;
  }

  try {
    await updateFlow(flowId, {
      bookmarked: card.bookmarked,
    });
  } catch (error) {
    console.error(error);

    if (openCard.value) {
      openCard.value.bookmarked = previousBookmarked;
    }

    showToast("북마크 저장에 실패했어요.");
  }
}
async function handleDetailBookmark(nextFlow) {
  if (!detailFlow.value?.id) return;

  const previousBookmarked = detailFlow.value.bookmarked ?? false;

  detailFlow.value.bookmarked = nextFlow.bookmarked;

  try {
    await updateFlow(detailFlow.value.id, {
      bookmarked: nextFlow.bookmarked,
    });
  } catch (error) {
    console.error(error);
    detailFlow.value.bookmarked = previousBookmarked;
    showToast("북마크 저장에 실패했어요.");
  }
}
async function handleDeleteFlow(card) {
  const flowId = card?.flowId ?? card?.id;

  if (!flowId) {
    showToast("삭제할 기록 ID를 찾지 못했어요.");
    return;
  }

  const ok = window.confirm("이 기록을 삭제할까요? 삭제한 기록은 되돌릴 수 없어요.");
  if (!ok) return;

  try {
    await deleteFlow(flowId);

    openCard.value = null;
    detailOpen.value = false;
    detailFlow.value = null;
    recordsReloadKey.value += 1;

    showToast("기록을 삭제했어요.");
  } catch (error) {
    console.error(error);
    showToast("기록 삭제에 실패했어요.");
  }
}

async function handleUpdateOneLine(card) {
  const flowId = card?.flowId ?? card?.id;
  if (!flowId) return;
  try {
    await updateFlow(flowId, { oneLine: card.oneLine });
    if (openCard.value) openCard.value.oneLine = card.oneLine;
    recordsReloadKey.value += 1;
    showToast("수정했어요.");
  } catch {
    showToast("수정에 실패했어요.");
  }
}
</script>

<template>
  <WobbleDefs />

  <!-- 진입 화면 (앱 진입 전) -->
  <div v-if="screen !== 'app'" class="entry" style="display: flex; flex-direction: column; height: 100%; position: relative; z-index: 1">
    <SplashPage v-if="screen === 'splash'" />
    <LoginPage
      v-else-if="screen === 'login'"
      :initial-email="signupEmail"
      @login="login"
      @submit="emailLogin"
      @signup="
        signupEmail = '';
        screen = 'signup';
      "
      @guest="enterGuest"
    />
    <SignupPage v-else-if="screen === 'signup'" @done="signupDone" @login="screen = 'login'" />
    <OAuthPage v-else-if="screen === 'oauth'" @done="screen = 'onboard'" />
    <OnboardPage
      v-else-if="screen === 'onboard'"
      @done="
        screen = 'app';
        route = 'dash';
      "
    />
  </div>

  <!-- 메인 웹 앱 -->
  <template v-else>
    <AppShell
      :route="route"
      :guest="guest"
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
      <WorkspacePage v-else-if="route === 'workspace'" :key="prefillText" :guest="guest" :initial-text="prefillText" @end="detailOpen = true" @open-detail="openFlowDetail({ id: $event })" />
      <RecordsPage v-else-if="route === 'records'" :key="recordsReloadKey" @open-card="openCard = $event" />
      <CommunityPage
        v-else-if="route === 'community'"
        :guest="guest"
        :friend-request="friendRequest"
        :unread-count="unreadTalismanCount"
        @accept-friend="
          acceptFriend($event);
          loadFriendRequests();
        "
        @reject-friend="loadFriendRequests()"
        @talismans-read="onTalismansRead"
      />
      <SettingsPage v-else-if="route === 'settings'" :guest="guest" @logout="logout" />
    </AppShell>

    <CardModal v-if="openCard" :card="openCard" @close="openCard = null" @save="openFlowDetail(openCard)" @bookmark="handleCardBookmark" @delete="handleDeleteFlow" @update="handleUpdateOneLine" />
    <CardDetailView
      v-if="detailOpen && detailFlow"
      :flow="detailFlow"
      @close="
        detailOpen = false;
        detailFlow = null;
        route = 'records';
      "
      @bookmark="handleDetailBookmark"
    />
    <TalismanReveal v-if="revealing && incomingTalisman" :talisman="incomingTalisman" @close="collectTalisman" />
    <FriendAcceptReveal v-if="friendAccepted" :friend="friendAccepted" @close="friendAccepted = null" />
    <ToastMsg v-if="toast" :msg="toast" />
  </template>
</template>
