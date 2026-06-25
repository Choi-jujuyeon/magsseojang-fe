/* ============================================================
   막써장 — 데모 데이터
   친구의 '읽씹' 한 건을 곱씹는 사고 흐름 시나리오
   ============================================================ */

export const INK = '#3f372c'

/* Node 유형 메타 — 스펙 색상 그대로 */
export const NODE_TYPES = {
  fact:              { ko: '사실',     dot: '🔵', color: '#4a90d9', soft: '#dcebfa' },
  interpretation:    { ko: '해석',     dot: '🔴', color: '#e2553e', soft: '#fadfd9' },
  emotion:           { ko: '감정',     dot: '🟡', color: '#e7b008', soft: '#fbeec2' },
  worry:             { ko: '걱정',     dot: '🟠', color: '#e8763c', soft: '#fbe2cf' },
  action:            { ko: '행동',     dot: '⚪', color: '#5aa860', soft: '#dcefda' },
  action_intent:     { ko: '행동 의도', dot: '⚪', color: '#5aa860', soft: '#dcefda' },
  ai_recommendation: { ko: 'AI 추천',  dot: '🟢', color: '#22c55e', soft: '#dcfce7' },
}

/* 사용자가 던진 Dump 원문 */
export const DUMP_TEXT =
  '어제 친구한테 카톡 보냈는데 읽고 답장이 없다. 어제 만났을 때 내가 뭐 잘못 말했나. 나 싫어하는 건가 싶고. 자꾸 핸드폰만 보게 된다. 이러다 또 멀어질까봐 겁난다.'

/* 하이라이트 뷰용 세그먼트 (type=null 이면 강조 없음) */
export const SEGMENTS = [
  { t: '어제 친구한테 카톡 보냈는데 읽고 답장이 없다', type: 'fact' },
  { t: '. ' },
  { t: '어제 만났을 때 내가 뭐 잘못 말했나', type: 'interpretation' },
  { t: '. ' },
  { t: '나 싫어하는 건가 싶고', type: 'interpretation' },
  { t: '. ' },
  { t: '자꾸 핸드폰만 보게 된다', type: 'emotion' },
  { t: '. ' },
  { t: '이러다 또 멀어질까봐', type: 'worry' },
  { t: ' ' },
  { t: '겁난다', type: 'emotion' },
  { t: '.' },
]

/* Flow 시각화 노드 + 관계 라벨 */
export const FLOW = [
  { type: 'fact', q: '무슨 일이 있었는가',
    text: '친구에게 카톡을 보냈지만, 읽고도 답장이 없었다.' },
  { rel: 'cause_interpretation', relKo: '그래서 나는 이렇게 받아들였다' },
  { type: 'interpretation', q: '나는 어떻게 받아들였는가',
    text: '내가 뭔가 잘못해서 친구가 나를 싫어하게 됐다고 생각했다.' },
  { rel: 'emotion_trigger', relKo: '그 해석이 감정을 불러왔다' },
  { type: 'emotion', q: '어떤 기분이 들었는가',
    text: '불안하고 초조해서, 자꾸 핸드폰만 확인하게 됐다.' },
  { rel: 'future_worry', relKo: '감정은 미래 걱정으로 번졌다' },
  { type: 'worry', q: '무엇이 걱정되는가',
    text: '이대로 또 한 명과 멀어지는 건 아닐까 두렵다.' },
  { rel: 'reframe', relKo: '여기서 흐름을 바꿔본다면' },
  { type: 'action', q: '다음에 어떻게 할 수 있는가',
    text: "답장이 늦는 '다른 이유' 3가지를 먼저 떠올려 본다." },
]

