<script setup>
// 내 기록 — 오늘의 기분 + 이만큼만 해볼까요(체크 토글) + 내 낙서장
import { fetchFlows } from "../api/flow";
import { ref, computed, onMounted, watch } from "vue";
import SketchBox from "../components/SketchBox.vue";
import Doodles from "../components/Doodles.vue";
import ActionIcon from "../components/ActionIcon.vue";
import MiniCard from "../components/MiniCard.vue";
import ScatterBg from "../components/ScatterBg.vue";
import { ACTIONS } from "../data/demo.js";
import charSadness from "../assets/MSJ-character/sadness.png";
import charPen from "../assets/MSJ-character/mainPen.png";
import charJoy from "../assets/MSJ-character/joy.png";
import charAnger from "../assets/MSJ-character/anger.png";
import charFear from "../assets/MSJ-character/fear.png";
import charDisgust from "../assets/MSJ-character/dusgust.png";
import charSurprised from "../assets/MSJ-character/suprised.png";

const moodChar = {
  sadness: charSadness,
  joy: charJoy,
  anger: charAnger,
  fear: charFear,
  disgust: charDisgust,
  surprise: charSurprised,
};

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

const SCATTER = [
  { src: iconButterfly, size: 124, x: "5%", y: "3%", rot: -8, op: 0.9 },
  { src: iconCrown, size: 84, x: "42%", y: "2%", rot: 5, op: 0.8 },
  { src: iconRainbow, size: 164, x: "60%", y: "2%", rot: 0, op: 0.85 },
  { src: iconCat, size: 94, x: "80%", y: "8%", rot: 12, op: 0.85 },
  { src: iconCandy, size: 78, x: "10%", y: "18%", rot: -10, op: 0.8 },
  { src: iconWatermelon, size: 92, x: "72%", y: "16%", rot: -6, op: 0.8 },
  { src: iconStar, size: 70, x: "30%", y: "22%", rot: 0, op: 0.75 },
  { src: iconFlower, size: 90, x: "86%", y: "38%", rot: 6, op: 0.8 },
  { src: iconSun, size: 84, x: "4%", y: "42%", rot: 5, op: 0.75 },
  { src: iconHeart, size: 80, x: "55%", y: "44%", rot: -14, op: 0.8 },
  { src: iconSparkle, size: 106, x: "74%", y: "58%", rot: 8, op: 0.8 },
  { src: iconMusic, size: 134, x: "12%", y: "62%", rot: -4, op: 0.8 },
  { src: iconCandy, size: 90, x: "88%", y: "68%", rot: -8, op: 0.8 },
  { src: iconButterfly, size: 80, x: "45%", y: "76%", rot: 10, op: 0.75 },
  { src: iconCrown, size: 72, x: "6%", y: "82%", rot: -8, op: 0.75 },
  { src: iconRainbow, size: 66, x: "78%", y: "84%", rot: 12, op: 0.75 },
  { src: iconWatermelon, size: 110, x: "28%", y: "90%", rot: 0, op: 0.7 },
];

const props = defineProps({
  cards: { type: Array, default: () => [] },
});
const emit = defineEmits(["open-card"]);
function openRecordCard(card) {
  console.log("카드 클릭됨:", card);
  emit("open-card", card);
}
const tab = ref("all");
const searchKeyword = ref("");
const selectedEmotion = ref("");
function formatDate(value) {
  if (!value) return "";
  return value.slice(0, 10).replaceAll("-", ".");
}

