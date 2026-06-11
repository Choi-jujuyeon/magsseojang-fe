<script setup>
// 결과 아래 채팅 — 💬 흐름 이어가기 (🤖 아바타 스타일)
import { ref, nextTick } from 'vue'

const REPLIES = [
  '그 감정, 충분히 이해돼요. 상대방의 침묵을 거절로 읽는 버릇이 있으면, 다른 이유 3가지를 같이 찾아봐요.',
  '비슷한 상황이 전에도 있었나요? 패턴을 함께 찾아볼 수 있어요.',
  '지금 가장 확인하고 싶은 게 뭔지 한 문장으로 써볼 수 있을까요?',
  '그 생각이 사실인지, 내 해석인지 한번 더 구분해봐요.',
  '지금 어떤 행동을 하면 조금 나아질 것 같아요?',
]

const msgs = ref([
  { from: 'bot', html: '사고 흐름을 살펴봤어요. <strong>사실 하나</strong>가 여러 해석과 감정으로 이어졌네요. 어떤 부분이 가장 마음에 걸려요?' },
])
const input = ref('')
const listEl = ref(null)
let ri = 0

function scrollBottom() {
  nextTick(() => {
    if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
  })
}

function send() {
  const t = input.value.trim()
  if (!t) return
  input.value = ''
  msgs.value.push({ from: 'user', text: t })
  scrollBottom()
  setTimeout(() => {
    msgs.value.push({ from: 'bot', html: REPLIES[ri % REPLIES.length] })
    ri++
    scrollBottom()
  }, 700)
}
</script>

<template>
  <div style="margin-top: 20px; padding-bottom: 40px">
    <div style="position: relative; box-shadow: rgba(63,55,44,0.25) 4px 5px 0; border-radius: 18px">
      <div class="sketch-bg" style="position: absolute; inset: 0; background: #fffaf0; border: 2.2px solid rgb(63,55,44); border-radius: 18px; filter: url('#wobC'); pointer-events: none; z-index: 0" />
      <div style="position: relative; z-index: 1; padding: 20px 20px 18px">
        <div style="font-size: 11px; font-weight: 700; color: #9a8a72; letter-spacing: 0.08em; margin-bottom: 14px">💬 흐름 이어가기</div>

        <!-- 메시지 목록 -->
        <div ref="listEl" style="max-height: 320px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; margin-bottom: 14px">
          <div
            v-for="(msg, i) in msgs" :key="i"
            :style="msg.from === 'user'
              ? { display: 'flex', justifyContent: 'flex-end' }
              : { display: 'flex', gap: '9px', alignItems: 'flex-start' }"
          >
            <div v-if="msg.from === 'bot'" style="width: 30px; height: 30px; background: #fbe2cf; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 15px">🤖</div>
            <div
              v-if="msg.from === 'bot'"
              style="background: #f5f0e4; border: 1.5px solid rgba(63,55,44,0.12); border-radius: 4px 14px 14px 14px; padding: 11px 15px; font-size: 13.5px; color: #3f372c; line-height: 1.6; max-width: 82%"
              v-html="msg.html"
            />
            <div
              v-else
              style="background: #3f372c; color: #fffaf0; border-radius: 14px 4px 14px 14px; padding: 11px 15px; font-size: 13.5px; line-height: 1.6; max-width: 82%"
            >{{ msg.text }}</div>
          </div>
        </div>

        <!-- 입력창 -->
        <div style="display: flex; gap: 8px; align-items: flex-end">
          <div style="flex: 1; position: relative">
            <div style="position: absolute; inset: 0; background: #fff; border: 2px solid rgb(63,55,44); border-radius: 12px; pointer-events: none; z-index: 0" />
            <textarea
              v-model="input"
              placeholder="계속 이어서 써봐요…"
              style="position: relative; z-index: 1; width: 100%; min-height: 46px; max-height: 110px; padding: 12px 14px; border: none; background: transparent; font-size: 14px; font-family: var(--body); color: #3f372c; resize: none; outline: none; line-height: 1.5; display: block"
              @keydown.enter.exact.prevent="send"
            />
          </div>
          <button
            style="height: 46px; padding: 0 20px; background: #3f372c; color: #fffaf0; border: none; border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; flex-shrink: 0; font-family: var(--body)"
            @click="send"
          >전송</button>
        </div>
      </div>
    </div>
  </div>
</template>
