<script setup>
// 커뮤니티 — 친구들의 활동 엿보기 (백엔드 /friends · /talismans · /me 연동)
import { ref, computed, onMounted, onUnmounted } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import Doodles from '../components/Doodles.vue'
import ScatterBg from '../components/ScatterBg.vue'
import ReportNotification from '../components/ReportNotification.vue'
import ToastMsg from '../components/ToastMsg.vue'
import {
  fetchFriendCode,
  sendFriendRequest,
  fetchFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  fetchFriends,
  fetchActiveFriendCount,
  deleteFriend,
  sendTalisman,
  fetchReceivedTalismans,
  fetchUnreadTalismans,
  markTalismanRead,
} from '../api/community'
import iconDucky from '../assets/MSJ-icon/ducky.png'
import iconApple from '../assets/MSJ-icon/apple.png'
import iconBunny from '../assets/MSJ-icon/bunny.png'
import iconPallet from '../assets/MSJ-icon/pallet.png'
import iconTree from '../assets/MSJ-icon/tree.png'
import iconStar from '../assets/MSJ-icon/stars.png'
import iconHeart from '../assets/MSJ-icon/heart.png'
import iconCrown from '../assets/MSJ-icon/crown.png'
import iconSparkle from '../assets/MSJ-icon/sparkle.png'
import iconMusic from '../assets/MSJ-icon/music.png'
import iconCat from '../assets/MSJ-icon/cat.png'
import iconFlower from '../assets/MSJ-icon/flower.png'
import iconCloud from '../assets/MSJ-icon/cloud.png'

const SCATTER = [
  { src: iconBunny,    size: 124, x: '5%',  y: '3%',  rot: -8,  op: 0.9  },
  { src: iconApple,    size: 84,  x: '42%', y: '2%',  rot: 5,   op: 0.8  },
  { src: iconCloud,    size: 164, x: '60%', y: '2%',  rot: 0,   op: 0.85 },
  { src: iconDucky,    size: 94,  x: '80%', y: '8%',  rot: 12,  op: 0.85 },
  { src: iconTree,     size: 78,  x: '10%', y: '18%', rot: -10, op: 0.8  },
  { src: iconStar,     size: 92,  x: '72%', y: '16%', rot: -6,  op: 0.8  },
  { src: iconPallet,   size: 70,  x: '30%', y: '22%', rot: 0,   op: 0.75 },
  { src: iconCat,      size: 90,  x: '86%', y: '38%', rot: 6,   op: 0.8  },
  { src: iconSparkle,  size: 84,  x: '4%',  y: '42%', rot: 5,   op: 0.75 },
  { src: iconHeart,    size: 80,  x: '55%', y: '44%', rot: -14, op: 0.8  },
  { src: iconMusic,    size: 106, x: '74%', y: '58%', rot: 8,   op: 0.8  },
  { src: iconFlower,   size: 134, x: '12%', y: '62%', rot: -4,  op: 0.8  },
  { src: iconCrown,    size: 90,  x: '88%', y: '68%', rot: -8,  op: 0.8  },
  { src: iconBunny,    size: 80,  x: '45%', y: '76%', rot: 10,  op: 0.75 },
  { src: iconDucky,    size: 72,  x: '6%',  y: '82%', rot: -8,  op: 0.75 },
  { src: iconApple,    size: 66,  x: '78%', y: '84%', rot: 12,  op: 0.75 },
  { src: iconTree,     size: 110, x: '28%', y: '90%', rot: 0,   op: 0.7  },
]

const props = defineProps({ guest: { type: Boolean, default: false } })

/* ──────────── 화면 상태 ──────────── */
const loading = ref(true)
const errorMsg = ref('')

const friends = ref([])          // GET /friends 원본
const activeCount = ref(null)    // GET /friends/active-count (응답 형태가 불확실 → 방어적으로 읽음)
const requests = ref([])         // GET /friends/requests
const myCode = ref('')           // GET /me/friend-code
const received = ref([])         // GET /talismans/received
const unreadCount = ref(0)       // GET /talismans/unread → count

/* ──────────── 토스트 ──────────── */
const toast = ref('')
let toastTimer = null
function showToast(m) {
  toast.value = m
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 1800)
}

