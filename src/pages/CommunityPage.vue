<script setup>
// 커뮤니티 — 친구들의 활동 엿보기
import { ref } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import Doodles from '../components/Doodles.vue'
import ReportNotification from '../components/ReportNotification.vue'

const showInvite = ref(false)
const friendCode = ref('')
const invited = ref(false)

function submitInvite() {
  if (!friendCode.value.trim()) return
  invited.value = true
}
function closeInvite() {
  showInvite.value = false
  friendCode.value = ''
  invited.value = false
}

// 부적 보내기 모달
const talismanFor = ref(null)   // 대상 친구
const talismanSent = ref(false)
function openTalisman(f) {
  talismanFor.value = f
  talismanSent.value = false
}
function sendTalisman() { talismanSent.value = true }
function closeTalisman() {
  talismanFor.value = null
  talismanSent.value = false
}

// 부적북 — 받은 부적 모음
const showBook = ref(false)
const TALISMANS = [
  { from: '채린', date: '6월 9일', note: '오늘도 잘 버텼어!', color: '#ffd6e4', accent: '#e2553e' },
  { from: '민준', date: '6월 7일', note: '생각 정리 천재!', color: '#d6eaff', accent: '#4a90d9' },
  { from: '태희', date: '6월 4일', note: '산책 한 바퀴 어때?', color: '#fff3d6', accent: '#e8763c' },
  { from: '채린', date: '5월 30일', note: '넌 잘하고 있어', color: '#ffd6e4', accent: '#e2553e' },
  { from: '민준', date: '5월 26일', note: '걱정은 반으로!', color: '#d6eaff', accent: '#4a90d9' },
  { from: '서연', date: '5월 21일', note: '맑은 날엔 같이 걷자', color: '#d6f5d8', accent: '#5aa860' },
]

const FRIENDS = [
  { name: '채린', mood: '오늘도 낙서 중..', color: '#ffd6e4', accent: '#e2553e', active: true, deco: 'heart', reportDone: true },
  { name: '민준', mood: '생각 정리됐어요', color: '#d6eaff', accent: '#4a90d9', active: true, deco: 'sparkle', reportDone: true },
  { name: '서연', mood: '기분 맑음 ☀️', color: '#d6f5d8', accent: '#5aa860', active: true, deco: 'sprout' },
  { name: '유진', mood: '좀 복잡하네..', color: '#ece6ff', accent: '#7a64bf', active: false, deco: 'spiral' },
  { name: '태희', mood: '산책하고 싶다', color: '#fff3d6', accent: '#e8763c', active: false, deco: 'sun', reportDone: true },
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
        <!-- 부적북 버튼 -->
        <div style="margin-left: auto; align-self: center">
          <SketchBox fill="#fff3d6" :radius="16" filter="wobD" :sw="2.4">
            <button class="bk-btn" @click="showBook = true">
              <span class="bk-btn-book" aria-hidden="true">
                <svg width="30" height="26" viewBox="0 0 100 86">
                  <path d="M50 16 Q30 6 10 12 L10 70 Q30 64 50 74 Q70 64 90 70 L90 12 Q70 6 50 16 Z"
                    fill="#fffaf0" stroke="#3f372c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M50 16 L50 74" stroke="#3f372c" stroke-width="3.4" stroke-linecap="round" />
                  <path d="M20 26 Q32 22 42 27 M20 40 Q32 36 42 41 M58 27 Q68 22 80 26 M58 41 Q68 36 80 40"
                    fill="none" stroke="#c2ad8e" stroke-width="3" stroke-linecap="round" />
                </svg>
                <span class="bk-btn-charm"><Doodles type="talisman" :size="16" /></span>
              </span>
              <span class="hand" style="font-size: 18px">부적북</span>
              <span class="hand bk-count">{{ TALISMANS.length }}</span>
            </button>
          </SketchBox>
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
          <div style="padding: 20px 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 10px; position: relative">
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
            <!-- 이름 + 생각풍선(이름에서 흘러나와 구름으로) -->
            <div style="position: relative; width: 100%; display: flex; justify-content: center">
              <p class="hand" style="font-size: 22px; margin: 0; line-height: 1; white-space: nowrap">{{ f.name }}</p>
              <div v-if="f.reportDone" style="position: absolute; left: calc(50% + 22px); bottom: -4px; z-index: 4">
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
    </div>

    <!-- 친구 초대 모달 -->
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
                <p style="font-size: 13.5px; color: var(--ink-soft); margin: 0 0 20px; text-align: center; font-weight: 500; line-height: 1.5">
                  친구의 코드를 입력하면<br />서로 응원할 수 있어요 ✉️
                </p>
                <input
                  v-model="friendCode"
                  class="hand inv-input"
                  placeholder="친구 코드 입력 (예: MSJ-2026)"
                  @keyup.enter="submitInvite"
                />
                <div style="margin-top: 18px">
                  <SketchButton full fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" @click="submitInvite">추가하기</SketchButton>
                </div>
              </template>

              <template v-else>
                <p class="hand" style="font-size: 24px; margin: 0 0 8px; text-align: center; color: #c75e28">추가됐어요! 🎉</p>
                <p style="font-size: 14px; color: var(--ink-soft); margin: 0 0 20px; text-align: center; font-weight: 500; line-height: 1.6">
                  <b style="color: #e8763c">{{ friendCode }}</b> 님과<br />이제 서로 볼 수 있어요.
                </p>
                <SketchButton full fill="var(--card)" filter="wobA" @click="closeInvite">닫기</SketchButton>
              </template>
            </div>
          </SketchBox>
        </div>
      </div>
    </Teleport>

    <!-- 부적 보내기 모달 — 찢어낸 노트 한 장 느낌 -->
    <Teleport to="body">
      <div v-if="talismanFor" class="modal-bg" @click="closeTalisman">
        <div class="tal-page" @click.stop>
          <!-- 위쪽 마스킹 테이프 -->
          <span class="tal-tape" />
          <!-- 모서리 연필 낙서 -->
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
            <p style="font-size: 13.5px; color: var(--ink-soft); margin: 0 0 22px; text-align: center; font-weight: 500; line-height: 1.6">
              <b style="color: #e8763c">{{ talismanFor.name }}</b> 님이 완성한 기록에서 태어난<br />
              응원의 한마디가 이 부적에 담겨 있어요.<br />함께 나눠볼까요?
            </p>
            <div style="display: flex; gap: 10px">
              <div style="flex: 1.3">
                <SketchButton full fill="#e8763c" color="#fff" stroke="#3f372c" filter="wobB" @click="sendTalisman">
                  <Doodles type="talisman" :size="20" /> 보내기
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
                  모은 부적 {{ TALISMANS.length }}개
                </span>
              </div>
              <div class="bkm-grid">
                <div v-for="(t, i) in TALISMANS.slice(0, Math.ceil(TALISMANS.length / 2))" :key="'l' + i"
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
                <div v-for="(t, i) in TALISMANS.slice(Math.ceil(TALISMANS.length / 2))" :key="'r' + i"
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
  /* 살짝 찢긴 듯 불규칙한 모서리 */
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
/* 위쪽 마스킹 테이프 */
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
