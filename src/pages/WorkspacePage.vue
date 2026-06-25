<script setup>
// 새로 쓰기 — 하단 입력창 + 상단 결과 (단계: input → questions → loading → result)
import { ref, computed, watch, onUnmounted } from "vue";
import SketchBox from "../components/SketchBox.vue";
import SketchButton from "../components/SketchButton.vue";
import ScatterBg from "../components/ScatterBg.vue";
import Doodles from "../components/Doodles.vue";
import mainPen2 from "../assets/MSJ-character/mainPen2.png";
import mainPen from "../assets/MSJ-character/mainPen.png";
import iconSun from "../assets/MSJ-icon/sun.png";
import iconCloud from "../assets/MSJ-icon/cloud.png";
import iconStar from "../assets/MSJ-icon/stars.png";
import iconHeart from "../assets/MSJ-icon/heart.png";
import iconCrown from "../assets/MSJ-icon/crown.png";
import iconFlower from "../assets/MSJ-icon/flower.png";
import iconSparkle from "../assets/MSJ-icon/sparkle.png";
import iconCat from "../assets/MSJ-icon/cat.png";
import iconButterfly from "../assets/MSJ-icon/butterfly.png";
import iconRainbow from "../assets/MSJ-icon/rainbow.png";
import iconCandy from "../assets/MSJ-icon/candy.png";
import iconMusic from "../assets/MSJ-icon/music.png";
import iconWatermelon from "../assets/MSJ-icon/watermelon.png";
import QuestionsModal from "../components/QuestionsModal.vue";
import { analyzeFlow, askFlowQuestion, saveFlow } from "../api/flow";
import { DUMP_TEXT, NODE_TYPES, NODE_HINTS, LOADING_MSGS } from "../data/demo.js";
import luckyAnger from "../assets/MSJ-lucky/anger-luck.png";
import luckyDisgust from "../assets/MSJ-lucky/disgust-luck.png";
import luckyFear from "../assets/MSJ-lucky/fear-luck.png";
import luckyJoy from "../assets/MSJ-lucky/joy-luck.png";
import luckySadness from "../assets/MSJ-lucky/sadness-luck.png";
import luckySurprised from "../assets/MSJ-lucky/surprised-luck.png";

const LUCKY_BY_EMOTION = {
  joy: luckyJoy,
  sadness: luckySadness,
  anger: luckyAnger,
  fear: luckyFear,
  disgust: luckyDisgust,
  surprise: luckySurprised,
};
const LUCKY_FALLBACK = [luckyJoy, luckySadness, luckyAnger, luckyFear, luckyDisgust, luckySurprised];
function luckyImage(emotion) {
  const key = String(emotion || "").toLowerCase();
  return LUCKY_BY_EMOTION[key] || LUCKY_FALLBACK[0];
}

const MAX_QUESTION_COUNT = 5;

const analysis = ref({
  title: "",
  summary: "",
  actionSuggestion: "",
  emotionCategory: "",
  segments: [],
  relations: [],
});

const currentQuestion = ref(null);
const qaHistory = ref([]);
const questionIndex = ref(0);
const savedFlowId = ref(null);
const errorMessage = ref("");

const emit = defineEmits(["end"]);

const props = defineProps({
  guest: Boolean,
  initialText: { type: String, default: "" }, // 사이드바 빠른 던지기에서 넘어온 텍스트
});

const text = ref(props.initialText);
const phase = ref("input"); // input | questions | loading | result
const msg = ref(0);
const popNode = ref(null);

const WS_GRAPH_NODES = [
  { x: 8, y: 26, text: "친구가 답장 안 했다", type: "fact", hero: true },
  { x: 8, y: 116, text: "자격증 시험이 며칠 안 남음", type: "fact" },
  { x: 8, y: 206, text: "가족이 시간이 되는 것처럼 말함", type: "fact" },
  { x: 256, y: 62, text: "나를 무시하는 것 같다", type: "interpretation" },
  { x: 256, y: 158, text: "내 결정이 안 중요한 듯", type: "interpretation" },
  { x: 458, y: 104, text: "다 짜증난다", type: "emotion" },
  { x: 500, y: 208, text: "10분 뒤 다시 확인", type: "action" },
];
const WS_LEGEND = [
  { ko: "사실", color: NODE_TYPES.fact.color },
  { ko: "해석", color: NODE_TYPES.interpretation.color },
  { ko: "감정", color: NODE_TYPES.emotion.color },
  { ko: "걱정", color: NODE_TYPES.worry.color },
  { ko: "행동", color: NODE_TYPES.action.color },
];