/* ──────────── 표시용 가공 ──────────── */
const DECOS = ['heart', 'sparkle', 'sprout', 'spiral', 'sun', 'sparkle']
const CARD_FILTERS = ['wobA', 'wobC', 'wobB', 'wobD', 'wobA', 'wobC']
const ACCENT_BY_COLOR = {
  '#ffd6e4': '#e2553e', '#d6eaff': '#4a90d9', '#fff3d6': '#e8763c',
  '#d6f5d8': '#5aa860', '#ece6ff': '#7a64bf', '#fde8f5': '#d96cb0',
}
function accentFor(color) { return ACCENT_BY_COLOR[(color || '').toLowerCase()] || '#c75e28' }
function fmtDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : `${d.getMonth() + 1}월 ${d.getDate()}일`
}

const friendCards = computed(() => friends.value.map((f, i) => ({
  id: f.id,                                   // = 사용자 id (삭제·부적발송 대상)
  name: f.nickname,
  mood: f.statusMessage || '오늘도 막써장에서',
  color: f.themeColor || '#efe9df',
  accent: f.accentColor || '#b8a98c',
  active: !!f.isActive,
  deco: DECOS[i % DECOS.length],
  // pendingReport: 친구가 막 완성한 기록(부적 보낼 수 있음). { recordId } 객체이거나 없으면 null.
  showReport: f.pendingReport?.recordId != null,
  recordId: f.pendingReport?.recordId ?? null,
})))
const activeFriends = computed(() => friendCards.value.filter(f => f.active))
const activeCountDisplay = computed(() => activeCount.value ?? activeFriends.value.length)

const talismanCards = computed(() => received.value.map(t => ({
  id: t.id,
  from: t.fromNickname,
  note: t.message,
  color: t.themeColor || '#fff3d6',
  accent: accentFor(t.themeColor),
  date: fmtDate(t.createdAt),
  isRead: t.isRead,
})))

/* ──────────── 로딩 ──────────── */
function readCount(data) {
  if (typeof data === 'number') return data
  return data?.count ?? data?.activeCount ?? data?.active ?? null
}
async function loadFriends() {
  const { data } = await fetchFriends()
  friends.value = Array.isArray(data) ? data : []
}
async function loadActiveCount() {
  try { activeCount.value = readCount((await fetchActiveFriendCount()).data) }
  catch { activeCount.value = null }
}
async function loadRequests() {
  try { const { data } = await fetchFriendRequests(); requests.value = Array.isArray(data) ? data : [] }
  catch { requests.value = [] }
}
async function loadCode() {
  // 응답: { friendCode: "MSJ-AB12CD" } — 가입 시 자동 발급되어 항상 존재.
  try { myCode.value = (await fetchFriendCode()).data?.friendCode ?? '' }
  catch { myCode.value = '' }
}
async function loadUnread() {
  try {
    const { data } = await fetchUnreadTalismans()
    unreadCount.value = data?.count ?? (Array.isArray(data?.items) ? data.items.length : 0)
  } catch { unreadCount.value = 0 }
}
async function loadReceived() {
  try { const { data } = await fetchReceivedTalismans(); received.value = Array.isArray(data) ? data : [] }
  catch { received.value = [] }
}

async function loadAll() {
  if (props.guest) { loading.value = false; return }
  loading.value = true
  errorMsg.value = ''
  try {
    // 친구 목록은 핵심이라 실패하면 에러 화면, 나머지는 개별 try/catch로 조용히 처리.
    await Promise.all([loadFriends(), loadActiveCount(), loadRequests(), loadCode(), loadUnread()])
  } catch {
    errorMsg.value = '친구 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'
  } finally {
    loading.value = false
  }
}

let refreshTimer = null
onMounted(() => {
  loadAll()
  // 보고 있는 동안 친구의 활동 상태(isActive)를 최신으로 유지.
  if (!props.guest) {
    refreshTimer = setInterval(() => { loadFriends().catch(() => {}); loadActiveCount() }, 30000)
  }
})
onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
  clearTimeout(toastTimer)
})

/* ──────────── 친구 추가(요청 보내기) 모달 ──────────── */
const showInvite = ref(false)
const friendCode = ref('')
const invited = ref(false)
const inviting = ref(false)
const inviteError = ref('')
async function submitInvite() {
  const code = friendCode.value.trim()
  if (!code || inviting.value) return
  inviting.value = true
  inviteError.value = ''
  try {
    await sendFriendRequest(code)
    invited.value = true
  } catch (e) {
    const s = e.response?.status
    inviteError.value = s === 404 ? '그런 친구 코드를 찾지 못했어요.'
      : s === 409 ? '이미 친구이거나 요청을 보낸 상태예요.'
      : s === 400 ? '코드 형식을 확인해 주세요.'
      : '요청을 보내지 못했어요. 잠시 후 다시 시도해 주세요.'
  } finally {
    inviting.value = false
  }
}
function closeInvite() {
  showInvite.value = false
  friendCode.value = ''
  invited.value = false
  inviteError.value = ''
}
async function copyCode() {
  if (!myCode.value) return
  try {
    await navigator.clipboard.writeText(myCode.value)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = myCode.value
    document.body.appendChild(ta)
    ta.select()
    try { document.execCommand('copy') } catch { /* 폴백도 실패 */ }
    document.body.removeChild(ta)
  }
  showToast('친구 코드를 복사했어요')
}

