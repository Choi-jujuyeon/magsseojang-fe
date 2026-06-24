<script setup>
// S02b — 회원가입 (로그인과 동일한 2컬럼 레이아웃)
import { ref, computed } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'
import { signup } from '../api/auth'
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

const emit = defineEmits(['done', 'login'])

const nick = ref('')
const email = ref('')
const pw = ref('')
const pw2 = ref('')
const showPw = ref(false)
const agree = ref(false)
const loading = ref(false)
const errorMsg = ref('')

// 백엔드 검증 규칙에 맞춤: nickname 2~20자 / password 8~64자
const nickOk = computed(() => { const n = nick.value.trim().length; return n >= 2 && n <= 20 })
const emailOk = computed(() => /.+@.+\..+/.test(email.value))
const pwOk = computed(() => pw.value.length >= 8 && pw.value.length <= 64)
const matchOk = computed(() => pw.value.length > 0 && pw.value === pw2.value)
const valid = computed(() => nickOk.value && emailOk.value && pwOk.value && matchOk.value && agree.value)

async function submit() {
  if (!valid.value || loading.value) return
  errorMsg.value = ''
  loading.value = true
  try {
    await signup({ email: email.value, password: pw.value, nickname: nick.value.trim() })
    emit('done', { email: email.value })
  } catch (e) {
    const status = e.response?.status
    errorMsg.value = status === 409 ? '이미 가입된 이메일이에요.'
      : status === 400 ? '입력 정보를 다시 확인해 주세요.'
      : '회원가입 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.'
  } finally {
    loading.value = false
  }
}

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
</script>

<template>
  <div class="screen-anim login-split">
    <!-- 왼쪽: 스플래시 카피 -->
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

    <!-- 오른쪽: 회원가입 카드 -->
    <div class="login-panel">
      <div style="position: relative; z-index: 2; width: 100%; max-width: 384px">
        <SketchBox fill="var(--card)" :radius="28" filter="wobC" :sw="2.8" style="box-shadow: 0 26px 60px -38px rgba(63,55,44,.5)">
          <div style="padding: 34px 34px 30px">
            <div style="text-align: center">
              <div class="float" style="display: inline-block"><Doodles type="sprout" :size="64" /></div>
              <div class="hand" style="font-size: 38px; margin-top: 2px; letter-spacing: 6px">회원가입</div>
              <p style="font-size: 15px; color: var(--ink-soft); line-height: 1.6; margin: 8px 0 22px; font-weight: 500">
                막써장에 오신 걸 환영해요
              </p>
            </div>

            <div style="display: flex; flex-direction: column; gap: 11px; text-align: left">
              <label class="lg-field">
                <span class="lg-label hand">닉네임</span>
                <input v-model="nick" class="lg-input" placeholder="막써장에서 쓸 이름" maxlength="20" />
                <span v-if="nick && !nickOk" class="lg-hint">닉네임은 2~20자로 입력해 주세요</span>
              </label>

              <label class="lg-field">
                <span class="lg-label hand">이메일</span>
                <input v-model="email" type="email" class="lg-input" placeholder="you@example.com" autocomplete="username" />
                <span v-if="email && !emailOk" class="lg-hint">이메일 형식을 확인해 주세요</span>
              </label>

              <label class="lg-field">
                <span class="lg-label hand">비밀번호</span>
                <span style="position: relative; display: block">
                  <input v-model="pw" :type="showPw ? 'text' : 'password'" class="lg-input" placeholder="8자 이상 64자 이하" autocomplete="new-password" />
                  <button type="button" class="lg-eye hand" @click="showPw = !showPw">{{ showPw ? '숨기기' : '보기' }}</button>
                </span>
                <span v-if="pw && !pwOk" class="lg-hint">비밀번호는 8자 이상 64자 이하로 입력해 주세요</span>
              </label>

              <label class="lg-field">
                <span class="lg-label hand">비밀번호 확인</span>
                <input v-model="pw2" :type="showPw ? 'text' : 'password'" class="lg-input" placeholder="한 번 더 입력" autocomplete="new-password" @keyup.enter="submit" />
                <span v-if="pw2 && !matchOk" class="lg-hint">비밀번호가 일치하지 않아요</span>
              </label>

              <label class="su-agree">
                <input type="checkbox" v-model="agree" />
                <span class="su-box" :class="{ on: agree }">
                  <svg v-if="agree" width="14" height="14" viewBox="0 0 100 100"><path d="M18 52 L42 76 L84 24" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </span>
                <span style="font-size: 13.5px; color: var(--ink-soft); font-weight: 600">
                  <span class="hand" style="color: #e8763c; font-size: 15px">이용약관</span> 및 개인정보 처리방침에 동의해요
                </span>
              </label>

              <p v-if="errorMsg" class="lg-error">{{ errorMsg }}</p>

              <div style="margin-top: 6px">
                <SketchButton
                  full big filter="wobB" style="font-size: 20px"
                  :fill="valid && !loading ? '#5aa860' : '#e8d8b8'"
                  :color="valid && !loading ? '#fff' : '#a59a84'"
                  :disabled="!valid || loading"
                  @click="submit"
                >
                  {{ loading ? '가입 중…' : '가입하기 →' }}
                </SketchButton>
              </div>

              <button type="button" class="tap" style="border: none; background: none; cursor: pointer; padding: 6px; margin-top: 2px; text-align: center" @click="emit('login')">
                <span style="font-size: 14.5px; color: var(--ink-soft); font-weight: 600">
                  이미 계정이 있으신가요?
                  <span class="hand" style="color: #e8763c; font-size: 17px; text-decoration: underline; text-underline-offset: 3px">로그인</span>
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
.login-topbar {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 70px;
  background-repeat: no-repeat;
  background-size: 2560px auto;
  background-position: left center;
  z-index: 5; pointer-events: none;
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
  border: none; background: none; cursor: pointer; font-size: 14px; color: var(--ink-soft);
}
.lg-hint { display: block; font-size: 12.5px; color: #e2553e; font-weight: 600; margin: 4px 0 0 4px }
.lg-error { font-size: 13.5px; color: #e2553e; font-weight: 600; margin: 4px 2px 0; text-align: left }

.su-agree { display: flex; align-items: center; gap: 9px; cursor: pointer; margin-top: 4px }
.su-agree input { display: none }
.su-box {
  width: 22px; height: 22px; flex-shrink: 0; border-radius: 7px;
  border: 2.4px solid var(--line); display: flex; align-items: center; justify-content: center;
  transition: background .15s, border-color .15s;
}
.su-box.on { background: #5aa860; border-color: #5aa860 }

.login-split {
  flex: 1; display: flex; flex-direction: row; align-items: stretch; min-height: 100%;
}
.login-splash {
  flex: 1 1 0%; position: relative; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 6px; overflow: hidden;
}
.login-panel {
  flex-shrink: 0; width: 480px; max-width: 480px; padding: 48px;
  display: flex; align-items: center; justify-content: center; min-height: 100vh;
  background: var(--paper-2); border-left: 2px solid var(--line); overflow-y: auto;
}
@media (max-width: 900px) {
  .login-split { flex-direction: column; }
  .login-splash { display: none; }
  .login-panel { width: 100%; max-width: none; border-left: none; flex: 1; min-height: 0; }
}
</style>
