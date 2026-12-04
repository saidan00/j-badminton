<template>
  <svg class="court" viewBox="-40 -40 1420 690" aria-hidden="true">
    <g class="lines" fill="none" stroke-width="5">
      <rect class="floor" x="0" y="0" width="1340" height="610" />
      <path d="M0 46H1340 M0 564H1340 M76 0V610 M1264 0V610 M472 0V610 M868 0V610 M0 305H472 M868 305H1340" />
    </g>
    <line class="court-net" x1="670" y1="-28" x2="670" y2="638" stroke-width="6" stroke-dasharray="3 8" />
    <circle class="post" cx="670" cy="-28" r="9" />
    <circle class="post" cx="670" cy="638" r="9" />
  </svg>
</template>

<!-- Màu đặt bằng CSS vì thuộc tính fill/stroke của SVG không nhận var(). -->
<style scoped>
.lines {
  stroke: color-mix(in srgb, var(--white) 15%, transparent);
}

.floor {
  fill: color-mix(in srgb, var(--white) 2.5%, transparent);
}

.court-net {
  stroke: color-mix(in srgb, var(--white) 30%, transparent);
}

.post {
  fill: color-mix(in srgb, var(--white) 30%, transparent);
}

.court {
  position: fixed;
  left: 50%;
  top: 50%;
  width: min(1500px, 140vw);
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 0;
}

@media (max-width: 899px) {
  .court {
    width: min(150vh, 230vw);
    transform: translate(-50%, -50%) rotate(90deg);
  }
}
</style>
