<script setup>
// 커뮤니티 — 친구들의 활동 엿보기 (백엔드 /friends · /talismans · /me 연동)
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useAuthStore } from "../stores/auth";
import SketchBox from "../components/SketchBox.vue";
import SketchButton from "../components/SketchButton.vue";
import Doodles from "../components/Doodles.vue";
import ScatterBg from "../components/ScatterBg.vue";
import ReportNotification from "../components/ReportNotification.vue";
import ToastMsg from "../components/ToastMsg.vue";
import {
  fetchFriendCode,
  updateProfile,
  sendFriendRequest,
  fetchFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  fetchFriends,
  fetchActiveFriendCount,
  deleteFriend,
  sendTalisman,
  fetchReceivedTalismans,
  markTalismanReadByDate,
} from "../api/community";
import iconDucky from "../assets/MSJ-icon/ducky.png";
import iconApple from "../assets/MSJ-icon/apple.png";
import iconBunny from "../assets/MSJ-icon/bunny.png";
import iconPallet from "../assets/MSJ-icon/pallet.png";
import iconTree from "../assets/MSJ-icon/tree.png";
import iconStar from "../assets/MSJ-icon/stars.png";
import iconHeart from "../assets/MSJ-icon/heart.png";
import iconCrown from "../assets/MSJ-icon/crown.png";
import iconSparkle from "../assets/MSJ-icon/sparkle.png";
import iconMusic from "../assets/MSJ-icon/music.png";
import iconCat from "../assets/MSJ-icon/cat.png";
import iconFlower from "../assets/MSJ-icon/flower.png";
import iconCloud from "../assets/MSJ-icon/cloud.png";
import iconBook from "../assets/MSJ-icon/book.png";
import iconBookClosed from "../assets/MSJ-icon/book-closed.png";
import luckyAnger from "../assets/MSJ-lucky/anger-luck.png";
import luckyDisgust from "../assets/MSJ-lucky/disgust-luck.png";
import luckyFear from "../assets/MSJ-lucky/fear-luck.png";
import luckyJoy from "../assets/MSJ-lucky/joy-luck.png";
import luckySadness from "../assets/MSJ-lucky/sadness-luck.png";
import luckySurprised from "../assets/MSJ-lucky/surprised-luck.png";

// 감정(6종) → 부적 용지 이미지. 백엔드 emotionCategory 값 기준.
// (파일명은 surprised지만 백엔드 값은 surprise 라서 키를 맞춰 둠)
const LUCKY_BY_EMOTION = {
  joy: luckyJoy,
  sadness: luckySadness,
  anger: luckyAnger,
  fear: luckyFear,
  disgust: luckyDisgust,
  surprise: luckySurprised,
};
const LUCKY_FALLBACK = [luckyJoy, luckySadness, luckyAnger, luckyFear, luckyDisgust, luckySurprised];
// emotion이 매핑에 없거나 비어 있으면 인덱스로 돌려 다양성 유지.
function luckyForEmotion(emotion, i = 0) {
  const key = String(emotion || "").toLowerCase();
  return LUCKY_BY_EMOTION[key] || LUCKY_FALLBACK[i % LUCKY_FALLBACK.length];
}

const SCATTER = [
  { src: iconBunny, size: 124, x: "5%", y: "3%", rot: -8, op: 0.9 },
  { src: iconApple, size: 84, x: "42%", y: "2%", rot: 5, op: 0.8 },
  { src: iconCloud, size: 164, x: "60%", y: "2%", rot: 0, op: 0.85 },
  { src: iconDucky, size: 94, x: "80%", y: "8%", rot: 12, op: 0.85 },
  { src: iconTree, size: 78, x: "10%", y: "18%", rot: -10, op: 0.8 },
  { src: iconStar, size: 92, x: "72%", y: "16%", rot: -6, op: 0.8 },
  { src: iconPallet, size: 70, x: "30%", y: "22%", rot: 0, op: 0.75 },
  { src: iconCat, size: 90, x: "86%", y: "38%", rot: 6, op: 0.8 },
  { src: iconSparkle, size: 84, x: "4%", y: "42%", rot: 5, op: 0.75 },
  { src: iconHeart, size: 80, x: "55%", y: "44%", rot: -14, op: 0.8 },
  { src: iconMusic, size: 106, x: "74%", y: "58%", rot: 8, op: 0.8 },
  { src: iconFlower, size: 134, x: "12%", y: "62%", rot: -4, op: 0.8 },
  { src: iconCrown, size: 90, x: "88%", y: "68%", rot: -8, op: 0.8 },
  { src: iconBunny, size: 80, x: "45%", y: "76%", rot: 10, op: 0.75 },
  { src: iconDucky, size: 72, x: "6%", y: "82%", rot: -8, op: 0.75 },
  { src: iconApple, size: 66, x: "78%", y: "84%", rot: 12, op: 0.75 },
  { src: iconTree, size: 110, x: "28%", y: "90%", rot: 0, op: 0.7 },
];

const auth = useAuthStore();
const displayName = computed(() => auth.user?.nickname || "오늘도 막써요");
const profileColor = computed(() => auth.user?.themeColor || "#ffd6e4");
const statusMessage = computed(() => auth.user?.statusMessage || "");

const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const editing = ref(false);
const saving = ref(false);
const form = ref({ statusMessage: "", themeColor: "#ffd6e4", accentColor: "#e2553e" });
const statusOk = computed(() => form.value.statusMessage.length <= 100);
const themeOk = computed(() => HEX_RE.test(form.value.themeColor));
const accentOk = computed(() => HEX_RE.test(form.value.accentColor));
const formValid = computed(() => statusOk.value && themeOk.value && accentOk.value);
function startEdit() {
  form.value = {
    statusMessage: auth.user?.statusMessage || "",
    themeColor: auth.user?.themeColor || "#ffd6e4",
    accentColor: auth.user?.accentColor || "#e2553e",
  };
  editing.value = true;
}
function cancelEdit() {
  editing.value = false;
}
async function saveProfile() {
  if (!formValid.value || saving.value) return;
  saving.value = true;
  try {
    const { data } = await updateProfile({
      statusMessage: form.value.statusMessage,
      themeColor: form.value.themeColor,
      accentColor: form.value.accentColor,
    });
    auth.setAuth(auth.accessToken, { ...(auth.user || {}), ...form.value, ...(data || {}) });
    editing.value = false;
    showToast("프로필을 저장했어요");
  } catch {
    showToast("저장에 실패했어요");
  } finally {
    saving.value = false;
  }
}

const props = defineProps({
  guest: { type: Boolean, default: false },
  friendRequest: { type: Object, default: null },
  unreadCount: { type: Number, default: 0 }, // 안 읽은 부적 수 — App의 폴링 결과를 받아 배지로 표시
});
const emit = defineEmits(["acceptFriend", "rejectFriend", "talismansRead"]);

/* ──────────── 화면 상태 ──────────── */
const loading = ref(true);
const errorMsg = ref("");

const friends = ref([]); // GET /friends 원본
const activeCount = ref(null); // GET /friends/active-count (응답 형태가 불확실 → 방어적으로 읽음)
const requests = ref([]); // GET /friends/requests
const myCode = ref(""); // GET /me/friend-code
const received = ref([]); // GET /talismans/received

/* ──────────── 토스트 ──────────── */
const toast = ref("");
let toastTimer = null;
function showToast(m) {
  toast.value = m;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = "";
  }, 1800);
}

/* ──────────── 표시용 가공 ──────────── */
const DECOS = ["heart", "sparkle", "sprout", "spiral", "sun", "sparkle"];
const CARD_FILTERS = ["wobA", "wobC", "wobB", "wobD", "wobA", "wobC"];
function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : `${d.getMonth() + 1}월 ${d.getDate()}일`;
}
// 부적 카드의 원본 날짜(읽음 처리 PATCH ?date= 에 그대로 보냄). 응답 키가 유동적이라 방어적으로 읽음.
function talismanDateKey(t) {
  return t?.date ?? t?.createdAt ?? t?.recordDate ?? null
}

