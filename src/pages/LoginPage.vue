<script setup>
// S02 — 로그인 (두 컬럼: 왼쪽 스플래시 카피 · 오른쪽 로그인 카드)
import { ref, computed } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'
import { useAuthStore } from '../stores/auth'
import { login, fetchMe } from '../api/auth'
import mainPen from '../assets/MSJ-character/mainPen.png'
import sun from '../assets/MSJ-icon/sun.png'
import cloud from '../assets/MSJ-icon/cloud.png'
import stars from '../assets/MSJ-icon/stars.png'
import heart from '../assets/MSJ-icon/heart.png'
import flower from '../assets/MSJ-icon/flower.png'
import sparkle from '../assets/MSJ-icon/sparkle.png'
import butterfly from '../assets/MSJ-icon/butterfly.png'
import rainbow from '../assets/MSJ-icon/rainbow.png'
import candy from '../assets/MSJ-icon/candy.png'
import music from '../assets/MSJ-icon/music.png'
import cat from '../assets/MSJ-icon/cat.png'
import crown from '../assets/MSJ-icon/crown.png'
import watermelon from '../assets/MSJ-icon/watermelon.png'
import spring from '../assets/MSJ-icon/Group-spring-bigger.png'

const SCATTER = [
  { src: sun,         size: 124, x: '5%',  y: '7%',  rot: -8,  op: 0.9 },
  { src: cloud,       size: 164, x: '60%', y: '5%',  rot: 0,   op: 0.85 },
  { src: stars,       size: 94,  x: '80%', y: '18%', rot: 12,  op: 0.85 },
  { src: heart,       size: 78,  x: '13%', y: '28%', rot: -10, op: 0.8 },
  { src: crown,       size: 84,  x: '42%', y: '6%',  rot: 5,   op: 0.8 },
  { src: flower,      size: 90,  x: '86%', y: '42%', rot: 6,   op: 0.8 },
  { src: sparkle,     size: 70,  x: '4%',  y: '50%', rot: 0,   op: 0.75 },
  { src: cat,         size: 92,  x: '72%', y: '30%', rot: -6,  op: 0.8 },
  { src: butterfly,   size: 106, x: '74%', y: '66%', rot: 8,   op: 0.8 },
  { src: rainbow,     size: 134, x: '52%', y: '79%', rot: -4,  op: 0.8 },
  { src: candy,       size: 80,  x: '26%', y: '80%', rot: -14, op: 0.8 },
  { src: music,       size: 84,  x: '9%',  y: '68%', rot: 5,   op: 0.75 },
  { src: watermelon,  size: 90,  x: '88%', y: '78%', rot: -8,  op: 0.8 },
]

const props = defineProps({ initialEmail: { type: String, default: '' } })
const emit = defineEmits(['login', 'guest', 'submit', 'signup'])

const auth = useAuthStore()

const email = ref(props.initialEmail)
const pw = ref('')
const showPw = ref(false)
const loading = ref(false)
const errorMsg = ref('')
// 로그인은 형식만 확인(자격 검증은 서버 몫). 비밀번호 구성 규칙은 회원가입에서만 강제한다.
const valid = computed(() => /.+@.+\..+/.test(email.value) && pw.value.length >= 8)