function toCard(flow) {
  const emotion = flow.emotionCategory;

  return {
    id: flow.id,
    flowId: flow.id,
    date: formatDate(flow.createdAt),
    tags: emotion ? [`#${EMOTION_LABELS[emotion] ?? "감정"}`] : ["#감정없음"],
    oneLine: flow.title || "제목 없는 기록",
    remember: flow.summary || "요약이 없는 기록이에요.",

    emotionCategory: emotion || null,
    emotionImage: emotion ? moodChar[emotion] : charSadness,

    mood: "emotion",

    coreTrigger: flow.coreTrigger,
    coreTriggerRatio: flow.coreTriggerRatio,
    luckyMessage: flow.luckyMessage,
    bookmarked: flow.bookmarked ?? false,
  };
}
async function loadFlows(page = 1) {
  loading.value = true;
  errorMessage.value = "";

  try {
    const keywordText = searchKeyword.value.trim();
    const emotionFromKeyword = getEmotionCategoryFromKeyword(keywordText);

    const emotionCategory = selectedEmotion.value || emotionFromKeyword;
    const keyword = emotionFromKeyword ? "" : keywordText;

    const { data } = await fetchFlows({
      page: page - 1, // API는 0-based
      size: PAGE_SIZE,
      keyword,
      emotionCategory,
      bookmarked: tab.value === "book" ? true : null,
    });

    flowCards.value = (data.items ?? []).map(toCard);
    totalCount.value = data.totalCount ?? data.total ?? data.totalElements ?? flowCards.value.length;
    currentPage.value = page;
    if (totalCount.value === 0) displayActions.value = null;
  } catch (error) {
    console.error("fetchFlows error:", error);
    errorMessage.value = "기록 목록을 불러오지 못했어요. 로그인 상태와 백엔드 서버를 확인해 주세요.";
    flowCards.value = [];
  } finally {
    loading.value = false;
  }
}
onMounted(async () => {
  loadFlows(1);
  try {
    const { data } = await fetchFlows({ page: 0, size: 1 });
    latestMood.value = data.items?.[0]?.emotionCategory || null;
  } catch {}
});
/* 최신 추천 액션 — 카드 상세 또는 새로 쓰기 완료 시 저장됨 */
function buildDisplayActions() {
  try {
    const saved = localStorage.getItem('msj-latest-recommendations');
    if (saved) {
      const recs = JSON.parse(saved);
      if (recs.length) {
        return recs.slice(0, 3).map((r, i) => ({
          icon: i === 0 ? 'send' : i === 1 ? 'list' : 'timer',
          title: r.title ?? r.name ?? String(r),
          desc: r.description ?? r.desc ?? '최근 분석에서 제안된 행동이에요.',
          isLatest: true,
        }));
      }
    }
    const latest = localStorage.getItem('msj-latest-action');
    if (latest) {
      return [{ icon: 'send', title: latest, desc: '최근 분석에서 제안된 행동이에요.', isLatest: true }, ...ACTIONS.slice(0, 2)];
    }
  } catch {}
  return null;
}
const displayActions = ref(buildDisplayActions());

/* 액션 체크 토글 — localStorage 유지, 완료 항목 맨 아래로 */
const checkKey = (a) => "mssj-check-" + a.title.substring(0, 30);
const checked = ref((displayActions.value ?? []).map((a) => localStorage.getItem(checkKey(a)) === "1"));

function toggle(i) {
  checked.value[i] = !checked.value[i];
  localStorage.setItem(checkKey((displayActions.value ?? [])[i] ?? {}), checked.value[i] ? "1" : "0");
}

const sortedActions = computed(() => {
  const items = (displayActions.value ?? []).map((a, i) => ({ ...a, i }));
  return [...items.filter((x) => !checked.value[x.i]), ...items.filter((x) => checked.value[x.i])];
});

const ACT_FILTERS = ["wobA", "wobB", "wobC"];

const flowCards = ref([]);
const loading = ref(false);
const errorMessage = ref("");
const latestMood = ref(null);

const todayMood = computed(() => latestMood.value);

function changeTab(nextTab) {
  tab.value = nextTab;
  loadFlows(1);
}
function searchFlows() {
  loadFlows(1);
}

function clearSearch() {
  searchKeyword.value = "";
  selectedEmotion.value = "";
  loadFlows(1);
}
const EMOTION_LABELS = {
  anger: "분노",
  disgust: "혐오",
  fear: "불안",
  joy: "행복",
  sadness: "슬픔",
  surprise: "놀람",
};
const EMOTION_SEARCH_MAP = {
  "#분노": "anger",
  분노: "anger",
  "#혐오": "disgust",
  혐오: "disgust",
  "#불안": "fear",
  불안: "fear",
  "#행복": "joy",
  행복: "joy",
  "#슬픔": "sadness",
  슬픔: "sadness",
  "#놀람": "surprise",
  놀람: "surprise",
};
const EMOTION_FILTERS = [
  { label: "분노", value: "anger" },
  { label: "혐오", value: "disgust" },
  { label: "불안", value: "fear" },
  { label: "행복", value: "joy" },
  { label: "슬픔", value: "sadness" },
  { label: "놀람", value: "surprise" },
];

