import { defineStore } from "pinia"; //Pinia에서 store를 만드는 함수 가져오기
import { ref, computed } from "vue"; //Vue에서 변하는 값(ref), 계산된 값(computed) 가져오기.

export const useAuthStore = defineStore("auth", () => {
  //store의 이름은 auth!

  const accesssToken = ref(""); //로그인 토큰을 저장할 곳
  const user = ref(null); //사용자 정보를 저장할 곳

  const isAuthenticated = computed(() => !!accesssToken.value); //!!는 값을 true/false로 바꿔줌!
  return { accesssToken, user, isAuthenticated }; //이 창고 밖에서도 이 값들을 쓸 수 있게 내보내는 곳!
});
