<script setup>
// 내 기록 — 오늘의 기분 + 이만큼만 해볼까요(체크 토글) + 내 낙서장
import { ref, computed } from 'vue'
import SketchBox from '../components/SketchBox.vue'
import Doodles from '../components/Doodles.vue'
import ActionIcon from '../components/ActionIcon.vue'
import MiniCard from '../components/MiniCard.vue'
import { ACTIONS } from '../data/demo.js'

const props = defineProps({
  cards: { type: Array, default: () => [] },
})
const emit = defineEmits(['openCard'])

const tab = ref('all')
const list = computed(() => tab.value === 'book' ? props.cards.filter(c => c.bookmarked) : props.cards)

/* 액션 체크 토글 — localStorage 유지, 완료 항목 맨 아래로 */
const checkKey = (a) => 'mssj-check-' + a.title.substring(0, 30)
const checked = ref(ACTIONS.map(a => localStorage.getItem(checkKey(a)) === '1'))

function toggle(i) {
  checked.value[i] = !checked.value[i]
  localStorage.setItem(checkKey(ACTIONS[i]), checked.value[i] ? '1' : '0')
}

const sortedActions = computed(() => {
  const items = ACTIONS.map((a, i) => ({ ...a, i }))
  return [...items.filter(x => !checked.value[x.i]), ...items.filter(x => checked.value[x.i])]
})

const ACT_FILTERS = ['wobA', 'wobB', 'wobC']
</script>

<template>
  <div class="screen-anim">
    <!-- 상단: 오늘의 기분 (30%) + 이만큼만 해볼까요 (70%) -->
    <div class="rec-top" style="margin-bottom: 28px; display: flex; gap: 16px; align-items: stretch">
      <!-- 오늘의 기분 -->
      <div style="flex: 0 0 calc(30% - 8px); display: flex; flex-direction: column">
        <div class="hand" style="font-size: 26px; margin-bottom: 4px; padding-left: 2px; line-height: 1.2">오늘의 기분</div>
        <div style="font-size: 14px; color: var(--ink-soft); margin-bottom: 12px; padding-left: 2px; line-height: 1.5; font-weight: 500">오늘 기분이 어때요?</div>
        <SketchBox fill="var(--card)" :radius="20" filter="wobB" :sw="2.4" style="flex: 1; display: flex; flex-direction: column; overflow: hidden">
          <div style="height: 100%; display: flex; align-items: center; justify-content: center; padding: 18px 14px">
            <div style="position: relative">
              <Doodles type="blob" :size="140" />
              <div style="position: absolute; top: -8px; right: -14px"><Doodles type="sparkle" :size="22" color="#f0b429" /></div>
              <div style="position: absolute; bottom: 2px; left: -16px"><Doodles type="heart" :size="18" /></div>
            </div>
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
          머리가 복잡할수록 작게. <b style="color: #5aa860">딱 하나만</b> 골라도 충분해요.
        </p>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <button
            v-for="a in sortedActions" :key="a.i"
            class="tap act-check"
            :data-checked="checked[a.i] ? '1' : '0'"
            style="all: unset; cursor: pointer; display: block; width: 100%; transition: opacity .12s"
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
                  <p class="hand" style="font-size: 20px; margin: 0; line-height: 1.25">{{ a.title }}</p>
                  <p style="font-size: 12.5px; color: var(--ink-soft); margin: 3px 0 0; line-height: 1.5; font-weight: 500">{{ a.desc }}</p>
                </div>
                <span class="mssj-check-icon" :class="{ checked: checked[a.i] }">
                  <svg v-if="checked[a.i]" width="14" height="14" viewBox="0 0 14 14"><polyline points="2,7 6,11 12,3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </span>
              </div>
            </SketchBox>
          </button>
        </div>
      </div>
    </div>

    <!-- 내 낙서장 -->
    <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap">
      <h1 class="hand" style="font-size: clamp(30px, 3.4vw, 40px); margin: 0">내 낙서장</h1>
      <span style="font-size: 14px; color: var(--ink-soft); font-weight: 600">· 모두 {{ cards.length }}장</span>
      <div style="margin-left: auto; display: flex; gap: 8px">
        <button
          v-for="[k, lb] in [['all', '전체'], ['book', '북마크']]" :key="k"
          class="tap" style="border: none; background: none; cursor: pointer; padding: 0"
          @click="tab = k"
        >
          <SketchBox :fill="tab === k ? '#7a64bf' : 'var(--card)'" :radius="13" filter="wobA" :sw="2.2">
            <div class="hand" :style="{ padding: '7px 18px', fontSize: '17px', color: tab === k ? '#fff' : 'var(--ink-soft)' }">{{ lb }}</div>
          </SketchBox>
        </button>
      </div>
    </div>

    <div v-if="list.length" class="cards-grid" style="margin-top: 22px">
      <MiniCard
        v-for="(c, i) in list" :key="i"
        :card="c" clickable
        @click="emit('openCard', c)"
      />
    </div>
    <div v-else style="text-align: center; padding: 70px 0; opacity: 0.85">
      <Doodles type="heart" :size="52" color="#d8c9a6" />
      <p style="font-size: 16px; color: var(--ink-soft); margin-top: 12px; font-weight: 600">아직 북마크한 카드가 없어요.</p>
    </div>
  </div>
</template>

<style scoped>
@media (max-width: 800px) {
  .rec-top { flex-direction: column !important; }
  .rec-top > div:first-child { flex: none !important; }
}
</style>