function getEmotionCategoryFromKeyword(keyword) {
  const trimmed = keyword.trim();
  return EMOTION_SEARCH_MAP[trimmed] ?? null;
}
const filterOpen = ref(false);
function selectEmotionFilter(emotion) {
  selectedEmotion.value = selectedEmotion.value === emotion ? "" : emotion;
  filterOpen.value = false;
  loadFlows(1);
}

const PAGE_SIZE = 8;
const currentPage = ref(1);
const totalCount = ref(0);
const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / PAGE_SIZE)));
</script>

<template>
  <div class="screen-anim" style="position: relative; min-height: calc(100vh - 130px)">
    <ScatterBg :items="SCATTER" full-width />
    <!-- 페이지 제목 -->
    <div style="position: relative; z-index: 1; margin-bottom: 20px">
      <h1 class="hand" style="font-size: clamp(32px, 3.6vw, 44px); margin: 0; line-height: 1; background: var(--card); color: var(--ink); border: 2px solid var(--ink); border-radius: 999px; padding: 4px 22px; display: inline-block">내 기록</h1>
    </div>
    <!-- 상단: 오늘의 기분 (30%) + 이만큼만 해볼까요 (70%) -->
    <SketchBox fill="linear-gradient(to bottom, #fffaf0 56px, transparent 56px), repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(160,130,80,0.25) 27px, rgba(160,130,80,0.25) 28px), #fffaf0" :radius="22" filter="wobC" :sw="2.4" style="margin-bottom: 28px; position: relative; z-index: 1">
    <div class="rec-top" style="padding: 20px 22px; display: flex; gap: 16px; align-items: stretch">
      <!-- 오늘의 기분 -->
      <div style="flex: 0 0 calc(30% - 8px); display: flex; flex-direction: column">
        <div class="hand" style="font-size: 26px; margin-bottom: 4px; padding-left: 2px; line-height: 1.2">오늘의 기분</div>
        <div style="font-size: 14px; color: var(--ink-soft); margin-bottom: 12px; padding-left: 2px; line-height: 1.5; font-weight: 500">오늘 기분이 어때요?</div>
        <SketchBox fill="var(--card)" :radius="20" filter="wobB" :sw="2.4" style="flex: 1; display: flex; flex-direction: column; overflow: hidden">
          <div style="height: 100%; display: flex; align-items: center; justify-content: center; padding: 18px 14px">
            <template v-if="todayMood">
              <img :src="moodChar[todayMood] || charSadness" width="160" height="160" style="display: block; object-fit: contain" />
            </template>
            <template v-else>
              <div style="text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px">
                <img :src="charPen" width="160" height="160" style="display: block; object-fit: contain; opacity: 0.75" />
                <p style="font-size: 12px; color: var(--ink-soft); font-weight: 600; line-height: 1.6; margin: 0">새로 쓰기를 하면<br>오늘의 기분이 여기 나타나요</p>
              </div>
            </template>
          </div>
        </SketchBox>
      </div>

      <!-- 이만큼만 해볼까요? -->
      <div style="flex: 1 1 0">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px">
          <Doodles type="sprout" :size="26" />
          <h2 class="hand" style="font-size: 26px; margin: 0">이만큼만 해볼까요?</h2>
        </div>
        <p style="font-size: 14px; color: var(--ink-soft); font-weight: 600; margin: 0 0 14px">
          머리가 복잡할수록 작게.
          <b style="color: #5aa860">딱 하나만</b>
          골라도 충분해요.
        </p>
        <SketchBox v-if="!displayActions" fill="var(--card)" :radius="18" filter="wobB" :sw="2">
          <div style="display: flex; align-items: center; justify-content: center; padding: 18px 14px">
            <div style="text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px">
              <img :src="charPen" width="160" height="160" style="display: block; object-fit: contain; opacity: 0.75" />
              <p style="font-size: 12px; color: var(--ink-soft); font-weight: 600; line-height: 1.6; margin: 0">새로 쓰기를 하면<br>맞춤 행동 추천이 여기 나타나요</p>
            </div>
          </div>
        </SketchBox>
        <div v-else style="display: flex; flex-direction: column; gap: 12px">
          <button
            v-for="a in sortedActions"
            :key="a.i"
            class="tap act-check"
            :data-checked="checked[a.i] ? '1' : '0'"
            style="all: unset; cursor: pointer; display: block; width: 100%; transition: opacity 0.12s"
            @click="toggle(a.i)"
          >
            <SketchBox fill="var(--card)" :radius="16" :filter="ACT_FILTERS[a.i]" :sw="2.4">
              <div style="padding: 13px 15px; display: flex; gap: 12px; align-items: center">
                <div style="flex-shrink: 0">
                  <SketchBox fill="#fff7e6" :radius="12" filter="wobD" :sw="2" style="width: 46px; height: 46px">
                    <div style="display: flex; align-items: center; justify-content: center; height: 46px">
                      <ActionIcon :kind="a.icon" color="#e8763c" />
                    </div>
                  </SketchBox>
                </div>
                <div style="flex: 1">
                  <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
                    <p
                      class="hand"
                      :style="{ fontSize: '20px', margin: '0', lineHeight: '1.25', textDecoration: checked[a.i] ? 'line-through' : 'none', color: checked[a.i] ? 'var(--ink-soft)' : 'var(--ink)' }"
                    >
                      {{ a.title }}
                    </p>
                  </div>
                  <p style="font-size: 12.5px; color: var(--ink-soft); margin: 3px 0 0; line-height: 1.5; font-weight: 500">{{ a.desc }}</p>
                </div>
                <span class="mssj-check-icon" :class="{ checked: checked[a.i] }">
                  <svg v-if="checked[a.i]" width="14" height="14" viewBox="0 0 14 14">
                    <polyline points="2,7 6,11 12,3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </div>
            </SketchBox>
          </button>
        </div>
      </div>
    </div>
    </SketchBox>

    <!-- 내 막써장 -->
    <SketchBox fill="#fffaf0" :radius="22" filter="wobC" :sw="2.4" style="margin-top: 8px; position: relative; z-index: 1">
    <div style="padding: 20px 22px 24px">
    <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px">
      <h1 class="hand" style="font-size: clamp(32px, 3.6vw, 44px); margin: 0; line-height: 1">내 막써장</h1>
      <div style="margin-left: auto; display: flex; align-items: center; gap: 12px">
        <button
          v-for="[k, lb] in [
            ['all', '전체'],
            ['book', '북마크'],
          ]"
          :key="k"
          class="tap"
          style="border: none; background: none; cursor: pointer; padding: 0"
          @click="changeTab(k)"
        >
          <SketchBox :fill="tab === k ? '#7a64bf' : 'var(--card)'" :radius="13" filter="wobA" :sw="2.2">
            <div class="hand" :style="{ padding: '7px 18px', fontSize: '17px', color: tab === k ? '#fff' : 'var(--ink-soft)' }">{{ lb }}</div>
          </SketchBox>
        </button>
      </div>
    </div>

    <!-- 타이틀 아래 전체 공책 줄 배경 -->
    <div style="background-image: repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(160,130,80,0.25) 27px, rgba(160,130,80,0.25) 28px); border-radius: 12px; padding: 4px 0 8px">
    <div style="display: flex; align-items: center; justify-content: center; gap: 10px; margin: -22px 0 4px; position: relative; z-index: 2">
      <!-- 검색창 필 -->
      <div style="display: flex; align-items: center; gap: 8px; background: var(--card); border: 2px solid var(--ink); border-radius: 999px; padding: 6px 6px 6px 20px; width: 100%; max-width: 520px; box-sizing: border-box">
        <input
          v-model="searchKeyword"
          class="record-search-input"
          placeholder="제목, 내용, #감정으로 검색해보세요"
          style="border: none; background: transparent; outline: none; flex: 1; font-size: 14px; font-family: inherit; color: var(--ink); min-width: 0"
          @keyup.enter="searchFlows"
        />
        <button v-if="searchKeyword || selectedEmotion" class="record-clear-button tap" style="background: none; border: none; cursor: pointer; font-size: 13px; color: var(--ink-soft); font-weight: 600; padding: 0 4px" @click="clearSearch">✕</button>
        <button class="tap" style="background: var(--ink); color: #fff; border: none; cursor: pointer; border-radius: 999px; padding: 6px 18px; font-size: 14px; font-weight: 700; font-family: inherit; white-space: nowrap" @click="searchFlows">검색</button>
      </div>

      <!-- 감정 필터 원형 버튼 -->
      <div style="position: relative">
        <button
          class="tap"
          :style="{
            width: '40px', height: '40px', borderRadius: '50%',
            border: '2px solid var(--ink)',
            background: selectedEmotion ? 'var(--ink)' : 'var(--card)',
            color: selectedEmotion ? '#fff' : 'var(--ink)',
            cursor: 'pointer', fontSize: '18px', display: 'flex',
            alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }"
          @click="filterOpen = !filterOpen"
        >☰</button>

        <!-- 드롭다운 -->
        <div
          v-if="filterOpen"
          style="position: absolute; top: 50px; right: 0; background: var(--card); border: 2px solid var(--ink); border-radius: 18px; padding: 10px; display: flex; flex-direction: column; gap: 4px; z-index: 100; min-width: 120px; box-shadow: 3px 4px 0 rgba(63,55,44,0.15)"
        >
          <button
            v-for="emotion in EMOTION_FILTERS"
            :key="emotion.value"
            class="tap"
            :style="{
              background: selectedEmotion === emotion.value ? 'var(--ink)' : 'transparent',
              color: selectedEmotion === emotion.value ? '#fff' : 'var(--ink)',
              border: 'none', borderRadius: '999px', padding: '6px 14px',
              fontSize: '14px', fontWeight: 700, cursor: 'pointer',
              textAlign: 'left', fontFamily: 'inherit',
            }"
            @click="selectEmotionFilter(emotion.value)"
          >#{{ emotion.label }}</button>
        </div>
      </div>
    </div>
    <div v-if="loading" style="text-align: center; padding: 48px 0; color: var(--ink-soft); font-weight: 700">기록을 불러오는 중이에요...</div>

    <div v-else-if="errorMessage" style="text-align: center; padding: 48px 0; color: #e2553e; font-weight: 700">
      {{ errorMessage }}
    </div>
    <div v-else-if="flowCards.length" class="cards-grid" style="margin-top: 22px; position: relative; z-index: 1">
      <MiniCard v-for="c in flowCards" :key="c.flowId || c.id" :card="c" clickable @click="openRecordCard(c)" />
    </div>
    <div v-else-if="!flowCards.length && !loading" style="text-align: center; padding: 70px 0; opacity: 0.85">
      <p style="font-size: 16px; color: var(--ink-soft); font-weight: 600">아직 카드가 없어요.</p>
    </div>
    <div style="display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 18px; min-height: 40px">
      <button class="rec-page-btn hand" :disabled="currentPage === 1" @click="loadFlows(currentPage - 1)">‹</button>
      <div style="display: flex; gap: 6px; align-items: center; min-width: 60px; justify-content: center">
        <button
          v-for="p in totalPages"
          :key="p"
          class="rec-page-dot"
          :class="{ active: currentPage === p }"
          @click="loadFlows(p)"
        />
      </div>
      <button class="rec-page-btn hand" :disabled="currentPage === totalPages" @click="loadFlows(currentPage + 1)">›</button>
    </div>
    </div><!-- /공책 줄 배경 -->
    </div>
    </SketchBox>
  </div>
</template>

<style scoped>
.rec-page-btn {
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
.rec-page-btn:hover:not(:disabled) {
  background: #fff;
  border-color: #b8a98c;
}
.rec-page-btn:disabled {
  opacity: 0.3;
  cursor: default;
}
.rec-page-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #d4cfc8;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: background 0.15s, transform 0.15s;
}
.rec-page-dot.active {
  background: #c75e28;
  transform: scale(1.3);
}
.rec-page-dot:hover:not(.active) {
  background: #b8a98c;
}
@media (max-width: 800px) {
  .rec-top {
    flex-direction: column !important;
  }
  .rec-top > div:first-child {
    flex: none !important;
  }
}
</style>
