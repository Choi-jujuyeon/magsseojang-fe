import axios from "axios";
import { useAuthStore } from "@/stores/auth";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "",
  timeout: 30000,
});

axiosInstance.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.accessToken) {
    config.headers.Authorization = `Bearer ${auth.accessToken}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? "";
    // /auth/** 의 401은 "세션 만료"가 아니라 "자격 증명 실패"(예: 로그인 비밀번호 불일치)이므로
    // 토큰을 비우거나 로그인 페이지로 보내지 않고 호출부가 직접 에러를 처리하게 둔다.
    const isAuthEndpoint = url.includes("/auth/");
    if (error.response?.status === 401 && !isAuthEndpoint) {
      // 만료된 토큰 정리는 여기서 중앙 처리하고, 화면 이동은 App이 이벤트로 받아 처리한다.
      // (refresh 토큰 도입 시 이 지점에서 재발급 → 원요청 재시도로 확장)
      useAuthStore().clearAuth();
      window.dispatchEvent(new CustomEvent("msj:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