/* MindMap Tree 데이터 */
export const TREE = {
  id: 0, type: 'fact', text: '친구가 답장 안 했다',
  children: [
    {
      rel: '해석유형', id: 1, type: 'interpretation', text: '무시당한 것 같다',
      children: [
        {
          rel: '감정유형', id: 3, type: 'emotion', text: '불안하고 짜증난다',
          children: [
            { rel: '행동의도', id: 4, type: 'action', text: '10분 뒤 다시 확인', children: [] },
          ],
        },
      ],
    },
    {
      rel: '판단', id: 2, type: 'worry', text: '자격증도 망칠 것', children: [],
    },
  ],
}

/* Dynamic Question (최대 5) */
export const QUESTIONS = [
  { q: '지금 가장 크게 느껴지는 건 뭐예요?',
    opts: ['짜증', '불안', '억울함', '무기력'] },
  { q: '그 불안은 주로 어떤 순간에 올라오나요?',
    opts: ['핸드폰을 볼 때', '혼자 있을 때', '그 친구가 떠오를 때', '잘 모르겠어요'] },
  { q: "'나를 싫어한다'는 생각, 확실한 근거가 있나요?",
    opts: ['확실히 있다', '딱히 없다', '예전에 비슷한 일이', '잘 모르겠다'] },
  { q: '이 일, 1년 뒤에도 지금만큼 중요할까요?',
    opts: ['매우 그렇다', '그럴 수도', '별로 아닐 듯', '모르겠다'] },
  { q: '지금 당장 할 수 있는 가장 작은 행동은?',
    opts: ['먼저 연락한다', '잠시 거리를 둔다', '다른 일에 집중', '솔직히 말한다'] },
]

/* 분석 로딩 문구 */
export const LOADING_MSGS = [
  '사실과 해석을 분리하는 중...',
  '감정의 흐름을 찾는 중...',
  '생각의 연결을 만드는 중...',
  '사고 흐름을 구조화하는 중...',
  '인지 부하를 분석하는 중...',
]

/* 행동 추천 (인지 부하 최소 3개) */
export const ACTIONS = [
  { icon: 'timer', title: '10분만 핸드폰 엎어두기',
    desc: '확인 충동이 올라오면 타이머를 맞추고 잠깐 멀어져요.' },
  { icon: 'list', title: '답장이 늦는 이유 3가지 적기',
    desc: '바빴다 · 아직 못 봤다 · 뭐라 답할지 고민 중 — 가능성을 늘려봐요.' },
  { icon: 'send', title: '내일까지 기다렸다 가볍게 한 번 더',
    desc: '“잘 지내?” 한 줄이면 충분해요. 판단은 그 다음에.' },
]

/* 이번 세션 인사이트 카드 */
export const NEW_CARD = {
  date: '2026.05.20',
  tags: ['#해석과다', '#인간관계'],
  oneLine: '읽씹 하나로 관계 전체를 판단하고 있었다.',
  remember: '10분 뒤 다시 확인하기',
  mood: 'interpretation',
}

