<template>
  <!--
    らき☆すた ミュージックプレイヤーこなた (ls-musicplayerkn.exe), recreated
    from the original HSP 3 script and its embedded art; reference and
    deviations in plans/lucky-star-box-typing-player.md.

    Borderless 300x136 window with the region CreateRoundRectRgn(0,0,300,136,15,15)
    gives. Mouse-down on ⏮ ▶ ■ ⏭ (x 149-175 / 180-206 / 211-237 / 242-268,
    y 97-123) acts at once and shows the pressed button for one frame; on the ×
    (x 281-299, y 1-19) closes; anywhere else drags. Music is the site's one
    audio (useMusicPlayer.js), so closing this window leaves it playing.
  -->
  <div class="acc-layer" :style="{ zIndex: win.z }" data-app-window="player" tabindex="-1">
    <section
      v-show="win.state === 'open'"
      ref="rootRef"
      class="acc-window"
      :style="{ left: `${pos.x}px`, top: `${pos.y}px`, width: '300px', height: '136px', clipPath: REGION }"
      tabindex="-1"
      :aria-label="title"
      @pointerdown="onPointerDown"
    >
      <canvas ref="canvasRef" width="300" height="136" class="acc-canvas"></canvas>

      <!-- The art's own buttons, made reachable by keyboard. Invisible until focused. -->
      <button
        v-for="hot in HOTSPOTS"
        :key="hot.id"
        type="button"
        class="acc-hot"
        :style="{ left: `${hot.x}px`, top: `${hot.y}px`, width: `${hot.w}px`, height: `${hot.h}px` }"
        :aria-label="labels[hot.id]"
        @click="onHotKey($event, hot.id)"
      ></button>

      <p class="sr-only" aria-live="polite">{{ status }}</p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useMusicPlayer } from "@/composables/useMusicPlayer";
import { regionPath, useAccessoryWindow } from "@/composables/useAccessoryWindow";
import { playerAssets } from "@/data/luckyStarBox";

// GetRegionData of CreateRoundRectRgn(0, 0, 300, 136, 15, 15) on Windows.
const REGION = regionPath([
  [6, 0, 293, 1],
  [4, 1, 295, 2],
  [2, 2, 297, 4],
  [1, 4, 298, 6],
  [0, 6, 299, 129],
  [1, 129, 298, 131],
  [2, 131, 297, 133],
  [4, 133, 295, 134],
  [6, 134, 293, 135]
]);

// The original's hit tests (x > left && x < right): [left + 1, right - 1].
const HOTSPOTS = [
  { id: "previous", x: 149, y: 97, w: 27, h: 27 },
  { id: "play", x: 180, y: 97, w: 27, h: 27 },
  { id: "stop", x: 211, y: 97, w: 27, h: 27 },
  { id: "next", x: 242, y: 97, w: 27, h: 27 },
  { id: "close", x: 281, y: 1, w: 19, h: 19 }
];
const BUTTON_X = [148, 179, 210, 241]; // pressed-button art, per flash 1-4

const FONT = '"MS Gothic", "ＭＳ ゴシック", "Osaka-Mono", monospace';
const INK = "rgb(250, 50, 0)";

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const title = computed(() => t.value.computer.playerTitle);
const labels = computed(() => ({ ...t.value.player, close: t.value.window.close }));

const { tracks, player, play, stop, previous, next, clearFlash } = useMusicPlayer();
const { win, pos, save, startDrag, close, focus } = useAccessoryWindow("player", {
  storageKey: "jiku-mplayer", // the original's mplayer.ini: x, y
  centre: [150, 65],
  limit: [320, 140]
});

const rootRef = ref(null);
const canvasRef = ref(null);

const status = computed(() => {
  const track = tracks[player.index].title;
  if (player.error) return `${track}: ${t.value.player.failed}`;
  return `${track}: ${player.playing ? t.value.player.playing : t.value.player.stopped}`;
});

// ---------- Mouse-down: a button, the ×, or drag ----------