const valid = computed(() => text.value.trim().length >= 6);

const resultSegments = computed(() => {
  const segments = analysis.value.segments ?? [];

  if (!segments.length) {
    return [{ content: text.value, type: null }];
  }

  return segments.map((segment) => ({
    ...segment,
    type: normalizeType(segment.type),
  }));
});

const counts = computed(() => {
  const c = {};

  resultSegments.value.forEach((segment) => {
    if (!segment.type) return;
    c[segment.type] = (c[segment.type] || 0) + 1;
  });

  return c;
});

const summaryText = computed(() => {
  const entries = Object.entries(counts.value);

  if (!entries.length) {
    return "분석 결과를 확인했어요.";
  }

  return `분석 결과 ${entries.map(([type, count]) => `${NODE_TYPES[type]?.ko ?? type} ${count}개`).join(" · ")}가 보였어요.`;
});

const graphNodes = computed(() => {
  const positions = [
    { x: 8, y: 26 },
    { x: 8, y: 116 },
    { x: 8, y: 206 },
    { x: 256, y: 62 },
    { x: 256, y: 158 },
    { x: 458, y: 104 },
    { x: 500, y: 208 },
  ];

  return resultSegments.value
    .filter((segment) => segment.type)
    .slice(0, positions.length)
    .map((segment, index) => ({
      ...positions[index],
      text: segment.content,
      type: segment.type,
      hero: index === 0,
    }));
});

const SCATTER = [
  // 상단
  { src: iconSun, size: 124, x: "5%", y: "3%", rot: -8, op: 0.9 },
  { src: iconCrown, size: 84, x: "42%", y: "2%", rot: 5, op: 0.8 },
  { src: iconCloud, size: 164, x: "60%", y: "2%", rot: 0, op: 0.85 },
  { src: iconStar, size: 94, x: "80%", y: "8%", rot: 12, op: 0.85 },
  // 중상단
  { src: iconHeart, size: 78, x: "10%", y: "18%", rot: -10, op: 0.8 },
  { src: iconCat, size: 92, x: "72%", y: "16%", rot: -6, op: 0.8 },
  { src: iconSparkle, size: 70, x: "30%", y: "22%", rot: 0, op: 0.75 },
  // 중단
  { src: iconFlower, size: 90, x: "86%", y: "38%", rot: 6, op: 0.8 },
  { src: iconMusic, size: 84, x: "4%", y: "42%", rot: 5, op: 0.75 },
  { src: iconCandy, size: 80, x: "55%", y: "44%", rot: -14, op: 0.8 },
  // 중하단
  { src: iconButterfly, size: 106, x: "74%", y: "58%", rot: 8, op: 0.8 },
  { src: iconRainbow, size: 134, x: "12%", y: "62%", rot: -4, op: 0.8 },
  { src: iconWatermelon, size: 90, x: "88%", y: "68%", rot: -8, op: 0.8 },
  // 하단
  { src: iconSun, size: 80, x: "45%", y: "76%", rot: 10, op: 0.75 },
  { src: iconStar, size: 72, x: "6%", y: "82%", rot: -8, op: 0.75 },
  { src: iconHeart, size: 66, x: "78%", y: "84%", rot: 12, op: 0.75 },
  { src: iconCloud, size: 110, x: "28%", y: "90%", rot: 0, op: 0.7 },
];

let loadIv;

watch(phase, (p) => {
  clearInterval(loadIv);

  if (p !== "loading") return;

  msg.value = 0;
  loadIv = setInterval(() => {
    msg.value = (msg.value + 1) % LOADING_MSGS.length;
  }, 700);
});

