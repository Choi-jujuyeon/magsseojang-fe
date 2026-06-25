// 데모(목) 어댑터 — VITE_MOCK=1 일 때만 사용. 백엔드/AI 없이 화면 흐름(로그인 → 친구 부적 보내기 →
// 부적북 감정→용지 매핑 → 알람 배지)을 눈으로 확인하기 위한 가짜 응답 모음.
// axiosInstance가 이 어댑터를 끼우면 실제 네트워크 요청 대신 아래 응답이 돌아온다.
// ⚠️ 플래그가 꺼져 있으면 import만 되고 절대 동작하지 않음(실서비스 영향 없음).

// 친구 목록 — pendingReport가 있는 친구만 부적 아이콘이 뜬다. 보내고 나면 null로 바뀌어 사라짐.
let friends = [
  { id: 1, nickname: "채린", statusMessage: "오늘도 한 줄", themeColor: "#ffd6e4", accentColor: "#e2553e", isActive: true,  pendingReport: { recordId: "rec-1" } },
  { id: 2, nickname: "지수", statusMessage: "비 오는 날",   themeColor: "#d6eaff", accentColor: "#4a90d9", isActive: false, pendingReport: { recordId: "rec-2" } },
  { id: 3, nickname: "민준", statusMessage: "화이팅!",      themeColor: "#d6f5d8", accentColor: "#5aa860", isActive: true,  pendingReport: null },
];

// 받은 부적(부적북) — 감정 6종을 한 장씩. emotionCategory가 용지 이미지로 매핑되는지 바로 확인용.
// (message 앞에 감정명을 붙여 둬서 어떤 감정이 어떤 용지로 나오는지 눈으로 대조하기 쉽게 함)
let received = [
  { id: "r-joy",      date: "2026-06-20", emotionCategory: "joy",      message: "joy · 오늘의 작은 기쁨, 잊지 말기!", senderName: "채린", senderCount: 1, isRead: false },
  { id: "r-sadness",  date: "2026-06-19", emotionCategory: "sadness",  message: "sadness · 울어도 괜찮아, 곁에 있어.", senderName: "지수", senderCount: 2, isRead: false },
  { id: "r-anger",    date: "2026-06-18", emotionCategory: "anger",    message: "anger · 그럴 만했어. 네 잘못 아냐.",  senderName: "민준", senderCount: 1, isRead: false },
  { id: "r-fear",     date: "2026-06-17", emotionCategory: "fear",     message: "fear · 한 발짝이면 충분해.",         senderName: "소영", senderCount: 1, isRead: true  },
  { id: "r-disgust",  date: "2026-06-16", emotionCategory: "disgust",  message: "disgust · 그런 건 흘려보내자.",      senderName: "현우", senderCount: 3, isRead: true  },
  { id: "r-surprise", date: "2026-06-15", emotionCategory: "surprise", message: "surprise · 깜짝 응원 도착!",         senderName: "다은", senderCount: 1, isRead: true  },
];

function ok(data, status = 200) {
  return Promise.resolve({ data, status, statusText: "OK", headers: {}, config: {} });
}
function body(config) {
  try { return typeof config.data === "string" ? JSON.parse(config.data) : config.data || {}; }
  catch { return {}; }
}

export function mockAdapter(config) {
  const url = (config.url || "").split("?")[0];
  const method = (config.method || "get").toLowerCase();

  // ── 인증 ──
  if (url === "/auth/login") return ok({ accessToken: "demo-access", refreshToken: "demo-refresh", tokenType: "Bearer" });
  if (url === "/auth/refresh") return ok({ accessToken: "demo-access", refreshToken: "demo-refresh" });
  if (url === "/auth/logout") return ok({}, 204);
  if (url === "/auth/signup") return ok({}, 201);
  if (url === "/user/me") return ok({ id: 0, nickname: "데모", statusMessage: "데모 모드", themeColor: "#ffd6e4", accentColor: "#e2553e" });

  // ── 프로필 ──
  if (url === "/me/friend-code") return ok({ friendCode: "MSJ-DEMO12" });
  if (url === "/me/profile") return ok(body(config));

  // ── 친구 ──
  if (url === "/friends/requests") return ok([]);
  if (url === "/friends/active-count") return ok({ count: friends.filter((f) => f.isActive).length });
  if (url === "/friends") return ok(friends.map((f) => ({ ...f })));
  if (url.startsWith("/friends/") && method === "delete") {
    const id = Number(url.split("/")[2]);
    friends = friends.filter((f) => f.id !== id);
    return ok({}, 204);
  }
  if (url.startsWith("/friends/requests/")) return ok({}); // 수락/거절

  // ── 활동 상태 ──
  if (url === "/presence/heartbeat") return ok({}, 204);

  // ── 부적 ──
  if (url === "/talismans/received/read") {
    const t = received.find((r) => r.date === config.params?.date);
    if (t) t.isRead = true;
    return ok({});
  }
  if (url === "/talismans/received") return ok(received.map((r) => ({ ...r })));
  if (url === "/talismans/unread") {
    const items = received.filter((r) => !r.isRead).map((r) => ({ id: r.id, senderName: r.senderName, date: r.date }));
    return ok({ count: items.length, items });
  }
  if (url === "/talismans" && method === "post") {
    const { recordId } = body(config);
    const f = friends.find((x) => x.pendingReport?.recordId === recordId);
    if (f) f.pendingReport = null; // 보냈으니 아이콘이 사라지도록(목록 새로고침 시)
    return ok({}, 201);
  }

  // ── Flow 추천 ──
  if (url.match(/^\/api\/flows\/\d+\/recommend$/) && method === "post") {
    return ok({
      recommendations: [
        { title: "같은 상황 다른 해석 써보기", description: "가능성을 늘리면 마음이 가벼워져요." },
        { title: "10분만 핸드폰 뒤집어 두기", description: "확인 충동이 오면 잠깐 멀어져봐요." },
        { title: "오늘 든 생각 한 줄로 정리", description: "머릿속에 남은 걸 짧게 꺼내봐요." },
      ],
    });
  }

  // 그 외는 빈 응답
  return ok({});
}
