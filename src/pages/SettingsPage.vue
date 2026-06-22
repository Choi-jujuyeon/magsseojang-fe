<script setup>
// 설정 — 프로필(상태메시지·색상 편집 + 친구 코드) + 알림 + 계정
import { ref, computed, onMounted } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import Doodles from '../components/Doodles.vue'
import ToastMsg from '../components/ToastMsg.vue'
import { useAuthStore } from '../stores/auth'
import { fetchFriendCode, updateProfile } from '../api/community'

const props = defineProps({ guest: Boolean })
const emit = defineEmits(['logout'])

const auth = useAuthStore()
const push = ref(false)

/* ──────────── 프로필 ──────────── */
// 별도 GET /me/profile 이 없으므로 로그인 시 저장된 user 정보를 시드값으로 쓰고,
// PATCH 응답을 이후의 진실로 삼는다.
const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const profile = ref({
  statusMessage: auth.user?.statusMessage || '',
  themeColor: auth.user?.themeColor || '#ffd6e4',
  accentColor: auth.user?.accentColor || '#e2553e',
})

const editing = ref(false)
const saving = ref(false)
const form = ref({ ...profile.value })

const statusOk = computed(() => form.value.statusMessage.length <= 100)
const themeOk = computed(() => HEX_RE.test(form.value.themeColor))
const accentOk = computed(() => HEX_RE.test(form.value.accentColor))
const formValid = computed(() => statusOk.value && themeOk.value && accentOk.value)

function startEdit() {
  form.value = { ...profile.value }
  editing.value = true
}
function cancelEdit() { editing.value = false }

async function saveProfile() {
  if (!formValid.value || saving.value) return
  saving.value = true
  try {
    const { data } = await updateProfile({
      statusMessage: form.value.statusMessage,
      themeColor: form.value.themeColor,
      accentColor: form.value.accentColor,
    })
    // 보낸 값으로 교체되므로 응답을 우선 사용하되, 없으면 보낸 값으로 폴백.
    profile.value = {
      statusMessage: data?.statusMessage ?? form.value.statusMessage,
      themeColor: data?.themeColor ?? form.value.themeColor,
      accentColor: data?.accentColor ?? form.value.accentColor,
    }
    // 로컬 user 캐시에도 반영해 다음 진입 때 시드값으로 쓰이게 한다.
    auth.setAuth(auth.accessToken, { ...(auth.user || {}), ...profile.value })
    editing.value = false
    showToast('프로필을 저장했어요')
  } catch {
    showToast('저장에 실패했어요')
  } finally {
    saving.value = false
  }
}

/* ──────────── 친구 코드 ──────────── */
const myCode = ref('')
onMounted(async () => {
  if (props.guest) return
  // 응답: { friendCode: "MSJ-AB12CD" }
  try { myCode.value = (await fetchFriendCode()).data?.friendCode ?? '' }
  catch { myCode.value = '' }
})
async function copyCode() {
  if (!myCode.value) return
  try {
    await navigator.clipboard.writeText(myCode.value)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = myCode.value
    document.body.appendChild(ta)
    ta.select()
    try { document.execCommand('copy') } catch { /* 폴백 실패 */ }
    document.body.removeChild(ta)
  }
  showToast('친구 코드를 복사했어요')
}

/* ──────────── 토스트 ──────────── */
const toast = ref('')
let toastTimer = null
function showToast(m) {
  toast.value = m
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 1800)
}

const displayName = computed(() => props.guest ? '체험 손님' : (auth.user?.nickname || '오늘도 막써요'))
</script>

