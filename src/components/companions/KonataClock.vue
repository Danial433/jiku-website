<template>
  <CompanionFrame id="clock" :label="labels.clock" :hint="labels.moveHint" :floating="floating">
    <template #default="{ wasDragged }">
      <div class="clock" @click="!wasDragged() && toggleReadout()">
        <img
          :src="`${base}lucky-star/clock-face.png`"
          width="220"
          height="200"
          alt=""
          class="pixel-art absolute inset-0"
          draggable="false"
        />

        <!-- Shadows first (offset 1px down-right, as in the original), then the hands. -->
        <span
          v-for="hand in handLayers"
          :key="hand.key"
          class="hand pixel-art"
          :style="hand.style"
          aria-hidden="true"
        ></span>

        <!--
          Digital readout drawn with the original clockct2 glyphs. Click the clock
          to show or hide it (the original's own behaviour was not recoverable,
          so this placement is a reconstruction).
        -->
        <span v-if="showReadout" class="readout" aria-hidden="true">
          <span
            v-for="(glyph, i) in readoutGlyphs"
            :key="i"
            class="glyph pixel-art"
            :style="glyph"
          ></span>
        </span>

        <time class="sr-only" :datetime="isoTime">{{ spokenTime }}</time>

        <!-- The art's own X button hides the companion (restore it from the tray). -->
        <button
          type="button"
          class="art-button close-hit"
          :aria-label="labels.hideClock"
          @pointerdown.stop
          @click.stop="setVisible('clock', false)"
        ></button>
      </div>
    </template>
  </CompanionFrame>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import CompanionFrame from "./CompanionFrame.vue";
import { useCompanions } from "@/composables/useCompanions";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

defineProps({ floating: { type: Boolean, default: true } });

const base = import.meta.env.BASE_URL;
const { setVisible } = useCompanions();
const { currentLanguage } = useLanguage();
const labels = computed(() => text[currentLanguage.value].companions);

// ---------- Time ----------

const now = ref(new Date());
let timer = null;

// Tick on the second boundary so the second hand never drifts.
function schedule() {
  timer = setTimeout(() => {
    now.value = new Date();
    schedule();
  }, 1000 - (Date.now() % 1000) + 5);
}

onMounted(schedule);
onUnmounted(() => clearTimeout(timer));

const isoTime = computed(() => now.value.toISOString());
const spokenTime = computed(() =>
  new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-US", {
    hour: "numeric",
    minute: "2-digit"
  }).format(now.value)
);

// ---------- Hands ----------
// clock-hands.png: 10px columns = hour, hour shadow, minute, minute shadow,
// second, second shadow (sheet rows 20-120 of the original GIF).
// Pivots were fitted against a screenshot of the running accessory:
// hub at face (140, 109); pivot rows 42 / 50 / 65 in this sheet.

const FACE_CENTER = { x: 140, y: 109 };
const HANDS = {
  hour: { column: 0, pivotX: 4.5, pivotY: 42.5 },
  minute: { column: 20, pivotX: 3.5, pivotY: 50.5 },
  second: { column: 40, pivotX: 3.5, pivotY: 65.5 }
};

const angles = computed(() => {
  const d = now.value;
  const s = d.getSeconds();
  const m = d.getMinutes() + s / 60;
  const h = (d.getHours() % 12) + m / 60;
  return { hour: h * 30, minute: m * 6, second: s * 6 };
});

function handStyle(name, shadow) {
  const hand = HANDS[name];
  const offset = shadow ? 1 : 0;
  return {
    left: `${FACE_CENTER.x - hand.pivotX + offset}px`,
    top: `${FACE_CENTER.y - hand.pivotY + offset}px`,
    backgroundImage: `url(${base}lucky-star/clock-hands.png)`,
    backgroundPosition: `-${hand.column + (shadow ? 10 : 0)}px 0`,
    transformOrigin: `${hand.pivotX}px ${hand.pivotY}px`,
    transform: `rotate(${angles.value[name]}deg)`
  };
}

const handLayers = computed(() => [
  { key: "hs", style: handStyle("hour", true) },
  { key: "ms", style: handStyle("minute", true) },
  { key: "ss", style: handStyle("second", true) },
  { key: "h", style: handStyle("hour", false) },
  { key: "m", style: handStyle("minute", false) },
  { key: "s", style: handStyle("second", false) }
]);

// ---------- Digital readout (original clockct2 glyphs) ----------

const showReadout = ref(false);
function toggleReadout() {
  showReadout.value = !showReadout.value;
}

// Glyph boxes in clock-digits.png, measured from the sheet.
const GLYPHS = {
  digit: (d) => ({ x: d * 10, y: 7, w: 10, h: 13, lift: 0 }),
  ":": { x: 136, y: 32, w: 3, h: 8, lift: 3 }
};

const readoutGlyphs = computed(() => {
  const d = now.value;
  const chars = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return [...chars].map((c) => {
    const g = c === ":" ? GLYPHS[":"] : GLYPHS.digit(Number(c));
    return {
      width: `${g.w}px`,
      height: `${g.h}px`,
      marginBottom: `${g.lift}px`,
      backgroundImage: `url(${base}lucky-star/clock-digits.png)`,
      backgroundPosition: `-${g.x}px -${g.y}px`
    };
  });
});
</script>

<style scoped>
.clock {
  position: relative;
  width: 220px;
  height: 200px;
}

.pixel-art {
  image-rendering: pixelated;
}

.hand {
  position: absolute;
  width: 10px;
  height: 100px;
  background-repeat: no-repeat;
  pointer-events: none;
}

.readout {
  position: absolute;
  left: 140px;
  top: 139px;
  display: flex;
  align-items: flex-end;
  gap: 1px;
  transform: translateX(-50%);
  pointer-events: none;
}

.glyph {
  display: block;
  background-repeat: no-repeat;
}

/* Invisible hit area over the art's own round X button (top right). */
.close-hit {
  position: absolute;
  top: 0;
  right: 0;
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  cursor: pointer;
}
</style>
