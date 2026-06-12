<script setup>
// S02b — 회원가입 (로그인과 동일한 2컬럼 레이아웃)
import { ref, computed } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'

const emit = defineEmits(['done', 'login'])

const nick = ref('')
const email = ref('')
const pw = ref('')
const pw2 = ref('')
const showPw = ref(false)
const agree = ref(false)

const emailOk = computed(() => /.+@.+\..+/.test(email.value))
const pwOk = computed(() => pw.value.length >= 8 && /[A-Z]/.test(pw.value) && /[^A-Za-z0-9]/.test(pw.value))
const matchOk = computed(() => pw.value.length > 0 && pw.value === pw2.value)
const valid = computed(() => nick.value.trim().length >= 1 && emailOk.value && pwOk.value && matchOk.value && agree.value)

function submit() {
  if (!valid.value) return
  emit('done', { nick: nick.value.trim(), email: email.value })
}

const SCATTER = [
  { type: 'sprout', size: 92, x: '10%', y: '12%', rot: -6, op: 0.95 },
  { type: 'heart', size: 60, x: '56%', y: '10%', rot: 8, op: 0.85 },
  { type: 'star', size: 64, color: '#f0b429', x: '14%', y: '64%', rot: -12, op: 0.9 },
  { type: 'sparkle', size: 48, color: '#d96cb0', x: '60%', y: '58%', rot: 0, op: 0.85 },
  { type: 'cloud', size: 120, x: '42%', y: '80%', rot: 0, op: 0.85 },
  { type: 'squiggle', size: 130, x: '6%', y: '40%', rot: -6, op: 0.8 },
]
</script>

<template>
  <div class="screen-anim login-split">
    <!-- 왼쪽: 스플래시 카피 -->
    <div class="login-splash">
      <ScatterBg :items="SCATTER" />
      <div style="position: relative; z-index: 2; text-align: center">
        <div style="animation: mssjPopCycle 4s cubic-bezier(.2,.8,.3,1.2) infinite">
          <Doodles type="logo" :size="150" />
        </div>
        <div class="hand" style="font-size: 84px; margin-top: 8px; letter-spacing: 3px; animation: mssjPopCycle 4s cubic-bezier(.2,.8,.3,1.2) infinite">막써장</div>
        <div style="position: relative; display: inline-block; margin-top: 4px; animation: mssjSlideCycle 4s ease-out infinite">
          <span class="hand-300" style="font-size: 30px; color: var(--ink-soft); white-space: nowrap">오늘부터 같이 정리해요</span>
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
                막써장에 오신 걸 환영해요 🌱
              </p>
            </div>

            <div style="display: flex; flex-direction: column; gap: 11px; text-align: left">
              <label class="lg-field">
                <span class="lg-label hand">닉네임</span>
                <input v-model="nick" class="lg-input" placeholder="막써장에서 쓸 이름" maxlength="16" />
              </label>

              <label class="lg-field">
                <span class="lg-label hand">이메일</span>
                <input v-model="email" type="email" class="lg-input" placeholder="you@example.com" autocomplete="username" />
                <span v-if="email && !emailOk" class="lg-hint">이메일 형식을 확인해 주세요</span>
              </label>

              <label class="lg-field">
                <span class="lg-label hand">비밀번호</span>
                <span style="position: relative; display: block">
                  <input v-model="pw" :type="showPw ? 'text' : 'password'" class="lg-input" placeholder="대문자·특수문자 포함 8자 이상" autocomplete="new-password" />
                  <button type="button" class="lg-eye hand" @click="showPw = !showPw">{{ showPw ? '숨기기' : '보기' }}</button>
                </span>
                <span v-if="pw && !pwOk" class="lg-hint">대문자와 특수문자를 포함해 8자 이상이어야 해요</span>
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

              <div style="margin-top: 6px">
                <SketchButton
                  full big filter="wobB" style="font-size: 20px"
                  :fill="valid ? '#5aa860' : '#e8d8b8'"
                  :color="valid ? '#fff' : '#a59a84'"
                  :disabled="!valid"
                  @click="submit"
                >
                  가입하고 시작하기 →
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