/* ──────────── 받은 친구 요청 모달 ──────────── */
const showRequests = ref(false)
const busyReq = ref(null)   // 처리 중인 요청 id
async function accept(req) {
  if (busyReq.value) return
  busyReq.value = req.id
  try {
    await acceptFriendRequest(req.id)
    requests.value = requests.value.filter(r => r.id !== req.id)
    showToast(`${req.requesterNickname}님과 친구가 됐어요`)
    await Promise.all([loadFriends(), loadActiveCount()])
  } catch {
    showToast('요청 처리에 실패했어요')
  } finally {
    busyReq.value = null
  }
}
async function reject(req) {
  if (busyReq.value) return
  busyReq.value = req.id
  try {
    await rejectFriendRequest(req.id)
    requests.value = requests.value.filter(r => r.id !== req.id)
  } catch {
    showToast('요청 처리에 실패했어요')
  } finally {
    busyReq.value = null
  }
}

/* ──────────── 부적 보내기 모달 ──────────── */
const talismanFor = ref(null)
const talismanSent = ref(false)
const sending = ref(false)
const talismanError = ref('')
function openTalisman(f) {
  talismanFor.value = f
  talismanSent.value = false
  talismanError.value = ''
}
async function submitTalisman() {
  const f = talismanFor.value
  if (!f || sending.value) return
  if (f.recordId == null) { talismanError.value = '아직 보낼 수 있는 기록이 없어요.'; return }
  sending.value = true
  talismanError.value = ''
  try {
    await sendTalisman({ receiverId: f.id, recordId: f.recordId })
    talismanSent.value = true
    await loadFriends()   // pendingReport 상태 갱신
  } catch (e) {
    talismanError.value = e.response?.status === 409
      ? '이미 이 기록에 부적을 보냈어요.'
      : '부적을 보내지 못했어요. 잠시 후 다시 시도해 주세요.'
  } finally {
    sending.value = false
  }
}
function closeTalisman() {
  talismanFor.value = null
  talismanSent.value = false
  talismanError.value = ''
}

/* ──────────── 부적북(받은 부적) 모달 ──────────── */
const showBook = ref(false)
async function openBook() {
  showBook.value = true
  await loadReceived()
  // 부적북을 펼치면 안 읽은 부적을 읽음 처리하고 배지를 비운다.
  const unread = received.value.filter(t => !t.isRead)
  if (unread.length) {
    await Promise.all(unread.map(t => markTalismanRead(t.id).catch(() => {})))
    received.value = received.value.map(t => ({ ...t, isRead: true }))
    unreadCount.value = 0
  }
}

/* ──────────── 친구 삭제 확인 모달 ──────────── */
const deleteTarget = ref(null)
const deleting = ref(false)
async function confirmDelete() {
  const f = deleteTarget.value
  if (!f || deleting.value) return
  deleting.value = true
  try {
    await deleteFriend(f.id)
    showToast(`${f.name}님과 친구를 끊었어요`)
    deleteTarget.value = null
    await Promise.all([loadFriends(), loadActiveCount()])
  } catch {
    showToast('삭제에 실패했어요')
  } finally {
    deleting.value = false
  }
}

const bookHalf = computed(() => Math.ceil(talismanCards.value.length / 2))
</script>

