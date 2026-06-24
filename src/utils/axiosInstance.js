import axios from "axios";
import { useAuthStore } from "@/stores/auth";
import { mockAdapter } from "@/api/mock";

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "";

const axiosInstance = axios.create({
  baseURL,
  timeout: 30000,
});

// 데모 모드 — VITE_MOCK=1 로 dev 서버를 띄우면 백엔드/AI 없이 가짜 응답으로 화면 흐름을 확인할 수 있다.
// (npm run dev:mock). 플래그가 꺼져 있으면 실제 요청 그대로.
if (import.meta.env.VITE_MOCK === "1" || import.meta.env.VITE_MOCK === "true") {
  axiosInstance.defaults.adapter = mockAdapter;
  console.info("[MSJ] 데모(목) 모드 — 백엔드 호출이 가짜 응답으로 대체됩니다.");
}

axiosInstance.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.accessToken) {
    config.headers.Authorization = `Bearer ${auth.accessToken}`;
  }
  return config;
});

// 동시에 여러 요청이 401을 맞아도 /auth/refresh는 한 번만 호출하고 결과를 공유한다(중복 재발급 방지).
let refreshPromise = null;

function forceLogout() {
  // 재발급 불가(리프레시 만료/누락/회수) → 토큰 정리. 화면 이동은 App이 이벤트로 받아 처리한다.
  useAuthStore().clearAuth();
  window.dispatchEvent(new CustomEvent("msj:unauthorized"));
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url ?? "";
    // /auth/** 의 401은 "세션 만료"가 아니라 "자격 증명 실패"(예: 로그인 비밀번호 불일치)이므로
    // 재발급하지 않고 호출부가 직접 에러를 처리하게 둔다. (refresh 자체의 401도 여기서 걸러져 무한루프 방지)
    const isAuthEndpoint = url.includes("/auth/");

    // 액세스 토큰 만료(401)가 아니면 그대로 통과. _retry로 재발급 후 1회만 재시도하도록 제한.
    if (status !== 401 || isAuthEndpoint || original?._retry) {
      return Promise.reject(error);
    }

    const auth = useAuthStore();
    if (!auth.refreshToken) {
      forceLogout();
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      // 인터셉터를 타지 않는 순수 axios로 재발급 요청(만료된 access 헤더 주입/재귀 회피).
      refreshPromise ??= axios.post(`${baseURL}/auth/refresh`, {
        refreshToken: auth.refreshToken,
      });
      const { data } = await refreshPromise;
      refreshPromise = null;
      // 서버가 refreshToken을 회전시키므로 access/refresh를 모두 새 값으로 교체해야 한다.
      auth.setTokens(data.accessToken, data.refreshToken);
      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return axiosInstance(original); // 원래 요청 재시도
    } catch (e) {
      refreshPromise = null; // 다음 401에서 다시 시도할 수 있도록 초기화
      forceLogout();
      return Promise.reject(e);
    }
  }
);

export default axiosInstance;