const friendCards = computed(() =>
  friends.value.map((f, i) => {
    // pendingReport: 친구가 막 완성한 기록(부적 보낼 수 있음). { recordId } 객체이거나 없으면 null.
    // recordId가 있을 때만 부적 아이콘 노출 → 보내고 나면 목록 새로고침으로 사라진다.
    const recordId = f.pendingReport?.recordId ?? null;
    return {
      id: f.id, // = 사용자 id (삭제·부적발송 대상)
      name: f.nickname,
      mood: f.statusMessage || "오늘도 막써장에서",
      color: f.themeColor || "#efe9df",
      accent: f.accentColor || "#b8a98c",
      active: !!f.isActive,
      deco: DECOS[i % DECOS.length],
      showReport: recordId != null && !sentTalismanIds.has(f.id),
      recordId,
    };
  })
);
const activeFriends = computed(() => friendCards.value.filter((f) => f.active));
const activeCountDisplay = computed(() => activeCount.value ?? activeFriends.value.length);

// 받은 부적 → 부적북 카드. 기록(날짜)별로 묶여 오고, 같은 기록에 여러 명이 보낼 수 있다.
//   senderCount === 1 → "○○님이 부적을 보냈어요"
//   senderCount  > 1 → "○○ 외 (N-1)명이 부적을 보냈어요"
const talismanCards = computed(() =>
  [...received.value].sort((a, b) => {
    const da = talismanDateKey(a) ?? "";
    const db = talismanDateKey(b) ?? "";
    return db.localeCompare(da); // 최신순
  }).map((t, i) => {
    const senderName = t.representativeNickname ?? t.senderName ?? t.fromNickname ?? t.nickname ?? "친구";
    const senderCount = t.senderCount ?? 1;
    const senderLabel = senderCount > 1 ? `${senderName} 외 ${senderCount - 1}명이 부적을 보냈어요` : `${senderName}님이 부적을 보냈어요`;
    const dateKey = talismanDateKey(t); // 읽음 처리(PATCH ?date=)에 쓰는 원본 날짜
    const emotion = t.emotionCategory ?? t.emotion ?? null;
    return {
      id: t.id ?? dateKey ?? i,
      senderName,
      senderCount,
      senderLabel,
      message: t.message || "오늘의 마음을 잘 기록한 것만으로도 충분히 의미 있어요.",
      image: luckyForEmotion(emotion, i), // 대표 감정 → 부적 용지
      dateLabel: fmtDate(dateKey),
      dateKey,
      accent: "#c75e28",
      isRead: t.isRead ?? t.read ?? false,
      senders: t.senders ?? [],
    };
  })
);

/* ──────────── 로딩 ──────────── */
function readCount(data) {
  if (typeof data === "number") return data;
  return data?.count ?? data?.activeCount ?? data?.active ?? null;
}
const MOCK_FRIENDS = [
  { id: "m1", nickname: "지수", statusMessage: "오늘도 화이팅!", themeColor: "#ffd6e4", accentColor: "#e2553e", isActive: true, pendingReport: null },
  { id: "m2", nickname: "민준", statusMessage: "커피 마시는 중", themeColor: "#d6e8ff", accentColor: "#3a7bd5", isActive: false, pendingReport: null },
  { id: "m3", nickname: "예린", statusMessage: "산책 다녀왔어요", themeColor: "#d6ffd8", accentColor: "#2e8b57", isActive: true, pendingReport: null },
  { id: "m4", nickname: "태양", statusMessage: "오늘 기분 최고", themeColor: "#fff3d6", accentColor: "#e8a800", isActive: true, pendingReport: null },
  { id: "m5", nickname: "하늘", statusMessage: "글쓰기 중...", themeColor: "#e8d6ff", accentColor: "#7a64bf", isActive: false, pendingReport: null },
  { id: "m6", nickname: "소율", statusMessage: "점심 뭐먹지", themeColor: "#ffecd6", accentColor: "#e8763c", isActive: true, pendingReport: null },
  { id: "m7", nickname: "도현", statusMessage: "막써장 첫날!", themeColor: "#d6f0ff", accentColor: "#2196f3", isActive: false, pendingReport: { recordId: "r7" } },
  { id: "m8", nickname: "나연", statusMessage: "생각 정리 중", themeColor: "#ffd6d6", accentColor: "#e2553e", isActive: true, pendingReport: null },
  { id: "m9", nickname: "유진", statusMessage: "독서 타임", themeColor: "#d6ffe8", accentColor: "#2e8b57", isActive: false, pendingReport: null },
  { id: "m10", nickname: "재원", statusMessage: "운동 다녀옴", themeColor: "#f0d6ff", accentColor: "#9c27b0", isActive: true, pendingReport: null },
  { id: "m11", nickname: "수아", statusMessage: "오늘 날씨 좋다", themeColor: "#fffbd6", accentColor: "#c8a000", isActive: true, pendingReport: null },
  { id: "m12", nickname: "정호", statusMessage: "배고프다", themeColor: "#d6e8d6", accentColor: "#4caf50", isActive: false, pendingReport: null },
  { id: "m13", nickname: "다은", statusMessage: "음악 듣는 중", themeColor: "#ffd6f0", accentColor: "#e91e8c", isActive: true, pendingReport: null },
  { id: "m14", nickname: "승민", statusMessage: "코딩하는 중", themeColor: "#d6deff", accentColor: "#3f51b5", isActive: false, pendingReport: { recordId: "r14" } },
  { id: "m15", nickname: "채원", statusMessage: "맛있는 거 먹었다", themeColor: "#ffe8d6", accentColor: "#ff6b35", isActive: true, pendingReport: null },
  { id: "m16", nickname: "현우", statusMessage: "낮잠 자고 싶다", themeColor: "#d6f5ff", accentColor: "#00bcd4", isActive: false, pendingReport: null },
  { id: "m17", nickname: "아영", statusMessage: "일기 쓰는 중", themeColor: "#ffd6e8", accentColor: "#e91e63", isActive: true, pendingReport: null },
  { id: "m18", nickname: "태민", statusMessage: "오늘도 수고했어", themeColor: "#e8ffd6", accentColor: "#8bc34a", isActive: false, pendingReport: null },
];

async function loadFriends() {
  const { data } = await fetchFriends();
  friends.value = [...(Array.isArray(data) ? data : []), ...MOCK_FRIENDS];
}
async function loadActiveCount() {
  try {
    activeCount.value = readCount((await fetchActiveFriendCount()).data);
  } catch {
    activeCount.value = null;
  }
}
async function loadRequests() {
  try {
    const { data } = await fetchFriendRequests();
    requests.value = Array.isArray(data) ? data : [];
  } catch {
    requests.value = [];
  }
}
async function loadCode() {
  // 응답: { friendCode: "MSJ-AB12CD" } — 가입 시 자동 발급되어 항상 존재.
  try {
    myCode.value = (await fetchFriendCode()).data?.friendCode ?? "";
  } catch {
    myCode.value = "";
  }
}
async function loadReceived() {
  try {
    const { data } = await fetchReceivedTalismans();
    received.value = Array.isArray(data) ? data : [];
  } catch {
    received.value = [];
  }
}

async function loadAll() {
  if (props.guest) {
    loading.value = false;
    return;
  }
  loading.value = true;
  errorMsg.value = "";
  try {
    // 친구 목록은 핵심이라 실패하면 에러 화면, 나머지는 개별 try/catch로 조용히 처리.
    await Promise.all([loadFriends(), loadActiveCount(), loadRequests(), loadCode(), loadReceived()]);
  } catch {
    errorMsg.value = "친구 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
  } finally {
    loading.value = false;
  }
}

let refreshTimer = null;
onMounted(() => {
  loadAll();
  // 보고 있는 동안 친구의 활동 상태(isActive)를 최신으로 유지.
  if (!props.guest) {
    refreshTimer = setInterval(() => {
      loadFriends().catch(() => {});
      loadActiveCount();
    }, 30000);
  }
});
onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer);
  clearTimeout(toastTimer);
});