const ACTIONS = { previous, play, stop, next, close: closeWindow };

function hit(x, y) {
  if (x > 280 && x < 300 && y > 0 && y < 20) return "close";
  if (y > 96 && y < 124) {
    if (x > 148 && x < 176) return "previous";
    if (x > 179 && x < 207) return "play";
    if (x > 210 && x < 238) return "stop";
    if (x > 241 && x < 269) return "next";
  }
  return null;
}

function onPointerDown(event) {
  focus();
  if (event.button !== 0) return;
  const rect = rootRef.value.getBoundingClientRect();
  const action = hit(event.clientX - rect.left, event.clientY - rect.top);
  if (action) {
    event.preventDefault();
    ACTIONS[action]();
  } else {
    startDrag(event, () => save());
  }
  rootRef.value?.focus({ preventScroll: true });
}

// Keyboard (Enter / Space) on the invisible buttons; pointer presses are
// handled on mouse-down above, like the original.
function onHotKey(event, id) {
  if (event.detail === 0) ACTIONS[id]();
}

// The original saves its position and exits; here the window closes and the
// music keeps playing (reopen it from D: or the taskbar).
function closeWindow() {
  save();
  close();
}

// ---------- Drawing (the original's main loop) ----------

let ctx = null;
let skin = null; // 300x272
let digits = null; // numbers.gif with black see-through (gmode 2)
let frame = 0;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// gmode 2: pure black pixels are not copied.
function keyBlack(img) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i] === 0 && px[i + 1] === 0 && px[i + 2] === 0) px[i + 3] = 0;
  }
  g.putImageData(data, 0, 0);
  return c;
}

function copy(src, sx, sy, w, h, dx = sx, dy = sy) {
  ctx.drawImage(src, sx, sy, w, h, dx, dy, w, h);
}

function digit(row, value, x) {
  copy(digits, value * 18, row * 25, 18, 25, x, 55);
}

function drawAll() {
  copy(skin, 0, 0, 300, 136);
  ctx.textBaseline = "top";
  ctx.fillStyle = INK;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText("らき☆すた　萌えドリル", 140, 24);
  drawFrame();
}

function drawFrame() {
  copy(skin, 131, 50, 151, 32);
  copy(skin, 148, 96, 121, 28);
  if (player.flash) {
    const x = BUTTON_X[player.flash - 1];
    copy(skin, x, 232, 28, 28, x, 96);
    clearFlash();
  }

  copy(skin, 140, 40, 100, 12);
  ctx.fillStyle = INK;
  ctx.font = `10px ${FONT}`;
  ctx.fillText(player.error ? t.value.player.failed : tracks[player.index].title, 140, 40);

  const track = String(player.index + 1).padStart(3, "0");
  digit(0, Number(track[1]), 155);
  digit(0, Number(track[2]), 175);
  const minutes = String(Math.floor(player.elapsed / 60)).padStart(3, "0");
  const seconds = String(player.elapsed % 60).padStart(3, "0");
  digit(1, Number(minutes.slice(-1)), 210);
  digit(1, Number(seconds[1]), 235);
  digit(1, Number(seconds[2]), 255);
}

function loop() {
  if (ctx && win.state === "open") drawFrame();
  frame = requestAnimationFrame(loop);
}

onMounted(async () => {
  rootRef.value?.focus({ preventScroll: true });
  try {
    const [skinImg, numbersImg] = await Promise.all([loadImage(playerAssets.skin), loadImage(playerAssets.numbers)]);
    if (!canvasRef.value) return;
    skin = skinImg;
    digits = keyBlack(numbersImg);
    ctx = canvasRef.value.getContext("2d");
    drawAll();
    frame = requestAnimationFrame(loop);
  } catch {
    // Art missing: the launcher is hidden in that case, so nothing to draw.
  }
});

onUnmounted(() => cancelAnimationFrame(frame));

// Redraw the title in the new language's error text, if one shows.
watch(currentLanguage, () => ctx && drawFrame());
</script>
