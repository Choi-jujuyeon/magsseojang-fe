<script setup>
// S01 — 스플래시
import ScatterBg from '../components/ScatterBg.vue'
import Doodles from '../components/Doodles.vue'
import mainPen from '../assets/MSJ-character/mainPen.png'
import sun from '../assets/MSJ-icon/sun.png'
import cloud from '../assets/MSJ-icon/cloud.png'
import stars from '../assets/MSJ-icon/stars.png'
import heart from '../assets/MSJ-icon/heart.png'
import flower from '../assets/MSJ-icon/flower.png'
import sparkle from '../assets/MSJ-icon/sparkle.png'
import butterfly from '../assets/MSJ-icon/butterfly.png'
import rainbow from '../assets/MSJ-icon/rainbow.png'
import candy from '../assets/MSJ-icon/candy.png'
import music from '../assets/MSJ-icon/music.png'
import cat from '../assets/MSJ-icon/cat.png'
import crown from '../assets/MSJ-icon/crown.png'
import watermelon from '../assets/MSJ-icon/watermelon.png'
import spring from '../assets/MSJ-icon/Group-spring-bigger.png'

const SCATTER = [
  { src: sun,         size: 124, x: '5%',  y: '7%',  rot: -8,  op: 0.9 },
  { src: cloud,       size: 164, x: '60%', y: '5%',  rot: 0,   op: 0.85 },
  { src: stars,       size: 94,  x: '80%', y: '18%', rot: 12,  op: 0.85 },
  { src: heart,       size: 78,  x: '13%', y: '28%', rot: -10, op: 0.8 },
  { src: crown,       size: 84,  x: '42%', y: '6%',  rot: 5,   op: 0.8 },
  { src: flower,      size: 90,  x: '86%', y: '42%', rot: 6,   op: 0.8 },
  { src: sparkle,     size: 70,  x: '4%',  y: '50%', rot: 0,   op: 0.75 },
  { src: cat,         size: 92,  x: '72%', y: '30%', rot: -6,  op: 0.8 },
  { src: butterfly,   size: 106, x: '74%', y: '66%', rot: 8,   op: 0.8 },
  { src: rainbow,     size: 134, x: '52%', y: '79%', rot: -4,  op: 0.8 },
  { src: candy,       size: 80,  x: '26%', y: '80%', rot: -14, op: 0.8 },
  { src: music,       size: 84,  x: '9%',  y: '68%', rot: 5,   op: 0.75 },
  { src: watermelon,  size: 90,  x: '88%', y: '78%', rot: -8,  op: 0.8 },
]
</script>

<template>
  <div class="screen-anim" style="flex: 1; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px">
    <div class="splash-spring" :style="{ backgroundImage: `url(${spring}), linear-gradient(to bottom, var(--paper-2) 40%, var(--paper) 40%)` }" />
    <ScatterBg :items="SCATTER" />
    <div style="position: relative; z-index: 2; text-align: center; display: flex; flex-direction: column; align-items: center">
      <div style="animation: popIn .6s cubic-bezier(.2,.8,.3,1.2) both">
        <img :src="mainPen" width="168" height="168" style="display: block; object-fit: contain" />
      </div>
      <div class="hand" style="font-size: 84px; margin-top: 8px; letter-spacing: 3px; animation: popIn .6s .12s cubic-bezier(.2,.8,.3,1.2) both">막써장</div>
      <div style="position: relative; display: inline-block; margin-top: 4px; animation: screenIn .5s .3s both">
        <span class="hand-300" style="font-size: 30px; color: var(--ink-soft); white-space: nowrap">생각을 그냥 던져두는 곳</span>
        <div style="position: absolute; left: 0; right: 0; bottom: -10px">
          <Doodles type="underline" :size="300" color="#e8763c" />
        </div>
      </div>
    </div>
    <div style="position: absolute; bottom: 34px; display: flex; gap: 7px; z-index: 2">
      <span
        v-for="i in 3" :key="i"
        :style="{
          width: '9px', height: '9px', borderRadius: '50%', background: '#3f372c',
          opacity: 0.25, animation: `floaty 1s ${(i - 1) * 0.15}s infinite ease-in-out`,
        }"
      />
    </div>
  </div>
</template>

<style scoped>
.splash-spring {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 70px;
  background-repeat: no-repeat;
  background-size: 2560px auto;
  background-position: left center;
  pointer-events: none;
  z-index: 1;
}
</style>