<template>
  <div class="screen-anim" style="position: relative; min-height: calc(100vh - 130px)">
    <ScatterBg :items="SCATTER" full-width />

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
        <!-- 친구 요청 + 부적북 버튼 -->
        <div v-if="!guest" style="margin-left: auto; align-self: center; display: flex; gap: 10px">
          <SketchBox fill="#fff" :radius="16" filter="wobC" :sw="2.4">
            <button class="bk-btn" @click="showRequests = true">
              <Doodles type="heart" :size="20" color="#e2553e" />
              <span class="hand" style="font-size: 18px">친구 요청</span>
              <span v-if="requests.length" class="hand bk-count">{{ requests.length }}</span>
            </button>
          </SketchBox>
          <SketchBox fill="#fff3d6" :radius="16" filter="wobD" :sw="2.4">
            <button class="bk-btn" @click="openBook">
              <span class="bk-btn-book" aria-hidden="true">
                <svg width="30" height="26" viewBox="0 0 100 86">
                  <path d="M50 16 Q30 6 10 12 L10 70 Q30 64 50 74 Q70 64 90 70 L90 12 Q70 6 50 16 Z"
                    fill="#fffaf0" stroke="#3f372c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M50 16 L50 74" stroke="#3f372c" stroke-width="3.4" stroke-linecap="round" />
                  <path d="M20 26 Q32 22 42 27 M20 40 Q32 36 42 41 M58 27 Q68 22 80 26 M58 41 Q68 36 80 40"
                    fill="none" stroke="#c2ad8e" stroke-width="3" stroke-linecap="round" />
                </svg>
                <span class="bk-btn-charm"><Doodles type="talisman" :size="16" /></span>
                <span v-if="unreadCount" class="bk-unread">{{ unreadCount }}</span>
              </span>
              <span class="hand" style="font-size: 18px">부적북</span>
            </button>
          </SketchBox>
        </div>
      </div>
      <p style="font-size: 14.5px; color: var(--ink-soft); font-weight: 500; margin: 10px 0 22px; line-height: 1.6">
        친구들이 지금 어떤 생각을 쓰고 있는지 살짝 엿봐요 👀
      </p>

      <!-- 게스트 안내 -->
      <SketchBox v-if="guest" fill="var(--card)" :radius="20" filter="wobC" :sw="2.6">
        <div style="padding: 40px 24px; text-align: center">
          <Doodles type="heart" :size="52" color="#e8763c" />
          <p class="hand" style="font-size: 24px; margin: 14px 0 6px; color: #c75e28">로그인하고 친구와 함께해요</p>
          <p style="font-size: 14px; color: var(--ink-soft); font-weight: 500; line-height: 1.6">
            친구를 추가하고 서로 부적을 주고받는 건<br />로그인한 뒤에 쓸 수 있어요.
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
        <!-- 지금 활동 중 배너 -->
        <SketchBox fill="#fef3e2" :radius="20" filter="wobB" :sw="2.6">
          <div style="padding: 14px 20px; display: flex; align-items: center; gap: 14px">
            <div class="float" style="flex-shrink: 0"><Doodles type="sun" :size="36" color="#e8763c" /></div>
            <div>
              <p class="hand" style="font-size: 20px; margin: 0 0 2px">지금 활동 중!</p>
              <p style="font-size: 13px; color: var(--ink-soft); margin: 0; font-weight: 600">
                <b style="color: #e8763c">{{ activeCountDisplay }}명</b>의 친구가 막써장에서 생각을 정리하고 있어요
              </p>
            </div>
            <div v-if="activeFriends.length" style="margin-left: auto; display: flex">
              <div
                v-for="(f, i) in activeFriends.slice(0, 3)" :key="f.id"
                :style="{
                  width: '28px', height: '28px', borderRadius: '50%', background: f.color,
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
            v-for="(f, i) in friendCards" :key="f.id"
            fill="var(--card)" :radius="22" :filter="CARD_FILTERS[i % CARD_FILTERS.length]" :sw="2.6"
          >
            <div style="padding: 20px 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 10px; position: relative">
              <!-- 친구 끊기 -->
              <button class="fr-remove hand" title="친구 끊기" @click="deleteTarget = f">✕</button>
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
              <!-- 이름 + 부적 보내기 알림 -->
              <div style="position: relative; width: 100%; display: flex; justify-content: center">
                <p class="hand" style="font-size: 22px; margin: 0; line-height: 1; white-space: nowrap">{{ f.name }}</p>
                <div v-if="f.showReport" style="position: absolute; left: calc(50% + 22px); bottom: -4px; z-index: 4">
                  <ReportNotification @click="openTalisman(f)" />
                </div>
              </div>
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

          <!-- 친구 추가 카드 -->
          <SketchBox fill="#f5f2ed" :radius="22" filter="wobB" :sw="2.6">
            <button class="invite-card" @click="showInvite = true">
              <div :style="{
                width: '72px', height: '72px', borderRadius: '50%', background: '#ede9e2',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2.5px dashed #b8a98c',
              }">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5 V19 M5 12 H19" stroke="#b8a98c" stroke-width="3" stroke-linecap="round" />
                </svg>
              </div>
              <p class="hand" style="font-size: 22px; margin: 0; line-height: 1; color: var(--ink)">친구 추가</p>
              <p style="font-size: 12.5px; color: var(--ink-soft); margin: 0; text-align: center; font-weight: 500; line-height: 1.45">코드로 친구를 불러요</p>
            </button>
          </SketchBox>
        </div>

        <!-- 친구가 아직 없을 때 -->
        <p v-if="!friendCards.length" style="text-align: center; font-size: 13.5px; color: var(--ink-soft); font-weight: 500; margin-top: 18px">
          아직 친구가 없어요. 친구 코드를 주고받아 서로를 불러봐요 🌱
        </p>
      </template>
    </div>

    <!-- 친구 초대(요청 보내기) 모달 -->
    <Teleport to="body">
      <div v-if="showInvite" class="modal-bg" @click="closeInvite">
        <div style="width: 100%; max-width: 420px; animation: popIn .3s cubic-bezier(.2,.8,.3,1.2) both" @click.stop>
          <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
            <div style="padding: 28px 26px 30px; position: relative">
              <button class="inv-close hand" @click="closeInvite">✕</button>
              <div style="text-align: center; margin-bottom: 6px">
                <Doodles type="heart" :size="44" color="#e8763c" />
              </div>

              <template v-if="!invited">
                <p class="hand" style="font-size: 24px; margin: 0 0 6px; text-align: center; color: #c75e28">친구를 추가해봐요</p>
                <p style="font-size: 13.5px; color: var(--ink-soft); margin: 0 0 16px; text-align: center; font-weight: 500; line-height: 1.5">
                  친구의 코드를 입력하면<br />친구 요청을 보낼 수 있어요 ✉️
                </p>

                <!-- 내 친구 코드(공유용) -->
                <div class="mycode">
                  <div style="text-align: left">
                    <div class="hand" style="font-size: 13px; color: var(--ink-soft)">내 친구 코드</div>
                    <div class="hand" style="font-size: 20px; color: var(--ink); letter-spacing: 0.04em">{{ myCode || '발급 중…' }}</div>
                  </div>
                  <button class="mycode-copy hand" :disabled="!myCode" @click="copyCode">복사</button>
                </div>

                <input
                  v-model="friendCode"
                  class="hand inv-input"
                  placeholder="친구 코드 입력 (예: MSJ-AB12CD)"
                  @keyup.enter="submitInvite"
                />
                <p v-if="inviteError" class="lg-error" style="margin: 8px 2px 0">{{ inviteError }}</p>
                <div style="margin-top: 16px">
                  <SketchButton full fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" :disabled="inviting" @click="submitInvite">
                    {{ inviting ? '보내는 중…' : '친구 요청 보내기' }}
                  </SketchButton>
                </div>
              </template>

              <template v-else>
                <p class="hand" style="font-size: 24px; margin: 0 0 8px; text-align: center; color: #c75e28">요청을 보냈어요! 🎉</p>
                <p style="font-size: 14px; color: var(--ink-soft); margin: 0 0 20px; text-align: center; font-weight: 500; line-height: 1.6">
                  <b style="color: #e8763c">{{ friendCode }}</b> 님이<br />수락하면 친구가 돼요.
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
        <div style="width: 100%; max-width: 440px; animation: popIn .3s cubic-bezier(.2,.8,.3,1.2) both" @click.stop>
          <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
            <div style="padding: 26px 24px 28px; position: relative">
              <button class="inv-close hand" @click="showRequests = false">✕</button>
              <p class="hand" style="font-size: 24px; margin: 0 0 16px; text-align: center; color: #c75e28">받은 친구 요청</p>

              <p v-if="!requests.length" style="font-size: 14px; color: var(--ink-soft); text-align: center; font-weight: 500; padding: 18px 0">
                아직 받은 요청이 없어요 🌿
              </p>
              <div v-else style="display: flex; flex-direction: column; gap: 10px">
                <div v-for="req in requests" :key="req.id" class="req-row">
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
            <p class="hand" style="font-size: 24px; margin: 0 0 8px; text-align: center; color: var(--ink)">
              이 부적을 친구에게 보낼까요?
            </p>
            <p style="font-size: 13.5px; color: var(--ink-soft); margin: 0 0 16px; text-align: center; font-weight: 500; line-height: 1.6">
              <b style="color: #e8763c">{{ talismanFor.name }}</b> 님이 완성한 기록에서 태어난<br />
              응원의 한마디가 이 부적에 담겨 있어요.<br />함께 나눠볼까요?
            </p>
            <p v-if="talismanError" class="lg-error" style="margin: 0 2px 14px; text-align: center">{{ talismanError }}</p>
            <div style="display: flex; gap: 10px">
              <div style="flex: 1.3">
                <SketchButton full fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" :disabled="sending" @click="submitTalisman">
                  <Doodles type="talisman" :size="20" /> {{ sending ? '보내는 중…' : '보내기' }}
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
            <p class="hand" style="font-size: 24px; margin: 0 0 8px; text-align: center; color: var(--ink)">부적을 보냈어요! 🧧</p>
            <p style="font-size: 14px; color: var(--ink-soft); margin: 0 0 22px; text-align: center; font-weight: 500; line-height: 1.6">
              <b style="color: #e8763c">{{ talismanFor.name }}</b> 님에게<br />따뜻한 응원이 도착할 거예요.
            </p>
            <SketchButton full fill="var(--card)" filter="wobA" @click="closeTalisman">닫기</SketchButton>
          </template>
        </div>
      </div>
    </Teleport>

    <!-- 부적북 모달 — 책이 펼쳐지며 모은 부적이 보임 -->
    <Teleport to="body">
      <div v-if="showBook" class="modal-bg" @click="showBook = false">
        <div class="bkm-wrap" @click.stop>
          <button class="inv-close hand" style="z-index: 5" @click="showBook = false">✕</button>
          <div class="bkm">
            <!-- 왼쪽 페이지 -->
            <div class="bkm-page bkm-left">
              <div class="bkm-head">
                <Doodles type="talisman" :size="30" />
                <span class="hand" style="font-size: 26px">부적북</span>
                <span class="hand" style="font-size: 14px; background: #fff3d6; border: 2px solid #3f372c; border-radius: 20px; padding: 2px 12px">
                  모은 부적 {{ talismanCards.length }}개
                </span>
              </div>
              <p v-if="!talismanCards.length" style="font-size: 14px; color: var(--ink-soft); font-weight: 500; margin-top: 20px">
                아직 받은 부적이 없어요.<br />친구의 기록에 응원을 먼저 건네볼까요?
              </p>
              <div v-else class="bkm-grid">
                <div v-for="(t, i) in talismanCards.slice(0, bookHalf)" :key="t.id"
                  class="bkm-slot" :style="{ transform: `rotate(${i % 2 ? 1.6 : -1.8}deg)` }">
                  <span class="bkm-tape" :style="{ background: t.color }" />
                  <Doodles type="talisman" :size="42" />
                  <div class="hand" style="font-size: 17px; line-height: 1.1; margin-top: 6px" :style="{ color: t.accent }">{{ t.from }}</div>
                  <div style="font-size: 11.5px; color: var(--ink-soft); font-weight: 600">{{ t.date }}</div>
                  <div class="hand" style="font-size: 15px; color: var(--ink); margin-top: 3px">{{ t.note }}</div>
                </div>
              </div>
              <div style="position: absolute; bottom: 12px; left: 16px; opacity: .35"><Doodles type="sparkle" :size="22" color="#f0b429" /></div>
            </div>
            <!-- 오른쪽 페이지 -->
            <div class="bkm-page bkm-right">
              <div class="bkm-grid" style="margin-top: 54px">
                <div v-for="(t, i) in talismanCards.slice(bookHalf)" :key="t.id"
                  class="bkm-slot" :style="{ transform: `rotate(${i % 2 ? -1.6 : 1.8}deg)` }">
                  <span class="bkm-tape" :style="{ background: t.color }" />
                  <Doodles type="talisman" :size="42" />
                  <div class="hand" style="font-size: 17px; line-height: 1.1; margin-top: 6px" :style="{ color: t.accent }">{{ t.from }}</div>
                  <div style="font-size: 11.5px; color: var(--ink-soft); font-weight: 600">{{ t.date }}</div>
                  <div class="hand" style="font-size: 15px; color: var(--ink); margin-top: 3px">{{ t.note }}</div>
                </div>
              </div>
              <div style="position: absolute; bottom: 12px; right: 16px; opacity: .35"><Doodles type="heart" :size="22" color="#e2553e" /></div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 친구 끊기 확인 모달 -->
    <Teleport to="body">
      <div v-if="deleteTarget" class="modal-bg" @click="deleteTarget = null">
        <div style="width: 100%; max-width: 360px; animation: popIn .3s cubic-bezier(.2,.8,.3,1.2) both" @click.stop>
          <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
            <div style="padding: 26px 24px 24px; text-align: center">
              <p class="hand" style="font-size: 23px; margin: 0 0 8px; color: var(--ink)">친구를 끊을까요?</p>
              <p style="font-size: 14px; color: var(--ink-soft); margin: 0 0 20px; font-weight: 500; line-height: 1.6">
                <b style="color: #e2553e">{{ deleteTarget.name }}</b> 님과의 연결이 사라져요.
              </p>
              <div style="display: flex; gap: 10px">
                <div style="flex: 1"><SketchButton full fill="var(--card)" filter="wobA" @click="deleteTarget = null">취소</SketchButton></div>
                <div style="flex: 1"><SketchButton full fill="#e2553e" color="#fff" stroke="#3f372c" filter="wobB" :disabled="deleting" @click="confirmDelete">{{ deleting ? '처리 중…' : '친구 끊기' }}</SketchButton></div>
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
  all: unset; cursor: pointer; width: 100%; box-sizing: border-box;
  padding: 20px 14px 16px; display: flex; flex-direction: column;
  align-items: center; gap: 10px; transition: transform .15s;
}
.invite-card:hover { transform: translateY(-2px); }
.inv-close {
  position: absolute; top: 14px; right: 16px; background: none; border: none;
  font-size: 18px; color: var(--ink-soft); cursor: pointer; line-height: 1;
}
.inv-input {
  width: 100%; box-sizing: border-box; padding: 13px 16px; font-size: 18px;
  border: 2.4px solid #d4cfc8; border-radius: 14px; background: #f5f3f0;
  color: var(--ink); outline: none; text-align: center;
}
.inv-input:focus { border-color: #e8763c; }
.inv-input::placeholder { color: #c9b8a8; font-size: 15px; }
.lg-error { font-size: 13.5px; color: #e2553e; font-weight: 600; text-align: left; }

/* 내 친구 코드 박스 */
.mycode {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: #fff7e6; border: 2px dashed #e8c98c; border-radius: 14px;
  padding: 10px 14px; margin-bottom: 14px;
}
.mycode-copy {
  flex-shrink: 0; border: 2px solid #3f372c; background: #fff; border-radius: 10px;
  padding: 6px 14px; font-size: 15px; cursor: pointer; color: #3f372c;
}
.mycode-copy:disabled { opacity: .5; cursor: default; }
.mycode-copy:hover:not(:disabled) { background: #fff3d6; }

/* 친구 끊기 버튼 (카드 좌상단) */
.fr-remove {
  position: absolute; top: 6px; left: 8px; z-index: 5;
  width: 22px; height: 22px; border: none; background: none; cursor: pointer;
  font-size: 14px; color: #c9b8a8; line-height: 1; border-radius: 50%;
  opacity: 0; transition: opacity .15s, color .15s, background .15s;
}
.fr-remove:hover { color: #e2553e; background: #fadfd9; }
.friends-grid > :hover .fr-remove { opacity: 1; }

/* 받은 요청 행 */
.req-row {
  display: flex; align-items: center; gap: 8px;
  background: var(--paper-2); border: 2px solid var(--line); border-radius: 14px;
  padding: 10px 12px;
}
.req-btn {
  flex-shrink: 0; border: 2px solid #3f372c; border-radius: 10px;
  padding: 6px 12px; font-size: 15px; cursor: pointer;
}
.req-btn:disabled { opacity: .5; cursor: default; }
.req-accept { background: #5aa860; color: #fff; }
.req-reject { background: #fff; color: var(--ink-soft); }

/* 부적북 버튼 */
.bk-btn {
  all: unset; cursor: pointer; display: flex; align-items: center; gap: 8px;
  padding: 9px 16px; transition: transform .15s;
}
.bk-btn:hover { transform: translateY(-2px); }
.bk-btn:active { transform: translateY(0) scale(.97); }
.bk-btn-book { position: relative; line-height: 0 }
.bk-btn-charm {
  position: absolute; top: -7px; right: -6px; line-height: 0;
  transform: rotate(10deg);
}
.bk-count {
  font-size: 13px; background: #e8763c; color: #fff; border-radius: 50%;
  width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center;
}
.bk-unread {
  position: absolute; top: -9px; left: -9px; min-width: 18px; height: 18px; padding: 0 4px;
  box-sizing: border-box; font-size: 12px; background: #e2553e; color: #fff; border-radius: 10px;
  border: 1.5px solid var(--card); display: inline-flex; align-items: center; justify-content: center;
}

/* 부적북 모달 — 펼쳐지는 책 */
.bkm-wrap { position: relative; width: 100%; max-width: 940px; perspective: 1600px }
.bkm {
  display: grid; grid-template-columns: 1fr 1fr; min-height: 540px;
  filter: drop-shadow(0 16px 30px rgba(40,34,26,.3));
}
.bkm-head {
  display: flex; align-items: center; gap: 10px; margin-bottom: 18px;
}
.bkm-page {
  position: relative; padding: 28px 26px 32px; box-sizing: border-box;
  background:
    repeating-linear-gradient(to bottom, transparent, transparent 25px, rgba(180,160,120,0.14) 25px, rgba(180,160,120,0.14) 26px),
    #fffaf0;
  border: 2.8px solid #3f372c;
}
.bkm-left {
  border-radius: 16px 4px 4px 16px; border-right-width: 1.4px;
  transform-origin: right center;
  animation: bkOpenL .55s cubic-bezier(.2,.75,.3,1.1) both;
  background:
    repeating-linear-gradient(to bottom, transparent, transparent 25px, rgba(180,160,120,0.14) 25px, rgba(180,160,120,0.14) 26px),
    #fdf6e9;
}
.bkm-right {
  border-radius: 4px 16px 16px 4px; border-left-width: 1.4px;
  transform-origin: left center;
  animation: bkOpenR .55s cubic-bezier(.2,.75,.3,1.1) both;
}
@keyframes bkOpenL {
  0% { transform: rotateY(70deg); opacity: 0 }
  100% { transform: rotateY(0); opacity: 1 }
}
@keyframes bkOpenR {
  0% { transform: rotateY(-70deg); opacity: 0 }
  100% { transform: rotateY(0); opacity: 1 }
}

/* 부적 슬롯 */
.bkm-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px 16px;
  animation: bkFade .4s ease .35s both;
}
@keyframes bkFade { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
.bkm-slot {
  position: relative; text-align: center; padding: 20px 10px 16px;
  background: rgba(255,255,255,.55); border: 2px dashed #c2ad8e; border-radius: 14px;
}
.bkm-tape {
  position: absolute; top: -8px; left: 50%; transform: translateX(-50%) rotate(-4deg);
  width: 42px; height: 14px; opacity: .8; border-radius: 2px;
  border: 1px solid rgba(63,55,44,.25);
}

@media (max-width: 600px) {
  .bkm { grid-template-columns: 1fr; }
  .bkm-left { display: none; }
  .bkm-right { border-radius: 16px; }
}

/* 부적 모달 — 찢어낸 노트 한 장 */
.tal-page {
  position: relative; width: 100%; max-width: 400px;
  padding: 30px 28px 30px; box-sizing: border-box;
  background:
    repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(180,160,120,0.16) 27px, rgba(180,160,120,0.16) 28px),
    var(--card);
  border: 2.6px solid #3f372c;
  border-radius: 14px 20px 16px 22px;
  box-shadow: 0 14px 30px rgba(40,34,26,.28), 0 2px 0 rgba(40,34,26,.12);
  transform: rotate(-1.2deg);
  animation: talUnfold .4s cubic-bezier(.2,.8,.3,1.3) both;
  filter: url(#wobC);
}
@keyframes talUnfold {
  0%   { opacity: 0; transform: rotate(-1.2deg) scale(.8) perspective(600px) rotateX(34deg); }
  60%  { opacity: 1; }
  100% { opacity: 1; transform: rotate(-1.2deg) scale(1) perspective(600px) rotateX(0); }
}
.tal-tape {
  position: absolute; top: -13px; left: 50%; transform: translateX(-50%) rotate(-2deg);
  width: 92px; height: 26px; background: rgba(240,180,41,0.42);
  border: 1.5px dashed rgba(120,90,30,0.35); border-radius: 3px;
}
.tal-doodle { position: absolute; line-height: 0; opacity: .85; pointer-events: none; }
.tal-doodle--tl { top: 10px; left: 12px; transform: rotate(-12deg); }
.tal-doodle--br { bottom: 12px; right: 14px; transform: rotate(8deg); opacity: .5; }

@media (max-width: 800px) {
  .friends-grid { grid-template-columns: repeat(2, 1fr) !important; }
}
@media (max-width: 520px) {
  .friends-grid { grid-template-columns: 1fr !important; }
}
</style>
