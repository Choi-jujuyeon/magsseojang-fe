import axiosInstance from "@/utils/axiosInstance";

// 인증 관련 API 함수 모음.
// 토큰 첨부/만료 처리는 axiosInstance 인터셉터가 담당하므로 여기서는 순수 요청만 정의한다.

// 회원가입 — 성공 시 201 (body 없음). 토큰 발급 안 됨 → 호출부에서 로그인 페이지로 이동.
export function signup({ email, password, nickname }) {
  return axiosInstance.post("/auth/signup", { email, password, nickname });
}

// 로그인 — 성공 시 { accessToken, tokenType } 반환 (최상위, data 래핑 없음).
export function login({ email, password }) {
  return axiosInstance.post("/auth/login", { email, password });
}

// 내 정보 조회 — Authorization 헤더 필수(인터셉터가 자동 첨부).
export function fetchMe() {
  return axiosInstance.get("/user/me");
}
