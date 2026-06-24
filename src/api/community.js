import axiosInstance from "@/utils/axiosInstance";

// 커뮤니티 관련 API 함수 모음 (프로필 · 친구 · 활동상태 · 부적).
// 토큰 첨부/만료(401) 처리는 axiosInstance 인터셉터가 담당하므로 여기서는 순수 요청만 정의한다.
// 모든 함수는 axios 응답 Promise를 그대로 반환 → 호출부에서 `const { data } = await ...` 로 받는다.

/* ──────────────── 프로필 (Profile) — /me ──────────────── */

// 내 친구 코드 조회 — { code } (예: "MSJ-AB12CD"). 없으면 서버가 자동 발급해서 내려준다.
export function fetchFriendCode() {
  return axiosInstance.get("/me/friend-code");
}

// 프로필 수정 — 보낸 값으로 교체됨. { statusMessage?, themeColor?, accentColor? }
// statusMessage 100자 이하 / 색상은 hex(#RGB·#RRGGBB) — 유효성은 호출부에서 먼저 거른다.
// 응답: 교체된 { statusMessage, themeColor, accentColor }
export function updateProfile(patch) {
  return axiosInstance.patch("/me/profile", patch);
}

/* ──────────────── 친구 (Friend) — /friends ──────────────── */

// 친구 코드로 친구 요청 보내기 — 201
export function sendFriendRequest(code) {
  return axiosInstance.post("/friends/requests", { code });
}

// 내가 받은 대기중 요청 목록 — [{ id, requesterId, requesterNickname, createdAt }]
export function fetchFriendRequests() {
  return axiosInstance.get("/friends/requests");
}

// 요청 수락 — {id} = 요청 id (사용자 id 아님!)
export function acceptFriendRequest(requestId) {
  return axiosInstance.post(`/friends/requests/${requestId}/accept`);
}

// 요청 거절 — {id} = 요청 id
export function rejectFriendRequest(requestId) {
  return axiosInstance.post(`/friends/requests/${requestId}/reject`);
}

// 친구 목록 — [{ id, nickname, statusMessage, themeColor, accentColor, isActive, pendingReport }]
//   id = 친구의 사용자 id, isActive = 현재 활동중 여부
export function fetchFriends() {
  return axiosInstance.get("/friends");
}

// 지금 활동 중인 친구 수 — { ... }
export function fetchActiveFriendCount() {
  return axiosInstance.get("/friends/active-count");
}

// 친구 삭제 — {id} = "친구의 사용자 id" (요청 id 아님!). 204
export function deleteFriend(userId) {
  return axiosInstance.delete(`/friends/${userId}`);
}

/* ──────────────── 활동 상태 (Presence) — /presence ──────────────── */

// 내 활동 시각 갱신 — 로그인 상태에서 30초마다 주기 호출. 이 값으로 친구의 isActive가 결정된다.
export function sendHeartbeat() {
  return axiosInstance.post("/presence/heartbeat");
}

/* ──────────────── 부적/응원 (Talisman) — /talismans ──────────────── */

// 친구에게 부적 보내기 — { receiverId, recordId }. 같은 recordId 중복 발송 불가. 201
export function sendTalisman({ receiverId, recordId }) {
  return axiosInstance.post("/talismans", { receiverId, recordId });
}

// 받은 부적 목록(최신순, "부적북") — 기록(날짜) 단위로 묶여서 옴.
//   [{ date, emotionCategory, message, senderName, senderCount, isRead }]
//   senderCount = 같은 기록에 부적을 보낸 사람 수 / senderName = 대표(최근) 보낸 사람.
//   ※ 트리거 본문은 내려오지 않는다(받는 사람도 보낸 사람도 못 봄).
export function fetchReceivedTalismans() {
  return axiosInstance.get("/talismans/received");
}

// 안 읽은 부적 개수+목록 (알림 배지·토스트용) — { count, items: [{ senderName, date, ... }] }
export function fetchUnreadTalismans() {
  return axiosInstance.get("/talismans/unread");
}

// 부적 읽음 처리 — 카드(날짜) 단위. PATCH /talismans/received/read?date=YYYY-MM-DD. 200
export function markTalismanReadByDate(date) {
  return axiosInstance.patch("/talismans/received/read", null, { params: { date } });
}
