<script setup>
// 새로 쓰기 — 하단 입력창 + 상단 결과 (단계: input → questions → loading → result)
import { ref, computed, watch, onUnmounted } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import SketchButton from '../components/SketchButton.vue'
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'
import MindMapTree from '../components/MindMapTree.vue'
import ResultChat from '../components/ResultChat.vue'
import QuestionsModal from '../components/QuestionsModal.vue'
import NodePopupModal from '../components/NodePopupModal.vue'
import { DUMP_TEXT, SEGMENTS, NODE_TYPES, LOADING_MSGS } from '../data/demo.js'

const props = defineProps({
  guest: Boolean,
  initialText: { type: String, default: '' },   // 사이드바 빠른 던지기에서 넘어온 텍스트
})

const text = ref(props.initialText)
const phase = ref('input')      // input | questions | loading | result
const msg = ref(0)
const popNode = ref(null)

const valid = computed(() => text.value.trim().length >= 6)

const counts = computed(() => {
  const c = {}
  SEGMENTS.forEach(s => { if (s.type) c[s.type] = (c[s.type] || 0) + 1 })
  return c
})

const SCATTER = [
  { type: 'sun', size: 72, x: '4%', y: '8%', rot: -8, op: 0.55 },
  { type: 'cloud', size: 90, x: '64%', y: '4%', rot: 0, op: 0.45 },
  { type: 'star', size: 48, color: '#d96cb0', x: '82%', y: '18%', rot: 12, op: 0.5 },
  { type: 'heart', size: 38, x: '88%', y: '52%', rot: -10, op: 0.45 },
  { type: 'sprout', size: 60, x: '6%', y: '70%', rot: 0, op: 0.5 },
  { type: 'spiral', size: 54, x: '76%', y: '74%', rot: 8, op: 0.45 },
  { type: 'squiggle', size: 100, x: '56%', y: '86%', rot: -6, op: 0.4 },
  { type: 'sparkle', size: 36, color: '#e8763c', x: '8%', y: '44%', rot: 0, op: 0.5 },
]

let loadIv, loadT
watch(phase, (p) => {
  if (p !== 'loading') return
  msg.value = 0
  loadIv = setInterval(() => msg.value++, 700)
  loadT = setTimeout(() => {
    clearInterval(loadIv)
    phase.value = 'result'
  }, 700 * LOADING_MSGS.length + 300)
})
onUnmounted(() => { clearInterval(loadIv); clearTimeout(loadT) })

const submit = () => { if (valid.value) phase.value = 'questions' }
</script>

