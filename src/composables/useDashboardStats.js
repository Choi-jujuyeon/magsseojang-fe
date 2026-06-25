import { ref, computed } from 'vue'
import { fetchFlows, fetchFlowDetail } from '@/api/flow'

const TYPE_META = {
  fact:           { ko: '사실',     color: '#4a90d9' },
  interpretation: { ko: '해석',     color: '#e2553e' },
  emotion:        { ko: '감정',     color: '#e7b008' },
  worry:          { ko: '걱정',     color: '#e8763c' },
  action_intent:  { ko: '행동 계획', color: '#5aa860' },
}

const EMOTION_CATEGORY_KO = {
  anger:    '분노',
  disgust:  '혐오',
  fear:     '불안',
  joy:      '행복',
  sadness:  '슬픔',
  surprise: '놀람',
}

const DOMINANT_TYPE_LABEL = {
  fact:           '사실형',
  interpretation: '해석과다형',
  emotion:        '감정표현형',
  worry:          '걱정과잉형',
  action_intent:  '행동계획형',
}

// 한글 감정명 → 영어 키 역매핑 (백엔드가 한글로 반환할 경우 대비)
const EMOTION_KO_TO_EN = Object.fromEntries(
  Object.entries(EMOTION_CATEGORY_KO).map(([en, ko]) => [ko, en])
)

function normalizeEmotionKey(cat) {
  return EMOTION_KO_TO_EN[cat] || cat
}

const EMOTION_TAG_STYLE = {
  anger:   { bg: '#fce4e4', border: 'rgba(229,57,53,0.4)',  color: '#b71c1c' },
  disgust: { bg: '#f3e5f5', border: 'rgba(156,39,176,0.4)', color: '#4a148c' },
  fear:    { bg: '#fff3e0', border: 'rgba(255,167,38,0.4)', color: '#e65100' },
  joy:     { bg: '#e8f5e9', border: 'rgba(76,175,80,0.4)',  color: '#2e7d32' },
  sadness: { bg: '#e3f2fd', border: 'rgba(33,150,243,0.4)', color: '#0d47a1' },
  surprise:{ bg: '#fff9c4', border: 'rgba(255,235,59,0.4)', color: '#f57f17' },
}

function getStartOfWeek() {
  const now = new Date()
  const d = new Date(now)
  d.setDate(now.getDate() - now.getDay())
  d.setHours(0, 0, 0, 0)
  return d
}

export function useDashboardStats() {
  const loading = ref(false)
  const error = ref(false)
  const listItems = ref([])
  const details = ref([])

  async function load() {
    loading.value = true
    error.value = false
    try {
      const listRes = await fetchFlows({ page: 0, size: 10 })
      listItems.value = listRes.data.items || []

      if (listItems.value.length > 0) {
        const results = await Promise.allSettled(
          listItems.value.map(item => fetchFlowDetail(item.id))
        )
        details.value = results
          .filter(r => r.status === 'fulfilled')
          .map(r => r.value.data)
      }
    } catch {
      error.value = true
    } finally {
      loading.value = false
    }
  }

  const startOfWeek = getStartOfWeek()

  const thisWeekItems = computed(() =>
    listItems.value.filter(i => new Date(i.createdAt) >= startOfWeek)
  )

  const thisWeekDetails = computed(() =>
    details.value.filter(d => new Date(d.createdAt) >= startOfWeek)
  )

  const totalCount = computed(() => listItems.value.length)
  const weekCount = computed(() => thisWeekItems.value.length)

  const weekSegments = computed(() =>
    thisWeekDetails.value.flatMap(d => d.segments || [])
  )

  const typeCounts = computed(() => {
    const counts = {}
    for (const s of weekSegments.value) {
      if (s.type) counts[s.type] = (counts[s.type] || 0) + 1
    }
    return counts
  })

  // 이번 주 segment type별 비율 (PatEmotion용)
  const emotionMix = computed(() => {
    const tc = typeCounts.value
    const total = Object.values(tc).reduce((a, b) => a + b, 0)
    if (total === 0) return []

    return Object.entries(TYPE_META)
      .filter(([type]) => tc[type])
      .map(([type, meta]) => ({
        ko: meta.ko,
        color: meta.color,
        pct: Math.round((tc[type] / total) * 100),
      }))
      .sort((a, b) => b.pct - a.pct)
  })

  // 가장 많이 반복된 interpretation 내용 (PatLoop용)
  const topInterpretation = computed(() => {
    const contents = details.value.flatMap(d =>
      (d.segments || [])
        .filter(s => s.type === 'interpretation' && s.content)
        .map(s => s.content)
    )
    if (!contents.length) return null

    const counts = {}
    for (const c of contents) {
      counts[c] = (counts[c] || 0) + 1
    }
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1])
    if (!entries.length) return null
    const [label, count] = entries[0]
    return { label, count }
  })

  // 이번 주 가장 잦은 dominantType (PatType용)
  const dominantFlowType = computed(() => {
    const items = thisWeekItems.value.length > 0 ? thisWeekItems.value : listItems.value
    const counts = {}
    for (const item of items) {
      if (item.dominantType) counts[item.dominantType] = (counts[item.dominantType] || 0) + 1
    }
    if (!Object.keys(counts).length) return null
    const topType = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
    return DOMINANT_TYPE_LABEL[topType] || topType
  })

  // 이번 주 대표 emotionCategory 한글 (리포트 요약용)
  const topEmotionCategoryKo = computed(() => {
    const items = thisWeekItems.value.length > 0 ? thisWeekItems.value : listItems.value
    const counts = {}
    for (const item of items) {
      const key = normalizeEmotionKey(item.emotionCategory)
      if (key) counts[key] = (counts[key] || 0) + 1
    }
    if (!Object.keys(counts).length) return null
    const topCat = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
    return EMOTION_CATEGORY_KO[topCat] || topCat
  })

  // 최근 기록의 coreTrigger
  const recentCoreTrigger = computed(() => listItems.value[0]?.coreTrigger || null)

  // 이번 주 emotionCategory 태그 목록 (최대 3개, 리포트 배지용)
  const weekEmotionTags = computed(() => {
    const items = thisWeekItems.value.length > 0 ? thisWeekItems.value : listItems.value
    const counts = {}
    for (const item of items) {
      const key = normalizeEmotionKey(item.emotionCategory)
      if (key) counts[key] = (counts[key] || 0) + 1
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat, cnt]) => {
        const style = EMOTION_TAG_STYLE[cat] || EMOTION_TAG_STYLE.fear
        return { cat, ko: EMOTION_CATEGORY_KO[cat] || cat, count: cnt, ...style }
      })
  })

  return {
    loading,
    error,
    load,
    totalCount,
    weekCount,
    emotionMix,
    topInterpretation,
    dominantFlowType,
    topEmotionCategoryKo,
    recentCoreTrigger,
    weekEmotionTags,
  }
}