/* 마이페이지에 이미 쌓인 기록들 */
export const PAST_CARDS = [
  { date: '2026.06.20', tags: ['#행복'],
    oneLine: '오늘만큼은 아무 이유 없이 기분이 좋았다.',
    remember: '이 느낌 그냥 두기, 이유 찾지 않기', mood: 'emotion', bookmarked: true },
  { date: '2026.06.17', tags: ['#분노'],
    oneLine: '내 말이 잘렸을 때 존중받지 못하는 기분이 들었다.',
    remember: '화가 난 상황을 한 줄로 정리해보기', mood: 'emotion', bookmarked: false },
  { date: '2026.06.14', tags: ['#혐오'],
    oneLine: '그 사람 행동이 반복되니 아예 보기 싫어졌다.',
    remember: '거리 두기가 때로는 자기 보호임을 기억하기', mood: 'worry', bookmarked: false },
  { date: '2026.06.11', tags: ['#불안'],
    oneLine: '결과를 모르는 채 기다리는 게 제일 힘들었다.',
    remember: '지금 내가 할 수 있는 것 딱 하나만 하기', mood: 'worry', bookmarked: true },
  { date: '2026.06.08', tags: ['#슬픔'],
    oneLine: '별 이유도 없이 예전 사진을 보며 눈물이 났다.',
    remember: '슬픔이 올라올 공간을 조금 허락해주기', mood: 'emotion', bookmarked: false },
  { date: '2026.06.05', tags: ['#놀람'],
    oneLine: '기대 안 했던 말 한마디가 하루를 바꿔버렸다.',
    remember: '좋은 놀람은 적어두면 오래 남는다', mood: 'emotion', bookmarked: false },
  { date: '2026.05.18', tags: ['#불안', '#업무'],
    oneLine: '마감이 다가오니 모든 걸 망칠 것 같았다.',
    remember: '할 일 하나만 골라 30분', mood: 'worry', bookmarked: true },
  { date: '2026.05.15', tags: ['#자기비난'],
    oneLine: '실수 하나를 하루 종일 곱씹고 있었다.',
    remember: '사실 1줄, 해석 1줄 나눠 쓰기', mood: 'interpretation', bookmarked: false },
  { date: '2026.05.11', tags: ['#관계', '#서운함'],
    oneLine: '기대한 만큼 표현해주지 않아 서운했다.',
    remember: '기대를 말로 꺼내보기', mood: 'emotion', bookmarked: true },
  { date: '2026.05.09', tags: ['#불안', '#건강'],
    oneLine: '사소한 증상에 최악을 먼저 상상했다.',
    remember: '근거 있는 사실만 적기', mood: 'worry', bookmarked: false },
]

/* AI 패턴 분석 (3개 이상 누적 시) */
export const PATTERN = {
  loop: { label: '“상대의 침묵 = 거절”', count: 4 },
  emotionMix: [
    { ko: '불안', color: '#e7b008', pct: 45 },
    { ko: '서운함', color: '#e8763c', pct: 25 },
    { ko: '자기비난', color: '#e2553e', pct: 20 },
    { ko: '무기력', color: '#7a64bf', pct: 10 },
  ],
  flowType: '해석과다형',
}

/* 온보딩 슬라이드 */
export const ONBOARD = [
  { lead: '이 앱은', big: '사고 흐름 구조화', tail: '도구예요.',
    body: '감정 상담이나 의료적 조언을 주지 않아요.\n당신이 ‘왜 그런 생각을 하는지’ 스스로\n알아차리도록 도와줄게요.', art: 'blob' },
  { lead: '잘 정리 안 해도', big: '그냥 던지세요', tail: '',
    body: '앞뒤가 없어도, 문장이 안 돼도 괜찮아요.\n엉킨 채로 꺼내는 게 시작이에요.', art: 'scribble' },
  { lead: 'AI가 당신의', big: '사고 흐름을 따라가며', tail: '',
    body: '흐름을 따라가며 질문을 동적으로 이어가요.\n답하다 보면 생각의 모양이 보일 거예요.', art: 'flow' },
]

/* 노드 상세 팝업 힌트 */
export const NODE_HINTS = {
  fact:              "이건 누구나 동의할 수 있는 ‘일어난 일’이에요. 여기엔 좋고 나쁨이 없어요.",
  interpretation:    "이 문장은 ‘사실’이 아니라 당신의 해석이에요. 다른 해석도 가능할까요?",
  emotion:           "감정은 잘못이 아니에요. 다만 어떤 해석이 이 감정을 불렀는지 보면 돼요.",
  worry:             "아직 일어나지 않은 일이에요. 지금 통제할 수 있는 건 무엇일까요?",
  action:            "거창하지 않아도 돼요. 가장 작은 한 걸음이면 충분해요.",
  action_intent:     "거창하지 않아도 돼요. 가장 작은 한 걸음이면 충분해요.",
  ai_recommendation: "AI가 제안하는 작은 첫 걸음이에요. 마음에 드는 걸 하나만 골라보세요.",
}