<template>
  <div class="screen-anim" style="position: relative; display: flex; flex-direction: column; min-height: calc(100vh - 130px)">
    <ScatterBg :items="SCATTER" />

    <div style="position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; max-width: 720px; width: 100%; margin: 0 auto">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 4px; padding-top: 4px">
        <Doodles type="pencil" :size="28" color="#e8763c" />
        <h1 class="hand" style="font-size: clamp(28px, 3vw, 38px); margin: 0; white-space: nowrap">새로 쓰기</h1>
      </div>
      <p style="font-size: 14.5px; color: var(--ink-soft); font-weight: 500; margin: 0 0 18px">
        아래에 엉킨 생각을 던지면, 위에 사고 흐름이 펼쳐져요.
      </p>

      <!-- 결과 영역 -->
      <div style="flex: 1 1 auto; min-height: calc(40vh - 80px); display: flex; flex-direction: column; justify-content: center; padding-bottom: 16px">
        <!-- 대기 (점선 박스) -->
        <div v-if="phase === 'input' || phase === 'questions'" style="position: relative; border-radius: 22px; min-height: 260px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 30px">
          <div style="position: absolute; inset: 0; border: 2.5px dashed var(--line); border-radius: 22px; background: #fffaf055; filter: url(#wobC)" />
          <div style="position: relative; z-index: 1">
            <div class="float"><Doodles type="blob" :size="92" /></div>
            <p class="hand" style="font-size: 24px; margin: 16px 0 6px; color: var(--ink-soft)">여기에 사고 흐름이 펼쳐져요</p>
            <p style="font-size: 14px; color: #a59a84; font-weight: 500; margin: 0">아래에 생각을 던지고 버튼을 눌러보세요.</p>
          </div>
        </div>

        <!-- 분석 로딩 -->
        <SketchBox v-else-if="phase === 'loading'" fill="var(--card)" :radius="22" filter="wobA" :sw="2.6">
          <div style="padding: 60px 22px; display: flex; flex-direction: column; align-items: center; gap: 16px; min-height: 260px; justify-content: center">
            <div style="position: relative; width: 120px; height: 120px">
              <svg width="120" height="120" viewBox="0 0 120 120" style="position: absolute; inset: 0; animation: spin 2.4s linear infinite">
                <circle cx="60" cy="60" r="48" fill="none" stroke="#e8763c" stroke-width="4" stroke-linecap="round" stroke-dasharray="24 20" />
              </svg>
              <div class="float" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center">
                <Doodles type="blob" :size="68" />
              </div>
            </div>
            <div class="hand" style="font-size: 25px; white-space: nowrap">생각을 펼치는 중</div>
            <div :key="msg" class="screen-anim" style="font-size: 15px; color: var(--ink-soft); font-weight: 600; white-space: nowrap">
              {{ LOADING_MSGS[Math.min(msg, LOADING_MSGS.length - 1)] }}
            </div>
          </div>
        </SketchBox>

        <!-- 결과 -->
        <div v-else class="screen-anim">
          <!-- 결과 전체 박스 -->
          <div style="border: 2.5px solid var(--line); border-radius: 22px; background: var(--paper); padding: 24px 20px 28px; margin-top: 8px; display: flex; flex-direction: column; position: relative; width: 100%; overflow: hidden">
            <!-- 내가 던진 생각 -->
            <div style="box-shadow: rgba(63,55,44,0.28) 4px 5px 0; border-radius: 18px">
              <SketchBox fill="var(--card)" :radius="22" filter="wobC" :sw="2.8">
                <div style="padding: 18px 20px">
                  <div class="hand" style="font-size: 18px; margin-bottom: 10px; color: var(--ink-soft)">내가 던진 생각</div>
                  <p style="font-size: 16px; line-height: 1.9; margin: 0 0 12px; font-weight: 500; color: #2f2920">
                    <template v-for="(s, i) in SEGMENTS" :key="i">
                      <span v-if="!s.type">{{ s.t }}</span>
                      <span
                        v-else
                        :style="{
                          background: NODE_TYPES[s.type].soft, borderRadius: '6px', padding: '2px 4px',
                          borderBottom: `2.5px solid ${NODE_TYPES[s.type].color}`,
                        }"
                      >{{ s.t }}</span>
                    </template>
                  </p>
                  <SketchBox fill="#fff3d6" :radius="14" filter="wobD" :sw="2">
                    <div style="padding: 11px 14px">
                      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 6px">
                        <span v-for="(c, t) in counts" :key="t" class="dotchip" style="font-weight: 700">
                          <span :style="{ width: '10px', height: '10px', borderRadius: '50%', background: NODE_TYPES[t].color }" />
                          <span style="font-size: 12.5px">{{ NODE_TYPES[t].ko }} {{ c }}</span>
                        </span>
                      </div>
                      <p style="font-size: 13.5px; line-height: 1.6; margin: 0; font-weight: 600; color: #7a5a1e">
                        '읽씹'이라는 <b>사실 하나</b>에 해석 2개·감정 2개·걱정 1개가 매달려 있었어요.
                      </p>
                    </div>
                  </SketchBox>
                </div>
              </SketchBox>
            </div>

            <!-- 사고 흐름 -->
            <div style="margin-top: 20px">
              <div style="margin-bottom: 16px">
                <span class="hand" style="font-size: 23px; white-space: nowrap">사고 흐름</span>
                <div style="font-size: 12px; color: var(--ink-soft); font-weight: 600; margin-top: 2px; margin-bottom: 12px">Node-Relation 연결 구조 · 노드를 누르면 자세히 볼 수 있어요</div>
              </div>
              <MindMapTree @node="popNode = $event" />
            </div>
          </div>

          <!-- 흐름 이어가기 채팅 -->
          <ResultChat :guest="guest" />
        </div>
      </div>

      <!-- 하단 입력창 (직선 외곽 박스) -->
      <div v-if="phase === 'input' || phase === 'questions'" style="flex-shrink: 0; padding-bottom: 8px">
        <div style="background: #fffaf0; border: 2.5px solid rgb(63,55,44); border-radius: 20px; box-shadow: 4px 5px 0 rgba(63,55,44,0.22); padding: 12px; margin-top: 4px">
          <div style="padding: 0 4px 2px">
            <textarea
              v-model="text"
              :disabled="phase === 'questions'"
              placeholder="앞뒤 안 맞아도, 문장이 안 돼도 괜찮아요. 엉킨 그대로 적어주세요…"
              style="width: 100%; min-height: 44px; border: none; outline: none; resize: vertical; background: transparent; font-size: 15.5px; line-height: 1.65; color: #3f372c; font-weight: 500; font-family: var(--body); display: block"
            />
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px">
              <button class="tap" style="border: none; background: none; cursor: pointer; display: flex; align-items: center; gap: 6px; color: var(--ink-soft)" @click="text = DUMP_TEXT">
                <Doodles type="pencil" :size="16" color="#e8763c" />
                <span class="hand" style="font-size: 15px; white-space: nowrap">예시로 채우기</span>
              </button>
              <span :style="{ fontSize: '13px', fontWeight: 700, color: valid ? '#5aa860' : '#b8a98c' }">{{ text.trim().length }}자 {{ valid ? '✓' : '· 최소 6자' }}</span>
            </div>
            <div style="margin-top: 12px">
              <SketchButton
                full
                :fill="valid ? '#e8763c' : '#e8d8b8'"
                :color="valid ? '#fff' : '#a59a84'"
                stroke="#3f372c" filter="wobB" :disabled="!valid"
                @click="submit"
              >
                AI한테 흘려보내기 →
              </SketchButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 모달들 -->
    <QuestionsModal v-if="phase === 'questions'" @done="phase = 'loading'" />
    <NodePopupModal v-if="popNode" :node="popNode" @close="popNode = null" />
  </div>
</template>
