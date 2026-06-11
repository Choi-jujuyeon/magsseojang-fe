<template>
  <!-- 손그림 느낌을 내는 SVG turbulence 필터 정의 (전역에서 url(#wobA~D)로 참조) -->
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <defs>
      <filter id="wobA">
        <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
      </filter>
      <filter id="wobB">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="11" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.0" />
      </filter>
      <filter id="wobC">
        <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.0" />
      </filter>
      <filter id="wobD">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="2" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
      </filter>
    </defs>
  </svg>
</template>