async function submit() {
  if (!valid.value || loading.value) return
  errorMsg.value = ''
  loading.value = true
  try {
    const { data } = await login({ email: email.value, password: pw.value })
    auth.setTokens(data.accessToken, data.refreshToken)   // access + refresh 함께 저장 → 이후 요청에 Bearer 자동 첨부 + 만료 시 재발급
    const me = await fetchMe()
    auth.setAuth(data.accessToken, me.data)                // 사용자 정보 채우기 (refreshToken은 유지)
    emit('submit', me.data)
  } catch (e) {
    errorMsg.value = e.response?.status === 401
      ? '이메일 또는 비밀번호가 일치하지 않아요.'
      : '로그인 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="screen-anim login-split">
    <!-- 왼쪽: 스플래시 카피 (팝인 루프) -->
    <div class="login-splash">
      <div class="login-topbar" :style="{ backgroundImage: `url(${spring}), linear-gradient(to bottom, var(--paper-2) 40%, var(--paper) 40%)` }" />
      <ScatterBg :items="SCATTER" />
      <div style="position: relative; z-index: 2; text-align: center; display: flex; flex-direction: column; align-items: center">
        <div class="float" style="animation: mssjPopCycle 4s cubic-bezier(.2,.8,.3,1.2) infinite">
          <img :src="mainPen" width="150" height="150" style="display: block; object-fit: contain" />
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
            <div class="float" style="display: inline-block"><img :src="mainPen" width="104" height="104" style="display: block; object-fit: contain" /></div>
            <div class="hand" style="font-size: 52px; margin-top: 6px">막써장</div>
            <p style="font-size: 16.5px; color: var(--ink-soft); line-height: 1.65; margin: 12px 0 28px; font-weight: 500">
              엉킨 생각을 그냥 던지면<br />AI가 흐름을 따라가며 같이 풀어줘요.
            </p>

            <p v-if="props.initialEmail" class="lg-notice hand">가입 완료! 이제 로그인해 주세요 🎉</p>

            <!-- 이메일 / 비밀번호 입력 폼 -->
            <div style="display: flex; flex-direction: column; gap: 11px; text-align: left">
              <label class="lg-field">
                <span class="lg-label hand">이메일</span>
                <input v-model="email" type="email" class="lg-input" placeholder="you@example.com" autocomplete="username" @keyup.enter="submit" />
              </label>
              <label class="lg-field">
                <span class="lg-label hand">비밀번호</span>
                <span style="position: relative; display: block">
                  <input v-model="pw" :type="showPw ? 'text' : 'password'" class="lg-input" placeholder="비밀번호" autocomplete="current-password" @keyup.enter="submit" />
                  <button type="button" class="lg-eye hand" @click="showPw = !showPw">{{ showPw ? '숨기기' : '보기' }}</button>
                </span>
              </label>

              <p v-if="errorMsg" class="lg-error">{{ errorMsg }}</p>

              <div style="margin-top: 6px">
                <SketchButton
                  full big filter="wobB" style="font-size: 20px"
                  :fill="valid && !loading ? '#e8763c' : '#e8d8b8'"
                  :color="valid && !loading ? '#fff' : '#a59a84'"
                  :disabled="!valid || loading"
                  @click="submit"
                >
                  {{ loading ? '로그인 중…' : '로그인 →' }}
                </SketchButton>
              </div>

              <button type="button" class="tap" style="border: none; background: none; cursor: pointer; padding: 4px; margin-top: 2px" @click="emit('signup')">
                <span style="font-size: 14.5px; color: var(--ink-soft); font-weight: 600">
                  아직 계정이 없으신가요?
                  <span class="hand" style="color: #e8763c; font-size: 17px; text-decoration: underline; text-underline-offset: 3px">회원가입</span>
                </span>
              </button>
            </div>

            <div style="display: flex; align-items: center; gap: 10px; margin: 18px 4px 14px; opacity: 0.6">
              <div style="flex: 1; border-top: 2px dashed var(--line)" />
              <span class="hand" style="font-size: 16px; color: var(--ink-soft)">또는</span>
              <div style="flex: 1; border-top: 2px dashed var(--line)" />
            </div>

            <button class="tap" style="border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 6px; width: 100%; text-align: center" @click="emit('guest')">
              <span class="hand" style="font-size: 20px; color: var(--ink-soft); text-decoration: underline; text-decoration-style: wavy; text-underline-offset: 5px; text-decoration-color: #e8763c">
                로그인 없이 한 번 체험해보기
              </span>
            </button>
          </div>
        </SketchBox>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-split {
  position: relative;        /* 스프링 오버레이의 기준 */
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  min-height: 100%;
}
.login-topbar {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 70px;                   /* 헤더 높이 */
  background-repeat: no-repeat;    /* 이미지 하나만 사용 */
  background-size: 2560px auto;    /* 2560px 기준 고정 — 화면 줄여도 안 줄고 잘림 */
  background-position: left center;
  z-index: 5;
  pointer-events: none;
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
.lg-field { display: block }
.lg-label { display: block; font-size: 15px; color: var(--ink-soft); margin: 0 0 4px 4px }
.lg-input {
  width: 100%; box-sizing: border-box; padding: 12px 14px; font-size: 16px;
  border: 2.4px solid var(--line); border-radius: 13px; background: var(--paper);
  color: var(--ink); outline: none; font-family: var(--body); font-weight: 500;
  transition: border-color .15s, background .15s;
}
.lg-input:focus { border-color: #e8763c; background: #fffdf7 }
.lg-input::placeholder { color: #b8a98c }
.lg-eye {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  border: none; background: none; cursor: pointer;
  font-size: 14px; color: var(--ink-soft);
}
.lg-notice {
  font-size: 16px; color: #5aa860; margin: -8px 0 18px; text-align: center;
}
.lg-error {
  font-size: 13.5px; color: #e2553e; font-weight: 600; margin: 4px 2px 0; text-align: left;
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
