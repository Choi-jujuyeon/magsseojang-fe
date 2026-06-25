<script setup>
// 인사이트 카드 모달 — 상세보기(왼쪽) / 수정(오른쪽)
import SketchBox from "./SketchBox.vue";
import SketchButton from "./SketchButton.vue";
import TagChip from "./TagChip.vue";
import Doodles from "./Doodles.vue";
import { computed, ref } from "vue";
import { NODE_TYPES } from "../data/demo.js";

const props = defineProps({
  card: { type: Object, required: true },
});
const emit = defineEmits(["save", "close", "bookmark", "delete", "update"]);
const m = () => NODE_TYPES[props.card.mood] || NODE_TYPES.emotion || NODE_TYPES.interpretation;

const TAG_COLORS = { '#행복': '#e8b800', '#분노': '#e2553e', '#혐오': '#4caf72', '#불안': '#7a64bf', '#슬픔': '#4a90d9', '#놀람': '#e8763c' };
function tagColor(t) { return TAG_COLORS[t] ?? '#7a64bf'; }
const starred = computed(() => props.card.bookmarked ?? false);

const editing = ref(false);
const editedOneLine = ref("");
const confirmingDelete = ref(false);

function startEdit() {
  editedOneLine.value = props.card.oneLine ?? "";
  editing.value = true;
}

function cancelEdit() {
  editing.value = false;
}

function saveEdit() {
  emit("update", { ...props.card, oneLine: editedOneLine.value.trim() });
  editing.value = false;
}

function toggleBookmark() {
  emit("bookmark", {
    ...props.card,
    bookmarked: !starred.value,
  });
}
</script>

