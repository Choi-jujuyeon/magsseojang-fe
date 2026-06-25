<script setup>
// AI 동적 질문 모달 — 백엔드가 내려준 질문 1개를 표시
import { ref, watch } from "vue";
import SketchBox from "./SketchBox.vue";

const props = defineProps({
  question: { type: Object, required: true },
  index: { type: Number, default: 0 },
  max: { type: Number, default: 5 },
});

const emit = defineEmits(["answer"]);

const sel = ref(null);

const labels = ["A", "B", "C", "D"];
const optColors = ["#4a90d9", "#e2553e", "#e7b008", "#7a64bf"];
const optFilters = ["wobA", "wobB", "wobC", "wobD"];

watch(
  () => props.question,
  () => {
    sel.value = null;
  }
);

function pick(k) {
  if (sel.value !== null) return;

  sel.value = k;

  setTimeout(() => {
    emit("answer", props.question.answerOptions[k]);
  }, 620);
}
</script>

<template>
  <Teleport to="body">
    <div class="modal-bg">
      <div style="width: 100%; max-width: 560px; animation: popIn 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.2) both">
        <SketchBox fill="var(--card)" :radius="24" filter="wobC" :sw="3">
          <div style="padding: 26px 28px 30px">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px">
              <span class="hand" style="font-size: 22px">
                Q{{ index + 1 }}
                <span style="color: var(--ink-soft); font-size: 17px">/ {{ max }}</span>
              </span>
              <span style="font-size: 13px; color: var(--ink-soft); font-weight: 600; white-space: nowrap">흐름 따라가는 중</span>
            </div>
            <div style="display: flex; gap: 6px; margin-bottom: 22px">
              <span
                v-for="(_, k) in max"
                :key="k"
                :style="{
                  flex: 1,
                  height: '7px',
                  borderRadius: '6px',
                  transition: 'all .3s',
                  background: k < index ? '#5aa860' : k === index ? '#e8763c' : '#e0d2b4',
                }"
              />
            </div>
            <div style="position: relative; margin-bottom: 22px">
              <p class="hand" style="font-size: 28px; line-height: 1.3; margin: 0; padding-left: 28px">{{ question.text }}</p>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: stretch">
              <button
                v-for="(o, k) in question.answerOptions"
                :key="k"
                class="tap"
                :style="{
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  opacity: sel !== null && sel !== k ? 0.4 : 1,
                  transition: 'opacity .3s, transform .2s',
                  transform: sel === k ? 'scale(1.04)' : 'none',
                  height: '100%',
                }"
                @click="pick(k)"
              >
                <SketchBox :fill="sel === k ? optColors[k] : 'var(--card)'" :radius="18" :filter="optFilters[k]" :sw="2.6" style="height: 100%">
                  <div style="padding: 16px 12px 14px; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px">
                    <span class="hand" :style="{ fontSize: '16px', fontWeight: 700, color: sel === k ? '#fff' : optColors[k], flexShrink: 0 }">{{ labels[k] }}</span>
                    <div style="flex: 1; display: flex; align-items: center; justify-content: center">
                      <span class="hand" :style="{ fontSize: '21px', color: sel === k ? '#fff' : '#3f372c', textAlign: 'center', lineHeight: 1.2, width: '100%' }">{{ o }}</span>
                    </div>
                  </div>
                </SketchBox>
              </button>
            </div>
          </div>
        </SketchBox>
      </div>
    </div>
  </Teleport>
</template>