onUnmounted(() => {
  clearInterval(loadIv);
});

async function submit() {
  if (!valid.value) return;

  const dumpText = text.value.trim();

  analysis.value = {
    title: "",
    summary: "",
    actionSuggestion: "",
    emotionCategory: "",
    segments: [],
    relations: [],
  };
  currentQuestion.value = null;
  qaHistory.value = [];
  questionIndex.value = 0;
  savedFlowId.value = null;
  errorMessage.value = "";
  popNode.value = null;

  phase.value = "loading";

  try {
    const { data } = await analyzeFlow({ dumpText });

    analysis.value = {
      title: data.title ?? makeTitle(dumpText),
      summary: data.summary ?? makeSummary(dumpText),
      actionSuggestion: data.actionSuggestion ?? "지금 가장 부담되는 부분 하나만 골라 작게 시작해보세요.",
      emotionCategory: data.emotionCategory ?? "sadness",
      coreTrigger: data.coreTrigger ?? "",
      coreTriggerRatio: data.coreTriggerRatio ?? 0,
      luckyMessage: data.luckyMessage ?? "",
      segments: data.segments ?? [],
      relations: data.relations ?? [],
      question: data.question ?? null,
      sessionComplete: data.sessionComplete ?? false,
    };

    currentQuestion.value = data.question ?? null;

    if (data.sessionComplete || !currentQuestion.value) {
      await finishFlow();
      return;
    }

    phase.value = "questions";
  } catch (error) {
    console.error(error);
    errorMessage.value = "분석 중 오류가 발생했어요. 백엔드 서버와 AI API 설정을 확인해 주세요.";
    phase.value = "input";
  }
}
async function handleAnswer(answer) {
  if (!currentQuestion.value) return;

  qaHistory.value.push({
    question: currentQuestion.value.text,
    answer,
  });

  questionIndex.value = qaHistory.value.length;

  phase.value = "loading";

  try {
    const { data } = await askFlowQuestion({
      dumpText: text.value.trim(),
      segments: analysis.value.segments,
      previousQA: qaHistory.value,
      round: qaHistory.value.length,
    });

    currentQuestion.value = data.question ?? null;
    analysis.value.sessionComplete = data.sessionComplete ?? analysis.value.sessionComplete;

    if (data.sessionComplete || !currentQuestion.value) {
      await finishFlow();
      return;
    }

    phase.value = "questions";
  } catch (error) {
    console.error(error);
    errorMessage.value = "다음 질문을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
    phase.value = "questions";
  }
}
async function finishFlow() {
  currentQuestion.value = null;

  if (!props.guest) {
    try {
      const { data } = await saveFlow({
        dumpText: text.value.trim(),
        title: analysis.value.title,
        summary: analysis.value.summary,
        actionSuggestion: analysis.value.actionSuggestion,
        emotionCategory: analysis.value.emotionCategory,
        coreTrigger: analysis.value.coreTrigger,
        coreTriggerRatio: analysis.value.coreTriggerRatio,
        luckyMessage: analysis.value.luckyMessage,
        segments: analysis.value.segments,
        relations: analysis.value.relations,
        qaHistory: qaHistory.value,
        sessionComplete: analysis.value.sessionComplete,
      });
      savedFlowId.value = data.flowId ?? null;
    } catch (error) {
      console.error(error);
      errorMessage.value = "분석은 완료됐지만 저장에 실패했어요. 로그인 상태와 토큰을 확인해 주세요.";
    }
  }

  phase.value = "result";
  emit("end");
}
function resetWorkspace() {
  text.value = "";
  phase.value = "input";
  msg.value = 0;
  popNode.value = null;
  analysis.value = {
    title: "",
    summary: "",
    actionSuggestion: "",
    emotionCategory: "",
    segments: [],
    relations: [],
  };
  currentQuestion.value = null;
  qaHistory.value = [];
  questionIndex.value = 0;
  savedFlowId.value = null;
  errorMessage.value = "";
}
const normalizeType = (type) => {
  return type === "action_intent" ? "action" : type;
};