<template>
  <div class="modal-bg" @click="emit('close')">
    <div style="width: 100%; max-width: 440px; animation: popIn 0.35s cubic-bezier(0.2, 0.8, 0.3, 1.2) both; position: relative" @click.stop>
      <!-- 닫기 버튼 -->
      <button class="cm-close hand" @click="emit('close')">&#x2715;</button>
      <!-- 북마크 탭 -->
      <button class="cm-bookmark" :class="{ on: starred }" @click.stop="toggleBookmark">
        <svg width="32" height="46" viewBox="0 0 24 36" fill="none">
          <path
            d="M3 0 L21 0 Q23 0 23 2 L23 35 L12 27 L1 35 L1 2 Q1 0 3 0 Z"
            :fill="starred ? '#e8763c' : 'var(--card)'"
            :stroke="starred ? '#e8763c' : '#3f372c'"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
        </svg>
      </button>
      <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
        <div style="padding: 24px 24px 26px; position: relative; overflow: hidden">
          <div style="position: absolute; right: -10px; top: -8px; opacity: 0.25">
            <Doodles type="spiral" :size="70" :color="m().color" />
          </div>
          <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 16px">
            <span class="hand" style="font-size: 22px">오늘의 한 장</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center">
            <span class="hand" style="font-size: 19px; color: var(--ink-soft)">{{ card.date }}</span>
          </div>
          <div style="display: flex; gap: 7px; flex-wrap: wrap; align-items: center; margin: 12px 0 14px">
            <img v-if="card.emotionImage" :src="card.emotionImage" alt="" style="width: 30px; height: 30px; object-fit: contain" />
            <TagChip v-for="t in card.tags" :key="t" :color="tagColor(t)">{{ t }}</TagChip>
          </div>
          <div style="display: flex; align-items: center; gap: 8px">
            <span style="font-size: 12.5px; color: var(--ink-soft); font-weight: 700; white-space: nowrap">오늘의 사고 패턴 한 줄</span>
            <button v-if="!editing" class="edit-inline-btn hand" @click="startEdit">수정</button>
          </div>
          <div v-if="editing" style="margin: 6px 0 20px">
            <textarea
              v-model="editedOneLine"
              class="oneline-input hand"
              rows="3"
              @keydown.enter.exact.prevent="saveEdit"
              @keydown.escape="cancelEdit"
            />
          </div>
          <p v-else class="hand" style="font-size: 27px; line-height: 1.35; margin: 6px 0 20px">"{{ card.oneLine }}"</p>
          <SketchBox fill="#fff3d6" :radius="14" filter="wobD" :sw="2.2">
            <div style="padding: 12px 14px; display: flex; gap: 9px; align-items: center">
              <span style="font-size: 20px">✦</span>
              <div>
                <div class="hand" style="font-size: 21px; color: #7a5a1e">{{ card.remember }}</div>
              </div>
            </div>
          </SketchBox>
          <div v-if="editing" style="display: flex; gap: 10px; margin-top: 20px">
            <div style="flex: 1.4">
              <SketchButton full fill="#5aa860" color="#fff" stroke="#3f372c" filter="wobB" @click="saveEdit">저장</SketchButton>
            </div>
            <div style="flex: 1">
              <SketchButton full fill="var(--card)" filter="wobA" @click="cancelEdit">취소</SketchButton>
            </div>
          </div>
          <div v-else style="display: flex; gap: 10px; margin-top: 20px">
            <div style="flex: 1">
              <SketchButton full fill="#5aa860" color="#fff" stroke="#3f372c" filter="wobB" @click="emit('save')">상세보기</SketchButton>
            </div>
            <div style="flex: 0 0 auto; width: calc(25% - 5px)">
              <SketchButton full fill="#fff0ec" color="#e2553e" stroke="#3f372c" filter="wobC" @click="confirmingDelete = true">삭제</SketchButton>
            </div>
          </div>
        </div>
      </SketchBox>
    </div>
  </div>

  <!-- 삭제 확인 모달 -->
  <div v-if="confirmingDelete" class="modal-bg" @click="confirmingDelete = false">
    <div style="width: 100%; max-width: 320px; animation: popIn 0.28s cubic-bezier(0.2, 0.8, 0.3, 1.2) both" @click.stop>
      <SketchBox fill="var(--card)" :radius="22" filter="wobC" :sw="3">
        <div style="padding: 28px 24px 22px; text-align: center">
          <p class="hand" style="font-size: 21px; margin: 0 0 6px">정말 삭제할까요?</p>
          <p style="font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 0 0 22px; line-height: 1.6">삭제하면 되돌릴 수 없어요.</p>
          <div style="display: flex; gap: 10px">
            <div style="flex: 1">
              <SketchButton full fill="#e2553e" color="#fff" stroke="#3f372c" filter="wobC" @click="() => { confirmingDelete = false; emit('delete', card) }">삭제</SketchButton>
            </div>
            <div style="flex: 1">
              <SketchButton full fill="var(--card)" filter="wobA" @click="confirmingDelete = false">취소</SketchButton>
            </div>
          </div>
        </div>
      </SketchBox>
    </div>
  </div>

</template>

<style scoped>
.cm-close {
  position: absolute;
  top: -19px;
  right: -19px;
  z-index: 10;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2.5px solid var(--ink);
  background: var(--card);
  color: var(--ink);
  font-size: 16px;
  cursor: pointer;
}
.cm-close:hover { background: #f0e8d4; }

.cm-bookmark {
  position: absolute;
  top: 0;
  right: 50px;
  z-index: 10;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  line-height: 0;
  filter: drop-shadow(1px 2px 3px rgba(0,0,0,0.2));
  transition: transform 0.2s;
}
.cm-bookmark.on svg path { filter: drop-shadow(0 0 4px rgba(232,118,60,0.4)); }

.edit-inline-btn {
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-soft);
  background: none;
  border: 1.5px solid var(--ink-soft);
  border-radius: 999px;
  padding: 2px 9px;
  cursor: pointer;
  line-height: 1.6;
  transition: color 0.15s, border-color 0.15s;
}
.edit-inline-btn:hover { color: var(--ink); border-color: var(--ink); }

.oneline-input {
  width: 100%;
  font-size: 22px;
  line-height: 1.4;
  border: 2px solid var(--ink);
  border-radius: 12px;
  padding: 10px 12px;
  background: #fffaf0;
  color: var(--ink);
  resize: none;
  outline: none;
  box-sizing: border-box;
  font-family: inherit;
}
.oneline-input:focus { border-color: #5aa860; }
</style>
