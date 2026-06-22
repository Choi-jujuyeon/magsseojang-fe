import { defineStore } from "pinia"; //Pinia에서 store를 만드는 함수 가져오기
import { ref, computed } from "vue"; //Vue에서 변하는 값(ref), 계산된 값(computed) 가져오기.

// localStorage 키 — 새로고침/탭 재진입 후에도 토큰을 유지해 이후 요청에 재사용한다.
const TOKEN_KEY = "msj.accessToken";
const REFRESH_KEY = "msj.refreshToken";
const USER_KEY = "msj.user";

function loadUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null; // 손상된 값이면 무시
  }
}

export const useAuthStore = defineStore("auth", () => {
  //store의 이름은 auth!

  const accessToken = ref(localStorage.getItem(TOKEN_KEY) || ""); //로그인 토큰 (localStorage에서 복원)
  const refreshToken = ref(localStorage.getItem(REFRESH_KEY) || ""); //재발급용 토큰 (회전됨)
  const user = ref(loadUser()); //사용자 정보 (localStorage에서 복원)

  const isAuthenticated = computed(() => !!accessToken.value); //!!는 값을 true/false로 바꿔줌!

  const persistAccess = (t) => { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); };
  const persistRefresh = (t) => { t ? localStorage.setItem(REFRESH_KEY, t) : localStorage.removeItem(REFRESH_KEY); };

  const setAuth = (token, userInfo) => {
    accessToken.value = token;
    user.value = userInfo;
    // 메모리 상태와 localStorage를 함께 갱신해 새로고침에도 살아남게 한다.
    persistAccess(token);
    if (userInfo) localStorage.setItem(USER_KEY, JSON.stringify(userInfo));
    else localStorage.removeItem(USER_KEY);
  };

  // 로그인/재발급 시 토큰 쌍을 함께 저장. 서버가 refreshToken을 회전시키므로 둘 다 새로 갱신해야 한다.
  const setTokens = (access, refresh) => {
    accessToken.value = access;
    refreshToken.value = refresh;
    persistAccess(access);
    persistRefresh(refresh);
  };

  const clearAuth = () => {
    accessToken.value = "";
    refreshToken.value = "";
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  };
  return { accessToken, refreshToken, user, isAuthenticated, clearAuth, setAuth, setTokens }; //이 창고 밖에서도 이 값들을 쓸 수 있게 내보내는 곳!
});
