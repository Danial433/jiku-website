<template>
  <CompanionFrame id="dancer" :label="labels.dancer" :hint="labels.moveHint" :floating="floating">
    <template #default="{ wasDragged }">
      <div ref="boxRef" class="dancer" @click="!wasDragged() && togglePause()">
        <!--
          Frames decoded from the original kona_dancer SWF (160 alpha bitmaps,
          178-frame timeline at 15 fps), packed into one atlas. No Flash runtime.
        -->
        <canvas
          ref="canvasRef"
          :width="meta ? meta.width : 215"
          :height="meta ? meta.height : 156"
          class="block"
          role="img"
          :aria-label="labels.dancerArt"
        ></canvas>

        <!-- Visible pause / play control (hover or focus inside the companion). -->
        <button
          type="button"
          class="win-btn dancer-toggle"
          :aria-label="paused ? labels.playDancer : labels.pauseDancer"
          :aria-pressed="paused"
          @pointerdown.stop
          @click.stop="togglePause"
        >
          <Icon :icon="paused ? 'pixelarticons:play' : 'pixelarticons:pause'" class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </template>
  </CompanionFrame>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import CompanionFrame from "./CompanionFrame.vue";
import { useCompanions } from "@/composables/useCompanions";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

defineProps({ floating: { type: Boolean, default: true } });

const base = import.meta.env.BASE_URL;
const { dancerPaused, setDancerPaused } = useCompanions();
const { currentLanguage } = useLanguage();
const labels = computed(() => text[currentLanguage.value].companions);

const boxRef = ref(null);
const canvasRef = ref(null);
const meta = ref(null);
const paused = computed(() => dancerPaused.value);
const onScreen = ref(true);

let atlas = null;
let frameIndex = 0;
let raf = 0;
let last = 0;
let observer = null;

function togglePause() {
  setDancerPaused(!paused.value);
}

function draw() {
  const ctx = canvasRef.value?.getContext("2d");
  if (!ctx || !atlas || !meta.value) return;

  const [x, y, w, h, ox, oy] = meta.value.frames[meta.value.sequence[frameIndex]];
  ctx.clearRect(0, 0, meta.value.width, meta.value.height);
  ctx.drawImage(atlas, x, y, w, h, ox, oy, w, h);
}

function tick(time) {
  raf = requestAnimationFrame(tick);
  const interval = 1000 / meta.value.fps;
  if (time - last < interval) return;
  // Keep the cadence even if a frame was late, without fast-forwarding.
  last = time - ((time - last) % interval);
  frameIndex = (frameIndex + 1) % meta.value.sequence.length;
  draw();
}

function start() {
  if (raf || !atlas || paused.value || !onScreen.value) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
}

watch([paused, onScreen], () => {
  stop();
  start();
});

onMounted(async () => {
  // Only animate while the dancer is actually visible on screen.
  observer = new IntersectionObserver(([entry]) => {
    onScreen.value = entry.isIntersecting;
  });
  observer.observe(boxRef.value);

  // The ~900 KB atlas waits until the browser is idle, so it never competes
  // with the page's own content on first load.
  await new Promise((resolve) =>
    "requestIdleCallback" in window ? requestIdleCallback(resolve, { timeout: 2500 }) : setTimeout(resolve, 600)
  );

  try {
    const [json, image] = await Promise.all([
      fetch(`${base}lucky-star/dancer.json`).then((r) => r.json()),
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = `${base}lucky-star/dancer-atlas.webp`;
      })
    ]);
    meta.value = json;
    atlas = image;
    // Wait for the canvas to take the real frame size before the first draw.
    requestAnimationFrame(() => {
      draw();
      start();
    });
  } catch {
    // Assets missing: the companion stays an empty frame and does not animate.
  }
});

onUnmounted(() => {
  stop();
  observer?.disconnect();
});
</script>

<style scoped>
.dancer {
  position: relative;
  width: 215px;
  height: 156px;
}

/* Shown on hover and keyboard focus; always shown on touch screens. */
.dancer-toggle {
  position: absolute;
  left: 2px;
  bottom: 2px;
  min-height: 1.75rem;
  width: 1.75rem;
  justify-content: center;
  padding: 0;
  opacity: 0;
  transition: opacity 120ms ease-out;
}

:global(.companion:hover) .dancer-toggle,
:global(.companion:focus-within) .dancer-toggle,
.dancer-toggle[aria-pressed="true"] {
  opacity: 1;
}

@media (hover: none) {
  .dancer-toggle {
    opacity: 1;
    min-height: 2.75rem;
    width: 2.75rem;
  }
}
</style>