function makeTitle(raw) {
  const clean = raw.trim().replace(/\s+/g, " ");
  return clean.length > 24 ? clean.slice(0, 24) + "..." : clean || "제목 없는 기록";
}

function makeSummary(raw) {
  const clean = raw.trim().replace(/\s+/g, " ");
  return clean.length > 70 ? clean.slice(0, 70) + "..." : clean;
}
</script>

<template>
  <div class="screen-anim" style="position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden">
    <!-- 뷰포트 전체에 퍼지는 scatter -->
    <div style="position: fixed; top: 132px; left: 0; right: 0; bottom: 0; overflow: hidden; pointer-events: none; z-index: 0">
      <ScatterBg :items="SCATTER" />
    </div>

    <div style="position: relative; z-index: 1; flex: 1; min-height: 0; display: flex; flex-direction: column; width: 100%; max-width: 1120px; margin: 0 auto; padding: 28px 44px 20px; box-sizing: border-box">
      <div style="position: relative; z-index: 1; margin-bottom: 6px; flex-shrink: 0">
        <h1 class="hand" style="font-size: clamp(32px, 3.6vw, 44px); margin: 0; line-height: 1">새로 쓰기</h1>
      </div>

      <!-- 결과 영역 -->
      <div style="flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; justify-content: center; padding-bottom: 16px">
        <!-- 대기 (실선 박스) -->
        <div
          v-if="phase === 'input' || phase === 'questions'"
          style="position: relative; border-radius: 22px; min-height: 360px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 40px"
        >
          <div style="position: absolute; inset: 0; border: 2.5px solid var(--line); border-radius: 22px; background: #fffaf055; filter: url(#wobC)" />
          <div style="position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center">
            <div class="float"><img :src="mainPen2" width="110" height="110" style="display: block; object-fit: contain" /></div>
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
                <img :src="mainPen" width="68" height="68" style="display: block; object-fit: contain" />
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
          <div
            style="
              border: 2.5px solid var(--line);
              border-radius: 22px;
              background: var(--paper);
              padding: 24px 20px 28px;
              margin-top: 8px;
              display: flex;
              flex-direction: column;
              position: relative;
              width: 100%;
              overflow: hidden;
            "
          >
            <!-- 내가 던진 생각 -->
            <div style="box-shadow: rgba(63, 55, 44, 0.28) 4px 5px 0; border-radius: 18px">
              <SketchBox fill="var(--card)" :radius="22" filter="wobC" :sw="2.8">
                <div style="padding: 18px 20px">
                  <div class="hand" style="font-size: 18px; margin-bottom: 10px; color: var(--ink-soft)">내가 던진 생각</div>
                  <p style="font-size: 16px; line-height: 1.9; margin: 0 0 12px; font-weight: 500; color: #2f2920">
                    <template v-for="(s, i) in resultSegments" :key="s.id ?? i">
                      <span v-if="!s.type">{{ s.content }}</span>
                      <span
                        v-else
                        :style="{
                          background: NODE_TYPES[s.type].soft,
                          borderRadius: '6px',
                          padding: '2px 4px',
                          borderBottom: `2.5px solid ${NODE_TYPES[s.type].color}`,
                        }"
                      >
                        {{ s.content }}
                      </span>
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
                      <p style="font-size: 13.5px; line-height: 1.6; margin: 0; font-weight: 600; color: #7a5a1e">'{{ summaryText }}</p>
                    </div>
                  </SketchBox>
                </div>
              </SketchBox>
            </div>

            <!-- 사고 흐름 -->
            <div style="margin-top: 20px; position: relative">
              <SketchBox fill="var(--card)" :radius="22" filter="wobA" :sw="2.8">
                <div style="padding: 18px 20px">
                  <div class="hand" style="font-size: 23px; white-space: nowrap; margin-bottom: 2px">사고 흐름</div>
                  <div style="font-size: 12px; color: var(--ink-soft); font-weight: 600; margin-bottom: 12px">Node-Relation 연결 구조 · 노드를 누르면 자세히 볼 수 있어요</div>
                  <div style="display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 14px">
                    <span v-for="l in WS_LEGEND" :key="l.ko" class="dotchip" style="font-weight: 600">
                      <span style="width: 11px; height: 11px; border-radius: 50%; display: inline-block; flex-shrink: 0" :style="{ background: l.color }" />
                      <span style="font-size: 13px">{{ l.ko }}</span>
                    </span>
                  </div>
                  <div style="overflow-x: auto">
                    <div style="position: relative; width: 640px; height: 270px">
                      <svg width="640" height="270" viewBox="0 0 640 270" fill="none" style="position: absolute; inset: 0">
                        <path d="M160 44 C 205 44, 212 76, 254 76" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                        <path d="M160 48 C 215 64, 200 160, 254 172" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                        <path d="M175 220 C 215 216, 218 186, 254 178" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                        <path d="M180 132 C 330 138, 390 122, 456 120" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                        <path d="M398 78 C 430 82, 440 100, 456 114" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                        <path d="M520 134 C 530 168, 520 192, 540 206" stroke="#b8a98c" stroke-width="2" stroke-linecap="round" />
                        <text x="196" y="38" class="ws-edge-label hand">해석유형</text>
                        <text x="186" y="110" class="ws-edge-label hand">해석유형</text>
                        <text x="208" y="200" class="ws-edge-label hand">해석유형</text>
                        <text x="310" y="125" class="ws-edge-label hand">감정유형</text>
                        <text x="416" y="88" class="ws-edge-label hand">감정유형</text>
                        <text x="532" y="176" class="ws-edge-label hand">행동의도</text>
                      </svg>
                      <button
                        v-for="(n, i) in graphNodes"
                        :key="i"
                        class="tap ws-gnode"
                        :class="{ hero: n.hero }"
                        :style="{
                          left: n.x + 'px',
                          top: n.y + 'px',
                          background: NODE_TYPES[n.type].soft,
                          borderColor: NODE_TYPES[n.type].color,
                        }"
                        @click="popNode = n"
                      >
                        {{ n.text }}
                      </button>
                    </div>
                  </div>
                </div>
              </SketchBox>
              <!-- 노드 클릭 시 박스 내부 오버레이 -->
              <div
                v-if="popNode"
                style="position: absolute; inset: 0; z-index: 10; background: rgba(28, 22, 16, 0.75); border-radius: 22px; display: flex; align-items: center; justify-content: center; padding: 20px"
                @click="popNode = null"
              >
                <div style="width: 100%; max-width: 400px; animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both" @click.stop>
                  <SketchBox fill="var(--card)" :stroke="NODE_TYPES[popNode.type].color" :radius="20" filter="wobC" :sw="3">
                    <div style="padding: 22px 22px 24px">
                      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px">
                        <span :style="{ width: '16px', height: '16px', borderRadius: '50%', background: NODE_TYPES[popNode.type].color, flexShrink: 0 }" />
                        <span class="hand" :style="{ fontSize: '22px', color: NODE_TYPES[popNode.type].color }">{{ NODE_TYPES[popNode.type].ko }}</span>
                      </div>
                      <p style="font-size: 17px; line-height: 1.5; font-weight: 600; margin: 0 0 14px">{{ popNode.text }}</p>
                      <div style="border-top: 2px dashed var(--line); padding-top: 12px">
                        <p style="font-size: 13.5px; line-height: 1.65; margin: 0; color: var(--ink-soft); font-weight: 500">{{ NODE_HINTS[popNode.type] }}</p>
                      </div>
                      <div style="margin-top: 16px">
                        <button
                          class="tap"
                          :style="{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '12px',
                            border: 'none',
                            background: NODE_TYPES[popNode.type].soft,
                            fontWeight: 700,
                            fontSize: '15px',
                            cursor: 'pointer',
                            color: 'var(--ink)',
                          }"
                          @click="popNode = null"
                        >
                          닫기
                        </button>
                      </div>
                    </div>
                  </SketchBox>
                </div>
              </div>
            </div>

            <!-- 부적 카드 -->
            <div v-if="analysis.luckyMessage" style="margin-top: 20px">
              <SketchBox fill="#fff3d6" :radius="22" filter="wobB" :sw="2.8">
                <div style="padding: 18px 20px; display: flex; gap: 18px; align-items: center">
                  <img
                    :src="luckyImage(analysis.emotionCategory)"
                    alt="부적"
                    style="width: 72px; height: 72px; object-fit: contain; flex-shrink: 0"
                  />
                  <div>
                    <div class="hand" style="font-size: 19px; margin-bottom: 6px; color: #7a5a1e">오늘의 부적</div>
                    <p style="font-size: 14px; line-height: 1.7; margin: 0; font-weight: 600; color: #3f372c">{{ analysis.luckyMessage }}</p>
                  </div>
                </div>
              </SketchBox>
            </div>

            <!-- 대화 종료하기 버튼 -->
            <div style="display: flex; justify-content: flex-end; margin-top: 16px">
              <SketchButton fill="#e8763c" stroke="#3f372c" color="#fff" :radius="14" :sw="2.2" filter="wobB" @click="resetWorkspace">대화 종료하기</SketchButton>
              <p v-if="errorMessage" style="margin: 10px 2px 0; color: #e2553e; font-size: 13px; font-weight: 700">
                {{ errorMessage }}
              </p>
            </div>
          </div>
          <!-- 결과 전체 박스 닫힘 -->

        </div>
      </div>

      <!-- 하단 입력창 (직선 외곽 박스) -->
      <div v-if="phase === 'input' || phase === 'questions'" style="flex-shrink: 0; padding-bottom: 8px">
        <div style="background: #fffaf0; border: 2.5px solid rgb(63, 55, 44); border-radius: 20px; box-shadow: 4px 5px 0 rgba(63, 55, 44, 0.22); padding: 12px; margin-top: 4px">
          <div style="padding: 0 4px 2px">
            <textarea
              v-model="text"
              :disabled="phase === 'questions'"
              placeholder="앞뒤 안 맞아도, 문장이 안 돼도 괜찮아요. 엉킨 그대로 적어주세요…"
              style="
                width: 100%;
                min-height: 44px;
                border: none;
                outline: none;
                resize: vertical;
                background: transparent;
                font-size: 15.5px;
                line-height: 1.65;
                color: #3f372c;
                font-weight: 500;
                font-family: var(--body);
                display: block;
              "
            />
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px">
              <button class="tap" style="border: none; background: none; cursor: pointer; display: flex; align-items: center; gap: 6px; color: var(--ink-soft)" @click="text = DUMP_TEXT">
                <Doodles type="pencil" :size="16" color="#e8763c" />
                <span class="hand" style="font-size: 15px; white-space: nowrap">예시로 채우기</span>
              </button>
              <span :style="{ fontSize: '13px', fontWeight: 700, color: valid ? '#5aa860' : '#b8a98c' }">{{ text.trim().length }}자 {{ valid ? "✓" : "· 최소 6자" }}</span>
            </div>
            <div style="margin-top: 12px">
              <SketchButton full :fill="valid ? '#e8763c' : '#e8d8b8'" :color="valid ? '#fff' : '#a59a84'" stroke="#3f372c" filter="wobB" :disabled="!valid" @click="submit">
                AI한테 흘려보내기 →
              </SketchButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 모달들 -->
    <QuestionsModal v-if="phase === 'questions' && currentQuestion" :question="currentQuestion" :index="questionIndex" :max="MAX_QUESTION_COUNT" @answer="handleAnswer" />
  </div>
</template>

<style scoped>
.ws-node-overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  background: rgba(28, 22, 16, 0.72);
  border-radius: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.ws-gnode {
  position: absolute;
  max-width: 170px;
  padding: 7px 11px;
  border-radius: 10px;
  border: 2px solid;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  color: #2f2920;
  cursor: pointer;
  background: none;
}
.ws-gnode.hero {
  border-width: 2.6px;
  box-shadow: 3px 3px 0 rgba(63, 55, 44, 0.18);
}
.ws-edge-label {
  font-size: 12px;
  fill: var(--ink-soft);
}
</style>
