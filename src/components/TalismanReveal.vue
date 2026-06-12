<script setup>
// 받은 부적 공개 — 화면이 까매지고 후광과 함께 부적이 나타남
import Doodles from './Doodles.vue'

defineProps({
  talisman: { type: Object, required: true },
})
const emit = defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <div class="tr-bg" @click="emit('close')">
      <div class="tr-stage" @click.stop>
        <!-- 후광: 부드러운 빛무리 + 은은한 광선 -->
        <div class="tr-halo" />
        <div class="tr-rays" />
        <div class="tr-rays tr-rays2" />

        <!-- 부적 -->
        <div class="tr-charm">
          <Doodles type="talisman" :size="128" />
        </div>

        <!-- 글귀 -->
        <div class="tr-text">
          <p class="hand" style="font-size: 15px; color: #ffd98a; margin: 0 0 6px; letter-spacing: .04em">
            {{ talisman.from }}님이 보낸 부적
          </p>
          <p class="hand" style="font-size: 30px; color: #fff; margin: 0 0 18px; line-height: 1.3">
            “{{ talisman.note }}”
          </p>
          <button class="tr-btn hand" @click="emit('close')">부적북에 담기</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tr-bg {
  position: fixed; inset: 0; z-index: 400;
  background: radial-gradient(circle at 50% 42%, rgba(40,30,16,.74), rgba(14,11,8,.94));
  display: flex; align-items: center; justify-content: center;
  animation: trFade .5s ease both;
  cursor: pointer;
}
@keyframes trFade { from { opacity: 0 } to { opacity: 1 } }

.tr-stage {
  position: relative; display: flex; flex-direction: column; align-items: center;
  cursor: default;
}

/* 후광 빛무리 — 부드럽게 번지는 빛 */
.tr-halo {
  position: absolute; top: -86px; left: 50%; width: 420px; height: 420px;
  transform: translateX(-50%);
  background: radial-gradient(circle,
    rgba(255,226,150,.85) 0%,
    rgba(255,205,110,.45) 26%,
    rgba(255,185,80,.18) 48%,
    rgba(255,180,60,0) 72%);
  border-radius: 50%; filter: blur(8px);
  animation: trGlow 3.4s ease-in-out infinite;
  z-index: 0;
}
@keyframes trGlow {
  0%, 100% { transform: translateX(-50%) scale(1); opacity: .9 }
  50%      { transform: translateX(-50%) scale(1.08); opacity: 1 }
}

/* 회전 광선 — conic 그라데이션을 흐릿하게 + 가장자리 페이드 */
.tr-rays {
  position: absolute; top: -150px; left: 50%; width: 520px; height: 520px;
  margin-left: -260px; z-index: 1; border-radius: 50%;
  background: repeating-conic-gradient(from 0deg,
    rgba(255,228,160,0) 0deg,
    rgba(255,228,160,.42) 3deg,
    rgba(255,228,160,0) 9deg);
  -webkit-mask: radial-gradient(circle, #000 6%, rgba(0,0,0,.5) 30%, transparent 62%);
  mask: radial-gradient(circle, #000 6%, rgba(0,0,0,.5) 30%, transparent 62%);
  filter: blur(3px);
  animation: trSpin 44s linear infinite, trPop .7s ease both;
}
.tr-rays2 {
  background: repeating-conic-gradient(from 4deg,
    rgba(255,238,190,0) 0deg,
    rgba(255,238,190,.3) 1.6deg,
    rgba(255,238,190,0) 6deg);
  filter: blur(5px); opacity: .8;
  animation: trSpinRev 60s linear infinite, trPop .7s ease both;
}
@keyframes trSpin { from { transform: rotate(0) } to { transform: rotate(360deg) } }
@keyframes trSpinRev { from { transform: rotate(0) } to { transform: rotate(-360deg) } }
@keyframes trPop { from { opacity: 0 } to { opacity: 1 } }

/* 부적 */
.tr-charm {
  position: relative; z-index: 2; line-height: 0;
  filter: drop-shadow(0 0 18px rgba(255,210,110,.8));
  animation: trCharm .7s cubic-bezier(.2,.8,.3,1.5) both, trFloat 3.4s ease-in-out 0.7s infinite;
}
@keyframes trCharm {
  0% { opacity: 0; transform: translateY(24px) scale(.4) rotate(-12deg) }
  100% { opacity: 1; transform: translateY(0) scale(1) rotate(0) }
}
@keyframes trFloat {
  0%, 100% { transform: translateY(0) }
  50% { transform: translateY(-8px) }
}

/* 글귀 */
.tr-text {
  position: relative; z-index: 2; text-align: center; margin-top: 22px;
  max-width: 360px; padding: 0 20px;
  animation: trUp .5s ease .5s both;
}
@keyframes trUp { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }

.tr-btn {
  border: 2.6px solid #fff3d6; background: #e8763c;
  color: #fff; font-size: 18px; padding: 10px 30px; border-radius: 30px;
  cursor: pointer; transition: transform .15s, background .15s, box-shadow .15s;
  box-shadow: 0 6px 18px rgba(232,118,60,.45);
}
.tr-btn:hover { transform: translateY(-2px); background: #f08544; box-shadow: 0 9px 22px rgba(232,118,60,.55) }
.tr-btn:active { transform: scale(.96) }

@media (prefers-reduced-motion: reduce) {
  .tr-rays, .tr-halo, .tr-charm { animation: none }
}
</style>
