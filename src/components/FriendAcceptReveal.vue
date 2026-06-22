<script setup>
import mainPen from '../assets/MSJ-character/mainPen.png'

defineProps({
  friend: { type: Object, required: true },
})
const emit = defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <div class="fr-bg" @click="emit('close')">
      <div class="fr-stage" @click.stop>
        <div class="fr-halo" />
        <div class="fr-rays" />
        <div class="fr-rays fr-rays2" />

        <div class="fr-char">
          <img :src="mainPen" width="130" height="130" style="display:block;object-fit:contain" />
        </div>

        <div class="fr-text">
          <p class="hand" style="font-size: 15px; color: #ffd98a; margin: 0 0 6px; letter-spacing: .04em">
            {{ friend.from }}님과 친구가 됐어요!
          </p>
          <p class="hand" style="font-size: 28px; color: #fff; margin: 0 0 20px; line-height: 1.4">
            이제 서로의 낙서를<br />볼 수 있어요
          </p>
          <button class="fr-btn hand" @click="emit('close')">확인</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.fr-bg {
  position: fixed; inset: 0; z-index: 400;
  background: radial-gradient(circle at 50% 42%, rgba(20,40,20,.74), rgba(8,18,8,.94));
  display: flex; align-items: center; justify-content: center;
  animation: frFade .5s ease both;
  cursor: pointer;
}
@keyframes frFade { from { opacity: 0 } to { opacity: 1 } }

.fr-stage {
  position: relative; display: flex; flex-direction: column; align-items: center;
  cursor: default;
}

.fr-halo {
  position: absolute; top: -86px; left: 50%; width: 420px; height: 420px;
  transform: translateX(-50%);
  background: radial-gradient(circle,
    rgba(150,230,150,.85) 0%,
    rgba(110,210,120,.45) 26%,
    rgba(80,190,100,.18) 48%,
    rgba(60,180,80,0) 72%);
  border-radius: 50%; filter: blur(8px);
  animation: frGlow 3.4s ease-in-out infinite;
  z-index: 0;
}
@keyframes frGlow {
  0%, 100% { transform: translateX(-50%) scale(1); opacity: .9 }
  50%       { transform: translateX(-50%) scale(1.08); opacity: 1 }
}

.fr-rays {
  position: absolute; top: -150px; left: 50%; width: 520px; height: 520px;
  margin-left: -260px; z-index: 1; border-radius: 50%;
  background: repeating-conic-gradient(from 0deg,
    rgba(160,230,160,0) 0deg,
    rgba(160,230,160,.42) 3deg,
    rgba(160,230,160,0) 9deg);
  -webkit-mask: radial-gradient(circle, #000 6%, rgba(0,0,0,.5) 30%, transparent 62%);
  mask: radial-gradient(circle, #000 6%, rgba(0,0,0,.5) 30%, transparent 62%);
  filter: blur(3px);
  animation: frSpin 44s linear infinite, frPop .7s ease both;
}
.fr-rays2 {
  background: repeating-conic-gradient(from 4deg,
    rgba(190,240,190,0) 0deg,
    rgba(190,240,190,.3) 1.6deg,
    rgba(190,240,190,0) 6deg);
  filter: blur(5px); opacity: .8;
  animation: frSpinRev 60s linear infinite, frPop .7s ease both;
}
@keyframes frSpin { from { transform: rotate(0) } to { transform: rotate(360deg) } }
@keyframes frSpinRev { from { transform: rotate(0) } to { transform: rotate(-360deg) } }
@keyframes frPop { from { opacity: 0 } to { opacity: 1 } }

.fr-char {
  position: relative; z-index: 2; line-height: 0;
  filter: drop-shadow(0 0 18px rgba(110,210,120,.8));
  animation: frChar .7s cubic-bezier(.2,.8,.3,1.5) both, frFloat 3.4s ease-in-out 0.7s infinite;
}
@keyframes frChar {
  0%   { opacity: 0; transform: translateY(24px) scale(.4) rotate(-12deg) }
  100% { opacity: 1; transform: translateY(0) scale(1) rotate(0) }
}
@keyframes frFloat {
  0%, 100% { transform: translateY(0) }
  50%       { transform: translateY(-8px) }
}

.fr-text {
  position: relative; z-index: 2; text-align: center; margin-top: 22px;
  max-width: 360px; padding: 0 20px;
  animation: frUp .5s ease .5s both;
}
@keyframes frUp { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }

.fr-btn {
  border: 2.6px solid #d4f4d4; background: #5aa860;
  color: #fff; font-size: 18px; padding: 10px 30px; border-radius: 30px;
  cursor: pointer; transition: transform .15s, background .15s, box-shadow .15s;
  box-shadow: 0 6px 18px rgba(90,168,96,.45);
}
.fr-btn:hover { transform: translateY(-2px); background: #6bbf72; box-shadow: 0 9px 22px rgba(90,168,96,.55) }
.fr-btn:active { transform: scale(.96) }
</style>