/* ──────────── 친구 추가(요청 보내기) 모달 ──────────── */
const showInvite = ref(false);
const friendCode = ref("");
const invited = ref(false);
const inviting = ref(false);
const inviteError = ref("");
async function submitInvite() {
  const code = friendCode.value.trim();
  if (!code || inviting.value) return;
  inviting.value = true;
  inviteError.value = "";
  try {
    await sendFriendRequest(code);
    invited.value = true;
  } catch (e) {
    const s = e.response?.status;
    inviteError.value =
      s === 404
        ? "그런 친구 코드를 찾지 못했어요."
        : s === 409
        ? "이미 친구이거나 요청을 보낸 상태예요."
        : s === 400
        ? "코드 형식을 확인해 주세요."
        : "요청을 보내지 못했어요. 잠시 후 다시 시도해 주세요.";
  } finally {
    inviting.value = false;
  }
}
function closeInvite() {
  showInvite.value = false;
  friendCode.value = "";
  invited.value = false;
  inviteError.value = "";
}
async function copyCode() {
  if (!myCode.value) return;
  try {
    await navigator.clipboard.writeText(myCode.value);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = myCode.value;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      /* 폴백도 실패 */
    }
    document.body.removeChild(ta);
  }
  showToast("친구 코드를 복사했어요");
}

/* ──────────── 받은 친구 요청 모달 ──────────── */
const showRequests = ref(false);
const busyReq = ref(null);

// prop(사이드바)과 API 결과를 합쳐서 단일 소스로 사용
const effectiveRequests = computed(() => {
  const list = [...requests.value];
  if (props.friendRequest) {
    const already = list.some((r) => r.requesterNickname === props.friendRequest.from);
    if (!already) list.unshift({ id: props.friendRequest.id || "__prop__", requesterNickname: props.friendRequest.from, createdAt: null });
  }
  return list;
});

async function accept(req) {
  if (busyReq.value) return;
  busyReq.value = req.id;
  const realId = req.id !== "__prop__" ? req.id : null;
  try {
    if (realId) await acceptFriendRequest(realId);
    requests.value = requests.value.filter((r) => r.id !== req.id);
    showRequests.value = false;
    emit("acceptFriend", { id: realId, from: req.requesterNickname });
    await Promise.all([loadFriends(), loadActiveCount()]);
  } catch {
    showToast("요청 처리에 실패했어요");
  } finally {
    busyReq.value = null;
  }
}
async function reject(req) {
  if (busyReq.value) return;
  busyReq.value = req.id;
  if (req.id === "__prop__") {
    emit("rejectFriend");
    showRequests.value = false;
    busyReq.value = null;
    return;
  }
  try {
    await rejectFriendRequest(req.id);
    requests.value = requests.value.filter((r) => r.id !== req.id);
  } catch {
    showToast("요청 처리에 실패했어요");
  } finally {
    busyReq.value = null;
  }
}

/* ──────────── 부적 보내기 모달 ──────────── */
const sentTalismanIds = new Set(); // 이번 세션에서 보낸 친구 id
const talismanFor = ref(null);
const talismanSent = ref(false);
const sending = ref(false);
const talismanError = ref("");
function openTalisman(f) {
  talismanFor.value = f;
  talismanSent.value = false;
  talismanError.value = "";
}
async function submitTalisman() {
  const f = talismanFor.value;
  if (!f || sending.value) return;
  sending.value = true;
  talismanError.value = "";
  try {
    await sendTalisman({ receiverId: f.id, recordId: f.recordId });
    talismanSent.value = true;
    sentTalismanIds.add(f.id);
    await loadFriends();
  } catch (e) {
    talismanError.value = e.response?.status === 409 ? "이미 이 기록에 부적을 보냈어요." : "부적을 보내지 못했어요. 잠시 후 다시 시도해 주세요.";
  } finally {
    sending.value = false;
  }
}
function closeTalisman() {
  talismanFor.value = null;
  talismanSent.value = false;
  talismanError.value = "";
}

/* ──────────── 부적북(받은 부적) 모달 ──────────── */
const showBook = ref(false);
const openSendersId = ref(null); // 보낸 사람 드롭다운 열린 카드 id
function toggleSenders(id) {
  openSendersId.value = openSendersId.value === id ? null : id;
}
async function openBook() {
  showBook.value = true;
  currentSpread.value = 0;
  await loadReceived();
  markSpreadRead(); // 펼쳐진 카드부터 읽음 처리
}

// 지금 펼친 스프레드(좌·우 카드)를 읽음 처리 — 카드(날짜) 단위 PATCH.
// "카드를 열면" 읽음으로 보고, 페이지를 넘길 때마다 새로 보이는 카드도 처리한다.
function markSpreadRead() {
  let changed = false;
  for (const card of [leftCard.value, rightCard.value]) {
    if (!card || card.isRead || !card.dateKey) continue;
    markTalismanReadByDate(card.dateKey).catch(() => {});
    // 원본(received)에도 읽음 표시 → 카드 렌더가 즉시 갱신됨
    received.value = received.value.map((t) => (talismanDateKey(t) === card.dateKey ? { ...t, isRead: true, read: true } : t));
    changed = true;
  }
  if (changed) emit("talismansRead"); // App이 배지(미읽음 수)를 다시 불러오도록 알림
}

/* ──────────── 친구 삭제 확인 모달 ──────────── */
const deleteTarget = ref(null);
const deleting = ref(false);
async function confirmDelete() {
  const f = deleteTarget.value;
  if (!f || deleting.value) return;
  deleting.value = true;
  try {
    await deleteFriend(f.id);
    showToast(`${f.name}님과 친구를 끊었어요`);
    deleteTarget.value = null;
    await Promise.all([loadFriends(), loadActiveCount()]);
  } catch {
    showToast("삭제에 실패했어요");
  } finally {
    deleting.value = false;
  }
}

/* ──────────── 친구 그리드 페이지네이션 ──────────── */
const friendPage = ref(0);
const totalFriendPages = computed(() => Math.max(1, Math.ceil(friendCards.value.length / 9)));
const pagedFriends = computed(() => friendCards.value.slice(friendPage.value * 9, (friendPage.value + 1) * 9));

/* ──────────── 부적북 페이지 ──────────── */
const currentSpread = ref(0);
const totalSpreads = computed(() => Math.max(1, Math.ceil(talismanCards.value.length / 2)));
const leftCard = computed(() => talismanCards.value[currentSpread.value * 2] ?? null);
const rightCard = computed(() => talismanCards.value[currentSpread.value * 2 + 1] ?? null);
function prevSpread() {
  if (currentSpread.value > 0) {
    currentSpread.value--;
    markSpreadRead();
  }
}
function nextSpread() {
  if (currentSpread.value < totalSpreads.value - 1) {
    currentSpread.value++;
    markSpreadRead();
  }
}
</script>