<template>
  <div class="screen-anim" style="max-width: 640px; margin: 0 auto">
    <h1 class="hand" style="font-size: clamp(30px, 3.4vw, 40px); margin: 0 0 22px">설정</h1>

    <!-- 프로필 -->
    <SketchBox fill="var(--card)" :radius="20" filter="wobC" :sw="2.6">
      <div style="padding: 20px 22px">
        <div style="display: flex; align-items: center; gap: 16px">
          <SketchBox :fill="profile.themeColor" :radius="50" filter="wobA" :sw="2.2" style="width: 62px; height: 62px">
            <div style="display: flex; align-items: center; justify-content: center; height: 62px">
              <Doodles type="blob" :size="44" />
            </div>
          </SketchBox>
          <div style="flex: 1; min-width: 0">
            <div class="hand" style="font-size: 26px">{{ displayName }}</div>
            <div style="font-size: 13.5px; color: var(--ink-soft); font-weight: 500">
              {{ guest ? '로그인하면 기록을 저장할 수 있어요' : (profile.statusMessage || '상태 메시지를 남겨보세요') }}
            </div>
          </div>
          <button v-if="!guest && !editing" class="tap prof-edit hand" @click="startEdit">수정</button>
        </div>

        <!-- 편집 폼 -->
        <div v-if="!guest && editing" class="prof-form">
          <label class="pf-field">
            <span class="pf-label hand">상태 메시지</span>
            <textarea
              v-model="form.statusMessage"
              class="pf-input" rows="2" maxlength="100"
              placeholder="지금 기분이나 한마디를 적어보세요"
            />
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
                full filter="wobB"
                :fill="formValid && !saving ? '#5aa860' : '#e8d8b8'"
                :color="formValid && !saving ? '#fff' : '#a59a84'"
                :disabled="!formValid || saving"
                @click="saveProfile"
              >
                {{ saving ? '저장 중…' : '저장하기' }}
              </SketchButton>
            </div>
          </div>
        </div>
      </div>
    </SketchBox>

    <!-- 친구 코드 -->
    <div v-if="!guest" style="margin-top: 16px">
      <SketchBox fill="#fff7e6" :radius="18" filter="wobB" :sw="2.4">
        <div style="padding: 16px 20px; display: flex; align-items: center; gap: 12px">
          <Doodles type="talisman" :size="32" />
          <div style="flex: 1; min-width: 0">
            <div class="hand" style="font-size: 15px; color: var(--ink-soft)">내 친구 코드</div>
            <div class="hand" style="font-size: 22px; color: var(--ink); letter-spacing: 0.04em">{{ myCode || '발급 중…' }}</div>
          </div>
          <button class="prof-copy hand" :disabled="!myCode" @click="copyCode">복사</button>
        </div>
      </SketchBox>
      <div style="font-size: 12.5px; color: #a59a84; padding: 6px 4px">친구에게 이 코드를 알려주면 서로 추가할 수 있어요.</div>
    </div>

    <!-- 알림 -->
    <div style="margin-top: 26px">
      <div class="hand" style="font-size: 19px; color: var(--ink-soft); margin-bottom: 2px">알림</div>
      <div style="width: 100%; padding: 16px 4px; display: flex; align-items: center; justify-content: space-between; border-bottom: 2px dashed var(--line)">
        <span style="font-size: 16px; font-weight: 600; color: #3f372c">기록 리마인드 푸시</span>
        <button style="border: none; background: none; cursor: pointer; padding: 0" @click="push = !push">
          <div :style="{
            width: '52px', height: '30px', borderRadius: '20px',
            background: push ? '#5aa860' : '#d8c9a6',
            border: '2.5px solid #3f372c', position: 'relative', transition: 'background .2s',
          }">
            <div :style="{
              position: 'absolute', top: '1.5px', left: push ? '23px' : '2px',
              width: '21px', height: '21px', borderRadius: '50%',
              background: '#fffaf0', border: '2px solid #3f372c', transition: 'left .2s',
            }" />
          </div>
        </button>
      </div>
      <div style="font-size: 12.5px; color: #a59a84; padding: 6px 4px">※ 푸시 알림은 곧 찾아올 기능이에요. (Post-MVP)</div>
    </div>

    <!-- 계정 -->
    <div style="margin-top: 18px">
      <div class="hand" style="font-size: 19px; color: var(--ink-soft); margin-bottom: 2px">계정</div>
      <button
        class="tap"
        style="border: none; background: none; cursor: pointer; width: 100%; padding: 16px 4px; display: flex; align-items: center; justify-content: space-between; border-bottom: 2px dashed var(--line)"
        @click="emit('logout')"
      >
        <span style="font-size: 16px; font-weight: 600; color: #3f372c">{{ guest ? '로그인하기' : '로그아웃' }}</span>
        <span style="color: #b8a98c; font-size: 18px">›</span>
      </button>
    </div>

    <div style="text-align: center; margin-top: 44px; opacity: 0.7">
      <Doodles type="logo" :size="54" />
      <div class="hand" style="font-size: 18px; margin-top: 4px">막써장</div>
      <div style="font-size: 12px; color: #a59a84">v0.1 · 생각을 그냥 던져두는 곳</div>
    </div>

    <ToastMsg v-if="toast" :msg="toast" />
  </div>
</template>

<style scoped>
.prof-edit {
  border: 2px solid #7a64bf; background: #fff; border-radius: 10px;
  padding: 5px 14px; font-size: 16px; color: #7a64bf; cursor: pointer;
}
.prof-edit:hover { background: #f1edff; }

.prof-form {
  margin-top: 18px; padding-top: 16px; border-top: 2px dashed var(--line);
  display: flex; flex-direction: column; gap: 14px;
}
.pf-field { display: block; position: relative; }
.pf-label { display: block; font-size: 15px; color: var(--ink-soft); margin: 0 0 5px 2px; }
.pf-input {
  width: 100%; box-sizing: border-box; padding: 11px 13px; font-size: 15px;
  border: 2.2px solid var(--line); border-radius: 12px; background: var(--paper);
  color: var(--ink); outline: none; font-family: var(--body); font-weight: 500; resize: none;
}
.pf-input:focus { border-color: #e8763c; background: #fffdf7; }
.pf-count { position: absolute; right: 6px; bottom: 8px; font-size: 11.5px; color: #b8a98c; font-weight: 600; }
.pf-count.over { color: #e2553e; }
.pf-color { display: flex; align-items: center; gap: 8px; }
.pf-swatch {
  width: 40px; height: 40px; flex-shrink: 0; padding: 0; border: 2.2px solid var(--line);
  border-radius: 10px; background: none; cursor: pointer;
}
.pf-hex { text-transform: lowercase; }
.pf-hint { display: block; font-size: 12px; color: #e2553e; font-weight: 600; margin: 4px 0 0 2px; }

.prof-copy {
  flex-shrink: 0; border: 2px solid #3f372c; background: #fff; border-radius: 10px;
  padding: 7px 16px; font-size: 16px; cursor: pointer; color: #3f372c;
}
.prof-copy:disabled { opacity: .5; cursor: default; }
.prof-copy:hover:not(:disabled) { background: #fff3d6; }
</style>