<template>
  <div class="screen-anim" style="position: relative; min-height: calc(100vh - 130px)">
    <ScatterBg :items="SCATTER" full-width />

    <div class="bk-header-wrap" style="position: relative; z-index: 1">
      <!-- 헤더 -->
      <div style="margin-bottom: 6px">
        <h1 class="hand" style="font-size: clamp(32px, 3.6vw, 44px); margin: 0; line-height: 1; background: var(--card); color: var(--ink); border: 2px solid var(--ink); border-radius: 999px; padding: 4px 22px; display: inline-block">커뮤니티</h1>
      </div>
      <p style="font-size: 14.5px; color: var(--ink-soft); font-weight: 500; margin: 10px 0 22px; line-height: 1.6">친구들이 지금 어떤 생각을 쓰고 있는지 살짝 엿봐요</p>

      <!-- 게스트 안내 -->
      <SketchBox v-if="guest" fill="var(--card)" :radius="20" filter="wobC" :sw="2.6">
        <div style="padding: 40px 24px; text-align: center">
          <Doodles type="heart" :size="52" color="#e8763c" />
          <p class="hand" style="font-size: 24px; margin: 14px 0 6px; color: #c75e28">로그인하고 친구와 함께해요</p>
          <p style="font-size: 14px; color: var(--ink-soft); font-weight: 500; line-height: 1.6">
            친구를 추가하고 서로 부적을 주고받는 건
            <br />
            로그인한 뒤에 쓸 수 있어요.
          </p>
        </div>
      </SketchBox>

      <!-- 로딩 -->
      <SketchBox v-else-if="loading" fill="var(--card)" :radius="20" filter="wobB" :sw="2.6">
        <div style="padding: 48px 24px; text-align: center">
          <div class="float" style="display: inline-block"><Doodles type="spiral" :size="44" /></div>
          <p class="hand" style="font-size: 20px; margin: 12px 0 0; color: var(--ink-soft)">친구들을 불러오는 중…</p>
        </div>
      </SketchBox>

      <!-- 에러 -->
      <SketchBox v-else-if="errorMsg" fill="var(--card)" :radius="20" filter="wobB" :sw="2.6">
        <div style="padding: 40px 24px; text-align: center">
          <Doodles type="cloud" :size="54" />
          <p style="font-size: 15px; color: var(--ink-soft); font-weight: 500; margin: 14px 0 18px; line-height: 1.6">{{ errorMsg }}</p>
          <div style="display: inline-block"><SketchButton fill="#e8763c" color="#fff" filter="wobB" @click="loadAll">다시 시도</SketchButton></div>
        </div>
      </SketchBox>

      <template v-else>
        <!-- 내 프로필 카드 -->
        <div v-if="!guest" style="margin-bottom: 14px">
          <SketchBox fill="var(--card)" :radius="20" filter="wobC" :sw="2.4">
            <div style="padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 24px">
              <!-- 왼쪽: 아바타 + 정보 -->
              <div style="display: flex; align-items: center; gap: 16px">
                <SketchBox :fill="profileColor" :radius="50" filter="wobA" :sw="2.2" style="width: 56px; height: 56px; flex-shrink: 0">
                  <div style="display: flex; align-items: center; justify-content: center; height: 56px">
                    <Doodles type="blob" :size="42" />
                  </div>
                </SketchBox>
                <div>
                  <div style="display: flex; align-items: center; gap: 10px">
                    <div class="hand" style="font-size: 22px; line-height: 1.2">{{ displayName }}</div>
                    <button class="tap prof-edit hand" @click="startEdit" style="font-size: 13px; padding: 3px 10px">수정</button>
                  </div>
                  <div style="font-size: 13px; color: var(--ink-soft); font-weight: 500; margin-top: 4px">
                    {{ statusMessage || "상태 메시지를 남겨보세요" }}
                  </div>
                  <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px">
                    <span style="font-size: 12px; color: var(--ink-soft); font-weight: 600">친구 코드</span>
                    <span class="hand" style="font-size: 14px; color: var(--ink); letter-spacing: 0.06em">{{ myCode || "…" }}</span>
                    <button class="prof-copy hand" :disabled="!myCode" @click="copyCode" style="font-size: 12px; padding: 2px 8px">복사</button>
                  </div>
                </div>
              </div>
              <!-- 오른쪽: 부적북 -->
              <SketchBox fill="#fff3d6" :radius="16" filter="wobA" :sw="2.2" style="flex-shrink: 0">
                <button class="bk-book-img-btn" style="display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 14px 20px" @click="openBook">
                  <span style="position: relative; display: block">
                    <span v-if="props.unreadCount" class="bk-unread">{{ props.unreadCount }}</span>
                    <img :src="iconBookClosed" alt="부적북" style="width: 80px; height: 80px; display: block; object-fit: contain" />
                  </span>
                  <span class="hand" style="font-size: 14px; color: var(--ink)">부적북</span>
                </button>
              </SketchBox>
            </div>
          </SketchBox>
        </div>

        <!-- 지금 활동 중 배너 -->
        <SketchBox fill="#fef3e2" :radius="20" filter="wobB" :sw="2.6">
          <div style="padding: 14px 20px; display: flex; align-items: center; gap: 14px">
            <div style="flex-shrink: 0"><Doodles type="sun" :size="36" color="#e8763c" /></div>
            <div>
              <p class="hand" style="font-size: 20px; margin: 0 0 2px">지금 활동 중!</p>
              <p style="font-size: 13px; color: var(--ink-soft); margin: 0; font-weight: 600">
                <b style="color: #e8763c">{{ activeCountDisplay }}명</b>
                의 친구가 막써장에서 생각을 정리하고 있어요
              </p>
            </div>
            <div v-if="!guest" style="margin-left: auto; flex-shrink: 0">
              <SketchBox fill="#fff" :radius="16" filter="wobC" :sw="2.4">
                <button class="bk-btn" @click="showRequests = true">
                  <span style="position: relative; line-height: 0">
                    <Doodles type="blob" :size="22" />
                    <span v-if="effectiveRequests.length" class="hand bk-count" style="position: absolute; top: -8px; right: -8px">{{ effectiveRequests.length }}</span>
                  </span>
                  <span class="hand" style="font-size: 18px">친구 요청</span>
                </button>
              </SketchBox>
            </div>
          </div>
        </SketchBox>

        <!-- 친구 그리드 -->
        <div style="margin-top: 20px; background: var(--card); border: 2.5px solid #3f372c; border-radius: 20px; padding: 16px 16px 14px; height: 710px; box-sizing: border-box; display: flex; flex-direction: column;">
          <!-- 친구 목록 헤더 -->
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; flex-shrink: 0; padding-bottom: 14px; border-bottom: 2px solid #e8e0d4">
            <p class="hand" style="font-size: 30px; margin: 0; line-height: 1">친구 목록</p>
            <SketchBox fill="#fff3d6" :radius="16" filter="wobC" :sw="2.4">
              <button class="bk-btn" @click="showInvite = true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5 V19 M5 12 H19" stroke="#3f372c" stroke-width="2.8" stroke-linecap="round" />
                </svg>
                <span class="hand" style="font-size: 18px">친구 추가</span>
              </button>
            </SketchBox>
          </div>

        <div class="friends-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 12px; row-gap: 20px; flex: 1; align-content: start">
          <SketchBox v-for="(f, i) in pagedFriends" :key="f.id" fill="var(--card)" :radius="22" :filter="CARD_FILTERS[i % CARD_FILTERS.length]" :sw="2.6">
            <div style="padding: 12px 12px 10px; display: flex; flex-direction: column; align-items: center; gap: 5px; position: relative">
              <!-- 친구 끊기 -->
              <button class="fr-remove hand" title="친구 끊기" @click="deleteTarget = f">✕</button>
              <!-- 아바타 -->
              <div style="position: relative">
                <div
                  :style="{
                    width: '62px',
                    height: '62px',
                    borderRadius: '50%',
                    background: f.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2.5px solid #3f372c',
                  }"
                >
                  <Doodles type="blob" :size="50" />
                </div>
                <div
                  :style="{
                    position: 'absolute',
                    bottom: '3px',
                    right: '3px',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: f.active ? '#5aa860' : '#ccc',
                    border: '2px solid var(--card)',
                  }"
                />
                <!-- 부적 보내기 알림 — 아바타 우상단 -->
                <div v-if="f.showReport" style="position: absolute; top: -10px; right: -70px; z-index: 4">
                  <ReportNotification @click="openTalisman(f)" />
                </div>
              </div>
              <!-- 이름 -->
              <div style="position: relative; width: 100%; display: flex; justify-content: center">
                <p class="hand" style="font-size: 19px; margin: 0; line-height: 1; white-space: nowrap">{{ f.name }}</p>
              </div>
              <p style="font-size: 11.5px; color: var(--ink-soft); margin: 0; text-align: center; font-weight: 500; line-height: 1.4; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ f.mood }}</p>
              <div
                :style="{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: '#fff',
                  borderRadius: '30px',
                  padding: '3px 10px',
                  border: '1.5px solid #3f372c',
                }"
              >
                <div :style="{ width: '6px', height: '6px', borderRadius: '50%', background: f.active ? '#5aa860' : '#ccc' }" />
                <span class="hand" :style="{ fontSize: '12px', color: 'var(--ink)' }">{{ f.active ? "활동 중" : "최근 기록" }}</span>
              </div>
            </div>
          </SketchBox>

        </div>

        <!-- 페이지네이션 -->
        <div style="display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 14px">
          <button class="fr-page-btn hand" :disabled="friendPage === 0" @click="friendPage--">‹</button>
          <div style="display: flex; gap: 6px; align-items: center">
            <button
              v-for="p in totalFriendPages"
              :key="p"
              class="fr-page-dot"
              :class="{ active: friendPage === p - 1 }"
              @click="friendPage = p - 1"
            />
          </div>
          <button class="fr-page-btn hand" :disabled="friendPage === totalFriendPages - 1" @click="friendPage++">›</button>
        </div>
        </div><!-- /friends-grid-wrap -->

        <!-- 친구가 아직 없을 때 -->
        <p v-if="!friendCards.length" style="text-align: center; font-size: 13.5px; color: var(--ink-soft); font-weight: 500; margin-top: 18px">
          아직 친구가 없어요. 친구 코드를 주고받아 서로를 불러봐요
        </p>
      </template>
    </div>

    <!-- 친구 초대(요청 보내기) 모달 -->
    <Teleport to="body">
      <div v-if="showInvite" class="modal-bg" @click="closeInvite">
        <div style="width: 100%; max-width: 420px; animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both" @click.stop>
          <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
            <div style="padding: 28px 26px 30px; position: relative">
              <button class="inv-close hand" @click="closeInvite">✕</button>
              <div style="text-align: center; margin-bottom: 6px">
                <Doodles type="heart" :size="44" color="#e8763c" />
              </div>

              <template v-if="!invited">
                <p class="hand" style="font-size: 24px; margin: 0 0 6px; text-align: center; color: #c75e28">친구를 추가해봐요</p>
                <p style="font-size: 13.5px; color: var(--ink-soft); margin: 0 0 16px; text-align: center; font-weight: 500; line-height: 1.5">
                  친구의 코드를 입력하면
                  <br />
                  친구 요청을 보낼 수 있어요
                </p>

                <!-- 내 친구 코드(공유용) -->
                <div class="mycode">
                  <div style="text-align: left">
                    <div class="hand" style="font-size: 13px; color: var(--ink-soft)">내 친구 코드</div>
                    <div class="hand" style="font-size: 20px; color: var(--ink); letter-spacing: 0.04em">{{ myCode || "발급 중…" }}</div>
                  </div>
                  <button class="mycode-copy hand" :disabled="!myCode" @click="copyCode">복사</button>
                </div>

                <input v-model="friendCode" class="hand inv-input" placeholder="친구 코드 입력 (예: MSJ-AB12CD)" @keyup.enter="submitInvite" />
                <p v-if="inviteError" class="lg-error" style="margin: 8px 2px 0">{{ inviteError }}</p>
                <div style="margin-top: 16px">
                  <SketchButton full fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" :disabled="inviting" @click="submitInvite">
                    {{ inviting ? "보내는 중…" : "친구 요청 보내기" }}
                  </SketchButton>
                </div>
              </template>

              <template v-else>
                <p class="hand" style="font-size: 24px; margin: 0 0 8px; text-align: center; color: #c75e28">요청을 보냈어요!</p>
                <p style="font-size: 14px; color: var(--ink-soft); margin: 0 0 20px; text-align: center; font-weight: 500; line-height: 1.6">
                  <b style="color: #e8763c">{{ friendCode }}</b>
                  님이
                  <br />
                  수락하면 친구가 돼요.
                </p>
                <SketchButton full fill="var(--card)" filter="wobA" @click="closeInvite">닫기</SketchButton>
              </template>
            </div>
          </SketchBox>
        </div>
      </div>
    </Teleport>

    <!-- 받은 친구 요청 모달 -->
    <Teleport to="body">
      <div v-if="showRequests" class="modal-bg" @click="showRequests = false">
        <div style="width: 100%; max-width: 440px; animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both" @click.stop>
          <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
            <div style="padding: 26px 24px 28px; position: relative">
              <button class="inv-close hand" @click="showRequests = false">✕</button>
              <p class="hand" style="font-size: 24px; margin: 0 0 16px; text-align: center; color: #c75e28">받은 친구 요청</p>

              <p v-if="!effectiveRequests.length" style="font-size: 14px; color: var(--ink-soft); text-align: center; font-weight: 500; padding: 18px 0">아직 받은 요청이 없어요</p>
              <div v-else style="display: flex; flex-direction: column; gap: 10px">
                <div v-for="req in effectiveRequests" :key="req.id" class="req-row">
                  <div style="flex: 1; min-width: 0">
                    <div class="hand" style="font-size: 18px; line-height: 1.2">{{ req.requesterNickname }}</div>
                    <div style="font-size: 12px; color: var(--ink-soft); font-weight: 600">{{ fmtDate(req.createdAt) }}</div>
                  </div>
                  <button class="req-btn req-accept hand" :disabled="busyReq === req.id" @click="accept(req)">수락</button>
                  <button class="req-btn req-reject hand" :disabled="busyReq === req.id" @click="reject(req)">거절</button>
                </div>
              </div>
            </div>
          </SketchBox>
        </div>
      </div>
    </Teleport>

    <!-- 부적 보내기 모달 — 찢어낸 노트 한 장 느낌 -->
    <Teleport to="body">
      <div v-if="talismanFor" class="modal-bg" @click="closeTalisman">
        <div class="tal-page" @click.stop>
          <span class="tal-tape" />
          <span class="tal-doodle tal-doodle--tl"><Doodles type="sparkle" :size="26" color="#f0b429" /></span>
          <span class="tal-doodle tal-doodle--br"><Doodles type="spiral" :size="30" color="#cbbfa6" /></span>

          <button class="inv-close hand" @click="closeTalisman">✕</button>

          <template v-if="!talismanSent">
            <div style="text-align: center; margin: 6px 0 4px">
              <span class="float" style="display: inline-block"><Doodles type="talisman" :size="58" /></span>
            </div>
            <p class="hand" style="font-size: 24px; margin: 0 0 8px; text-align: center; color: var(--ink)">이 부적을 친구에게 보낼까요?</p>
            <p style="font-size: 13.5px; color: var(--ink-soft); margin: 0 0 16px; text-align: center; font-weight: 500; line-height: 1.6">
              <b style="color: #e8763c">{{ talismanFor.name }}</b>
              님이 완성한 기록에서 태어난
              <br />
              응원의 한마디가 이 부적에 담겨 있어요.
              <br />
              함께 나눠볼까요?
            </p>
            <p v-if="talismanError" class="lg-error" style="margin: 0 2px 14px; text-align: center">{{ talismanError }}</p>
            <div style="display: flex; gap: 10px">
              <div style="flex: 1.3">
                <SketchButton full fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" :disabled="sending" @click="submitTalisman">
                  <Doodles type="talisman" :size="20" />
                  {{ sending ? "보내는 중…" : "보내기" }}
                </SketchButton>
              </div>
              <div style="flex: 1">
                <SketchButton full fill="var(--card)" filter="wobA" @click="closeTalisman">취소</SketchButton>
              </div>
            </div>
          </template>

          <template v-else>
            <div style="text-align: center; margin: 6px 0 4px">
              <span class="float" style="display: inline-block"><Doodles type="heart" :size="54" color="#e2553e" /></span>
            </div>
            <p class="hand" style="font-size: 24px; margin: 0 0 8px; text-align: center; color: var(--ink)">부적을 보냈어요!</p>
            <p style="font-size: 14px; color: var(--ink-soft); margin: 0 0 22px; text-align: center; font-weight: 500; line-height: 1.6">
              <b style="color: #e8763c">{{ talismanFor.name }}</b>
              님에게
              <br />
              따뜻한 응원이 도착할 거예요.
            </p>
            <SketchButton full fill="var(--card)" filter="wobA" @click="closeTalisman">닫기</SketchButton>
          </template>
        </div>
      </div>
    </Teleport>

    <!-- 부적북 모달 — 책이 펼쳐지며 모은 부적이 보임 -->
    <Teleport to="body">
      <div v-if="showBook" class="modal-bg" @click="showBook = false">
        <div class="bkm-wrap" @click.stop="openSendersId = null">
          <!-- book 이미지 -->
          <div class="bkm-book-stage">
            <div class="bkm-book-label-wrap">
              <div class="bkm-book-label">
                <span class="hand" style="font-size: 32px; display: block; line-height: 1.2">부적북</span>
                <span class="hand" style="font-size: 14px; color: var(--ink-soft); display: block; margin-top: 4px">모은 부적 {{ talismanCards.length }}개</span>
              </div>
            </div>
            <div class="bkm-book-wrap">
              <img :src="iconBook" class="bkm-book-open" alt="부적북" />
              <button class="bkm-close hand" @click="showBook = false">✕</button>

              <!-- 이전 페이지 -->
              <button v-if="currentSpread > 0" class="bkm-nav bkm-nav-prev hand" @click.stop="prevSpread">‹</button>
              <!-- 다음 페이지 -->
              <button v-if="currentSpread < totalSpreads - 1" class="bkm-nav bkm-nav-next hand" @click.stop="nextSpread">›</button>

              <!-- 왼쪽 페이지 -->
              <div class="bkm-page-overlay bkm-page-left">
                <div style="font-size: 15px; color: var(--ink-soft); font-weight: 800; text-align: center; margin-bottom: 4px; min-height: 20px">{{ leftCard?.dateLabel }}</div>
                <div v-if="leftCard" style="position: relative; text-align: center; margin-bottom: 6px">
                  <p class="hand" style="font-size: 18px; font-weight: 700; margin: 0" :style="{ color: leftCard.accent }">
                    <span v-if="leftCard.senderCount > 1" style="text-decoration: underline; text-underline-offset: 3px; cursor: pointer" @click.stop="toggleSenders(leftCard.id)">{{ leftCard.senderName }} 님<span style="font-size: 14px"> 외 {{ leftCard.senderCount - 1 }}명</span></span>
                    <span v-else>{{ leftCard.senderName }} 님</span>
                    <span> 에게 받은 부적</span>
                  </p>
                  <!-- 보낸 사람 드롭다운 -->
                  <div v-if="openSendersId === leftCard.id && leftCard.senders.length" class="bkm-senders-drop" @click.stop>
                    <div v-for="s in leftCard.senders" :key="s.nickname" class="bkm-sender-row">
                      <div class="bkm-sender-avatar" :style="{ background: s.themeColor }">
                        <Doodles type="blob" :size="22" />
                      </div>
                      <span class="hand" style="font-size: 14px; font-weight: 600; color: var(--ink)">{{ s.nickname }}</span>
                    </div>
                  </div>
                </div>
                <div v-else style="min-height: 28px; margin-bottom: 6px"></div>
                <div :class="['bkm-dashed-box', { 'bkm-dashed-box--empty': !leftCard?.image }]">
                  <img v-if="leftCard?.image" :src="leftCard.image" class="bkm-lucky-img" alt="부적" />
                </div>
                <div v-if="leftCard" class="bkm-card-info">
                  <div class="hand" style="font-size: 17px; color: var(--ink); margin-top: 2px">{{ leftCard.message }}</div>
                </div>
                <div class="bkm-page-num hand">{{ currentSpread * 2 + 1 }}</div>
              </div>

              <!-- 오른쪽 페이지 -->
              <div class="bkm-page-overlay bkm-page-right">
                <div style="font-size: 15px; color: var(--ink-soft); font-weight: 800; text-align: center; margin-bottom: 4px; min-height: 20px">{{ rightCard?.dateLabel }}</div>
                <div v-if="rightCard" style="position: relative; text-align: center; margin-bottom: 6px">
                  <p class="hand" style="font-size: 18px; font-weight: 700; margin: 0" :style="{ color: rightCard.accent }">
                    <span v-if="rightCard.senderCount > 1" style="text-decoration: underline; text-underline-offset: 3px; cursor: pointer" @click.stop="toggleSenders(rightCard.id)">{{ rightCard.senderName }} 님<span style="font-size: 14px"> 외 {{ rightCard.senderCount - 1 }}명</span></span>
                    <span v-else>{{ rightCard.senderName }} 님</span>
                    <span> 에게 받은 부적</span>
                  </p>
                  <!-- 보낸 사람 드롭다운 -->
                  <div v-if="openSendersId === rightCard.id && rightCard.senders.length" class="bkm-senders-drop" @click.stop>
                    <div v-for="s in rightCard.senders" :key="s.nickname" class="bkm-sender-row">
                      <div class="bkm-sender-avatar" :style="{ background: s.themeColor }">
                        <Doodles type="blob" :size="22" />
                      </div>
                      <span class="hand" style="font-size: 14px; font-weight: 600; color: var(--ink)">{{ s.nickname }}</span>
                    </div>
                  </div>
                </div>
                <div v-else style="min-height: 28px; margin-bottom: 6px"></div>
                <div :class="['bkm-dashed-box', { 'bkm-dashed-box--empty': !rightCard?.image }]">
                  <img v-if="rightCard?.image" :src="rightCard.image" class="bkm-lucky-img" alt="부적" />
                </div>
                <div v-if="rightCard" class="bkm-card-info">
                  <div class="hand" style="font-size: 17px; color: var(--ink); margin-top: 2px">{{ rightCard.message }}</div>
                </div>
                <div class="bkm-page-num hand">{{ currentSpread * 2 + 2 }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 친구 끊기 확인 모달 -->
    <Teleport to="body">
      <div v-if="deleteTarget" class="modal-bg" @click="deleteTarget = null">
        <div style="width: 100%; max-width: 360px; animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both" @click.stop>
          <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
            <div style="padding: 26px 24px 24px; text-align: center">
              <p class="hand" style="font-size: 23px; margin: 0 0 8px; color: var(--ink)">친구를 끊을까요?</p>
              <p style="font-size: 14px; color: var(--ink-soft); margin: 0 0 20px; font-weight: 500; line-height: 1.6">
                <b style="color: #e2553e">{{ deleteTarget.name }}</b>
                님과의 연결이 사라져요.
              </p>
              <div style="display: flex; gap: 10px">
                <div style="flex: 1">
                  <SketchButton full fill="#e2553e" color="#fff" stroke="#3f372c" filter="wobB" :disabled="deleting" @click="confirmDelete">{{ deleting ? "처리 중…" : "친구 끊기" }}</SketchButton>
                </div>
                <div style="flex: 1"><SketchButton full fill="var(--card)" filter="wobA" @click="deleteTarget = null">취소</SketchButton></div>
              </div>
            </div>
          </SketchBox>
        </div>
      </div>
    </Teleport>

    <!-- 프로필 수정 모달 -->
    <Teleport to="body">
      <div v-if="editing" class="modal-bg" @click="cancelEdit">
        <div style="width: 100%; max-width: 440px; animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both" @click.stop>
          <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
            <div style="padding: 28px 26px 24px">
              <p class="hand" style="font-size: 24px; margin: 0 0 20px">프로필 수정</p>
              <div class="prof-form">
                <label class="pf-field">
                  <span class="pf-label hand">상태 메시지</span>
                  <textarea v-model="form.statusMessage" class="pf-input" rows="2" maxlength="100" placeholder="지금 기분이나 한마디를 적어보세요" />
                  <span class="pf-count" :class="{ over: !statusOk }">{{ form.statusMessage.length }}/100</span>
                </label>
                <div style="display: flex; gap: 14px">
                  <label class="pf-field" style="flex: 1">
                    <span class="pf-label hand">테마 색</span>
                    <span class="pf-color">
                      <input type="color" v-model="form.themeColor" class="pf-swatch" />
                      <input v-model="form.themeColor" class="pf-input pf-hex" placeholder="#RRGGBB" />
                    </span>
                    <span v-if="!themeOk" class="pf-hint">#RGB 또는 #RRGGBB 형식</span>
                  </label>
                  <label class="pf-field" style="flex: 1">
                    <span class="pf-label hand">강조 색</span>
                    <span class="pf-color">
                      <input type="color" v-model="form.accentColor" class="pf-swatch" />
                      <input v-model="form.accentColor" class="pf-input pf-hex" placeholder="#RRGGBB" />
                    </span>
                    <span v-if="!accentOk" class="pf-hint">#RGB 또는 #RRGGBB 형식</span>
                  </label>
                </div>
                <div style="display: flex; gap: 10px; margin-top: 6px">
                  <div style="flex: 1"><SketchButton full fill="var(--card)" filter="wobA" @click="cancelEdit">취소</SketchButton></div>
                  <div style="flex: 1.4">
                    <SketchButton
                      full
                      filter="wobB"
                      :fill="formValid && !saving ? '#5aa860' : '#e8d8b8'"
                      :color="formValid && !saving ? '#fff' : '#a59a84'"
                      :disabled="!formValid || saving"
                      @click="saveProfile"
                    >
                      {{ saving ? "저장 중…" : "저장하기" }}
                    </SketchButton>
                  </div>
                </div>
              </div>
            </div>
          </SketchBox>
        </div>
      </div>
    </Teleport>

    <ToastMsg v-if="toast" :msg="toast" />
  </div>
</template>

<style scoped>
.invite-card {
  all: unset;
  cursor: pointer;
  width: 100%;
  box-sizing: border-box;
  padding: 20px 14px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  transition: transform 0.15s;
}
.invite-card:hover {
  transform: translateY(-2px);
}
.inv-close {
  position: absolute;
  top: 14px;
  right: 16px;
  background: none;
  border: none;
  font-size: 18px;
  color: var(--ink-soft);
  cursor: pointer;
  line-height: 1;
}
.inv-input {
  width: 100%;
  box-sizing: border-box;
  padding: 13px 16px;
  font-size: 18px;
  border: 2.4px solid #d4cfc8;
  border-radius: 14px;
  background: #f5f3f0;
  color: var(--ink);
  outline: none;
  text-align: center;
}
.inv-input:focus {
  border-color: #e8763c;
}
.inv-input::placeholder {
  color: #c9b8a8;
  font-size: 15px;
}
.lg-error {
  font-size: 13.5px;
  color: #e2553e;
  font-weight: 600;
  text-align: left;
}

/* 내 친구 코드 박스 */
.mycode {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fff7e6;
  border: 2px dashed #e8c98c;
  border-radius: 14px;
  padding: 10px 14px;
  margin-bottom: 14px;
}
.prof-edit {
  border: 2px solid #7a64bf;
  background: #fff;
  border-radius: 10px;
  padding: 5px 14px;
  font-size: 15px;
  color: #7a64bf;
  cursor: pointer;
  flex-shrink: 0;
}
.prof-edit:hover {
  background: #f1edff;
}
.prof-form {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 2px dashed var(--line);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pf-field {
  display: block;
  position: relative;
}
.pf-label {
  display: block;
  font-size: 15px;
  color: var(--ink-soft);
  margin: 0 0 5px 2px;
}
.pf-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  font-size: 15px;
  border: 2.2px solid var(--line);
  border-radius: 12px;
  background: var(--paper);
  color: var(--ink);
  outline: none;
  font-family: var(--body);
  font-weight: 500;
  resize: none;
}
.pf-input:focus {
  border-color: #e8763c;
  background: #fffdf7;
}
.pf-count {
  position: absolute;
  right: 6px;
  bottom: 8px;
  font-size: 11.5px;
  color: #b8a98c;
  font-weight: 600;
}
.pf-count.over {
  color: #e2553e;
}
.pf-color {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pf-swatch {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  padding: 0;
  border: 2.2px solid var(--line);
  border-radius: 10px;
  background: none;
  cursor: pointer;
}
.pf-hex {
  text-transform: lowercase;
}
.pf-hint {
  display: block;
  font-size: 12px;
  color: #e2553e;
  font-weight: 600;
  margin: 4px 0 0 2px;
}
.prof-copy {
  flex-shrink: 0;
  border: 2px solid #3f372c;
  background: #fff;
  border-radius: 10px;
  padding: 6px 14px;
  font-size: 15px;
  cursor: pointer;
  color: #3f372c;
}
.prof-copy:disabled {
  opacity: 0.5;
  cursor: default;
}
.prof-copy:hover:not(:disabled) {
  background: #fff3d6;
}
.mycode-copy {
  flex-shrink: 0;
  border: 2px solid #3f372c;
  background: #fff;
  border-radius: 10px;
  padding: 6px 14px;
  font-size: 15px;
  cursor: pointer;
  color: #3f372c;
}
.mycode-copy:disabled {
  opacity: 0.5;
  cursor: default;
}
.mycode-copy:hover:not(:disabled) {
  background: #fff3d6;
}

/* 친구 끊기 버튼 (카드 좌상단) */
.fr-remove {
  position: absolute;
  top: 10px;
  right: 14px;
  left: auto;
  z-index: 5;
  width: 22px;
  height: 22px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 14px;
  color: #c9b8a8;
  line-height: 1;
  border-radius: 50%;
  opacity: 1;
  transition: color 0.15s, background 0.15s;
}
.fr-remove:hover {
  color: #e2553e;
  background: #fadfd9;
}

/* 받은 요청 행 */
.req-row {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--paper-2);
  border: 2px solid var(--line);
  border-radius: 14px;
  padding: 10px 12px;
}
.req-btn {
  flex-shrink: 0;
  border: 2px solid #3f372c;
  border-radius: 10px;
  padding: 6px 12px;
  font-size: 15px;
  cursor: pointer;
}
.req-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.req-accept {
  background: #5aa860;
  color: #fff;
}
.req-reject {
  background: #fff;
  color: var(--ink-soft);
}

/* 부적북 버튼 */
.bk-btn {
  all: unset;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  transition: transform 0.15s;
}
.bk-btn:hover {
  transform: translateY(-2px);
}
.bk-btn:active {
  transform: translateY(0) scale(0.97);
}
.bk-btn-book {
  position: relative;
  line-height: 0;
}

/* 부적북 이미지 버튼 */
.bk-book-img-btn.bk-book-abs {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 2;
}
.bk-book-img-btn {
  all: unset;
  cursor: pointer;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s;
}
.bk-book-img-btn:hover {
  transform: translateY(-2px) scale(1.04);
}
.bk-book-img-btn:active {
  transform: scale(0.97);
}
.bk-book-img {
  display: block;
  width: 110px;
  height: 110px;
  object-fit: contain;
}
.bk-tooltip {
  position: absolute;
  bottom: calc(100% - 2px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: 13px;
  color: var(--ink);
  background: #fff3d6;
  padding: 3px 10px;
  border-radius: 12px;
  border: 2px solid #3f372c;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s, transform 0.2s cubic-bezier(0.2, 0.8, 0.3, 1.4);
  z-index: 20;
}
.bk-book-img-btn:hover .bk-tooltip {
  opacity: 1;
  transform: translateX(-50%) translateY(-2px);
}
.bk-btn-charm {
  position: absolute;
  top: -7px;
  right: -6px;
  line-height: 0;
  transform: rotate(10deg);
}
.bk-count {
  font-size: 13px;
  background: #e8763c;
  color: #fff;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.bk-unread {
  position: absolute;
  top: -9px;
  left: -9px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  box-sizing: border-box;
  font-size: 12px;
  background: #e2553e;
  color: #fff;
  border-radius: 10px;
  border: 1.5px solid var(--card);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* 부적북 모달 */
.bkm-wrap {
  position: relative;
  width: 98vw;
  max-width: 1100px;
}
.bkm-book-stage {
  animation: bkBookOpen 0.5s cubic-bezier(0.2, 0.8, 0.3, 1.2) both;
}
.bkm-book-open {
  width: 100%;
  height: auto;
  display: block;
  object-fit: contain;
}
.bkm-close {
  position: absolute;
  top: 6%;
  right: 2%;
  background: rgba(255, 250, 240, 0.88);
  border: 2px solid #3f372c;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 15px;
  color: var(--ink);
  cursor: pointer;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 2px 2px 0 rgba(63, 55, 44, 0.15);
}
.bkm-book-label-wrap {
  text-align: center;
  margin-bottom: -8px;
  width: 100%;
}
.bkm-book-label {
  display: inline-block;
  text-align: center;
  background: rgba(255, 250, 240, 0.92);
  border: 2.5px solid #3f372c;
  border-radius: 20px;
  padding: 10px 32px;
  box-shadow: 3px 3px 0 rgba(63, 55, 44, 0.15);
}
@keyframes bkBookOpen {
  0% {
    opacity: 0;
    transform: scale(0.7) rotateX(20deg);
  }
  60% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: scale(1) rotateX(0);
  }
}

/* 책 래퍼 — 이미지 위에 오버레이 */
.bkm-book-wrap {
  position: relative;
  display: block;
  width: 100%;
}

/* 닫기 */
.bkm-close {
  position: absolute;
  top: 6%;
  right: 2%;
  z-index: 10;
  background: rgba(255, 250, 240, 0.88);
  border: 2px solid #3f372c;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 15px;
  color: var(--ink);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 2px 2px 0 rgba(63, 55, 44, 0.15);
}

/* 페이지 이동 화살표 */
.bkm-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 48px;
  color: var(--ink);
  cursor: pointer;
  z-index: 10;
  line-height: 1;
  transition: opacity 0.15s;
}
.bkm-nav:disabled {
  opacity: 0.3;
  cursor: default;
}
.bkm-nav-prev {
  left: 16%;
}
.bkm-nav-next {
  right: 16%;
}

/* 페이지 오버레이 (책 위 절대 위치) */
.bkm-page-overlay {
  position: absolute;
  top: 9%;
  bottom: 10%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60px;
  box-sizing: border-box;
}
.bkm-page-left {
  left: 14%;
  right: 52%;
}
.bkm-page-right {
  left: 52%;
  right: 14%;
}

/* 점선 직사각형 — 부적만 채움 */
.bkm-dashed-box {
  width: 44%;
  aspect-ratio: 2/3;
  margin-top: 10px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
}
.bkm-dashed-box--empty {
  border: 2px dashed #b8a98c;
}
.bkm-lucky-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.bkm-dashed-box :deep(svg) {
  width: 88% !important;
  height: 88% !important;
}
.bkm-page-left .bkm-dashed-box {
  margin-left: 10px;
}
.bkm-page-right .bkm-dashed-box {
  margin-left: -10px;
}

/* 보낸 사람 버튼 */
.bkm-sender-btn {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  line-height: 1.4;
  display: inline-block;
}

/* 보낸 사람 드롭다운 */
.bkm-senders-drop {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  background: #fffdf5;
  border: 2px solid #d4c4a0;
  border-radius: 14px;
  padding: 8px 10px;
  z-index: 10;
  min-width: 120px;
  box-shadow: 0 4px 14px rgba(0,0,0,.12);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bkm-senders-drop::before {
  content: '';
  position: absolute;
  top: -9px;
  left: 20px;
  border-left: 9px solid transparent;
  border-right: 9px solid transparent;
  border-bottom: 9px solid #d4c4a0;
}
.bkm-senders-drop::after {
  content: '';
  position: absolute;
  top: -6px;
  left: 20px;
  border-left: 7px solid transparent;
  border-right: 7px solid transparent;
  border-bottom: 7px solid #fffdf5;
}
.bkm-sender-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bkm-sender-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid #3f372c;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* 부적 하단 정보 */
.bkm-card-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1px;
  margin-top: 28px;
  padding: 0 36px;
}
.bkm-page-left .bkm-card-info {
  margin-left: 10px;
}
.bkm-page-right .bkm-card-info {
  margin-left: -10px;
}

/* 페이지 번호 — 오버레이 하단 중앙 고정 */
.bkm-page-num {
  position: absolute;
  bottom: 14%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  color: #9a8a72;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

/* 부적 슬롯 */
.bkm-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px 16px;
  animation: bkFade 0.4s ease 0.35s both;
}
@keyframes bkFade {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.bkm-slot {
  position: relative;
  text-align: center;
  padding: 20px 10px 16px;
  background: rgba(255, 255, 255, 0.55);
  border: 2px dashed #c2ad8e;
  border-radius: 14px;
}
.bkm-tape {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%) rotate(-4deg);
  width: 42px;
  height: 14px;
  opacity: 0.8;
  border-radius: 2px;
  border: 1px solid rgba(63, 55, 44, 0.25);
}

@media (max-width: 600px) {
  .bkm-wrap {
    max-width: 96vw;
  }
}

/* 부적 모달 — 찢어낸 노트 한 장 */
.tal-page {
  position: relative;
  width: 100%;
  max-width: 400px;
  padding: 30px 28px 30px;
  box-sizing: border-box;
  background: repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(180, 160, 120, 0.16) 27px, rgba(180, 160, 120, 0.16) 28px), var(--card);
  border: 2.6px solid #3f372c;
  border-radius: 14px 20px 16px 22px;
  box-shadow: 0 14px 30px rgba(40, 34, 26, 0.28), 0 2px 0 rgba(40, 34, 26, 0.12);
  transform: rotate(-1.2deg);
  animation: talUnfold 0.4s cubic-bezier(0.2, 0.8, 0.3, 1.3) both;
  filter: url(#wobC);
}
@keyframes talUnfold {
  0% {
    opacity: 0;
    transform: rotate(-1.2deg) scale(0.8) perspective(600px) rotateX(34deg);
  }
  60% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: rotate(-1.2deg) scale(1) perspective(600px) rotateX(0);
  }
}
.tal-tape {
  position: absolute;
  top: -13px;
  left: 50%;
  transform: translateX(-50%) rotate(-2deg);
  width: 92px;
  height: 26px;
  background: rgba(240, 180, 41, 0.42);
  border: 1.5px dashed rgba(120, 90, 30, 0.35);
  border-radius: 3px;
}
.tal-doodle {
  position: absolute;
  line-height: 0;
  opacity: 0.85;
  pointer-events: none;
}
.tal-doodle--tl {
  top: 10px;
  left: 12px;
  transform: rotate(-12deg);
}
.tal-doodle--br {
  bottom: 12px;
  right: 14px;
  transform: rotate(8deg);
  opacity: 0.5;
}

/* 친구 그리드 페이지네이션 */
.fr-page-btn {
  background: none;
  border: 2px solid #d4cfc8;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 20px;
  color: var(--ink);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: border-color 0.15s, background 0.15s;
}
.fr-page-btn:hover:not(:disabled) {
  background: #fff;
  border-color: #b8a98c;
}
.fr-page-btn:disabled {
  opacity: 0.3;
  cursor: default;
}
.fr-page-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #d4cfc8;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: background 0.15s, transform 0.15s;
}
.fr-page-dot.active {
  background: #c75e28;
  transform: scale(1.3);
}
.fr-page-dot:hover:not(.active) {
  background: #b8a98c;
}

@media (max-width: 800px) {
  .friends-grid {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}
@media (max-width: 520px) {
  .friends-grid {
    grid-template-columns: 1fr !important;
  }
}
</style>
