<template>
  <!--
    らき☆すた ミニタイピングゲーム (らき☆すたタイピング１.exe / ３.exe: the same
    program with Konata or Minami art), recreated from the original HSP 3 script
    and its embedded files; reference and deviations in
    plans/lucky-star-box-typing-player.md.

    Borderless 400x220 window shaped by the mask picture (black = see-through).
    The script below follows the original's labels step by step: title, input
    choice, keyboard slide-in, seven questions on one ~64 s time budget, then
    clear (best time) or game over. Every mouse press drags the window first;
    a button acts when the press ends, as in the original.
  -->
  <div class="acc-layer" :style="{ zIndex: win.z }" :data-app-window="id" tabindex="-1">
    <section
      v-show="win.state === 'open'"
      ref="rootRef"
      class="acc-window"
      :style="{ left: `${pos.x}px`, top: `${pos.y}px`, width: '400px', height: '220px', clipPath: region }"
      tabindex="-1"
      :aria-label="title"
      @pointerdown="onPointerDown"
      @keydown="onKeydown"
    >
      <canvas ref="canvasRef" width="400" height="220" class="acc-canvas"></canvas>

      <!-- The art's own buttons, made reachable by keyboard. Invisible until focused. -->
      <button
        type="button"
        class="acc-hot"
        style="left: 240px; top: 195px; width: 60px; height: 25px"
        aria-label="START"
        @click="onHotKey($event, 'start')"
      ></button>
      <button
        type="button"
        class="acc-hot"
        style="left: 376px; top: 1px; width: 24px; height: 24px"
        :aria-label="closeLabel"
        @click="onHotKey($event, 'close')"
      ></button>
      <template v-if="modeChoice">
        <button
          type="button"
          class="acc-hot"
          style="left: 31px; top: 91px; width: 59px; height: 19px"
          aria-label="カナ入力"
          @click="onHotKey($event, 'kana')"
        ></button>
        <button
          type="button"
          class="acc-hot"
          style="left: 171px; top: 91px; width: 59px; height: 19px"
          aria-label="ローマ字"
          @click="onHotKey($event, 'romaji')"
        ></button>
      </template>

      <p class="sr-only" aria-live="polite">{{ spoken }}</p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useAccessoryWindow } from "@/composables/useAccessoryWindow";
import { typingAssets } from "@/data/luckyStarBox";
import { fromSjis, toSjis } from "@/utils/sjis";

const props = defineProps({
  id: { type: String, required: true } // "typing1" (Konata) | "typing3" (Minami)
});

const { currentLanguage } = useLanguage();
const title = computed(() => text[currentLanguage.value].computer.typingTitle);
const closeLabel = computed(() => text[currentLanguage.value].window.close);

// Both programs sit in the same folder in the original, so they share one
// typing.ini: x, y and the best time.
const { win, pos, stored, save, startDrag, close, focus, activeId } = useAccessoryWindow(props.id, {
  storageKey: "jiku-typing",
  centre: [160, 100],
  limit: [320, 200]
});

const rootRef = ref(null);
const canvasRef = ref(null);
const region = ref("none");
const spoken = ref("");
const modeChoice = ref(false);

// ---------- The original's tables ----------

// v0: key → its character, its kana (katakana, then hiragana).
const KEYS = [
  "0ワわ", "1ヌぬ", "2フふ", "3アあ", "4ウう", "5エえ", "6オお", "7ヤや", "8ユゆ", "9ヨよ",
  "Aチち", "Bコこ", "Cソそ", "Dシし", "Eイい", "Fハは", "Gキき", "Hクく", "Iニに", "Jマま",
  "Kノの", "Lリり", "Mモも", "Nミみ", "Oラら", "Pセせ", "Qタた", "Rスす", "Sトと", "Tカか",
  "Uナな", "Vヒひ", "Wテて", "Xサさ", "Yンん", "Zツつ", ":ケけ", ";レれ", ",ネね", "-ホほ",
  ".ルる", "/メめ", "@゛゛", "[゜゜", "\\ーー", "]ムむ", "^ヘへ", "\\ロろ"
];
const KEY_BYTES = KEYS.map((k) => ({ abc: toSjis(k[0]), kana: toSjis(k[1]) }));

// v1: each key's top-left on the keyboard picture (17x18 keys).
const KEY_POS = [
  [153, 0], [0, 0], [17, 0], [34, 0], [51, 0], [68, 0], [85, 0], [102, 0], [119, 0], [136, 0],
  [13, 37], [90, 55], [56, 55], [47, 37], [43, 18], [64, 37], [81, 37], [98, 37], [128, 18], [115, 37],
  [132, 37], [149, 37], [124, 55], [107, 55], [145, 18], [162, 18], [9, 18], [60, 18], [30, 37], [77, 18],
  [111, 18], [73, 55], [26, 18], [39, 55], [94, 18], [22, 55], [183, 37], [166, 37], [141, 55], [170, 0],
  [158, 55], [175, 55], [179, 18], [196, 18], [204, 0], [200, 37], [187, 0], [192, 55]
];

// The original reads each key as the plain (unshifted) character it has on a
// Japanese keyboard: letters always upper case, Shift and Caps Lock ignored.
// Here keys are read by position on a JIS keyboard (KeyboardEvent.code), which
// is what the on-screen keyboard shows and what the original gets on Japanese
// Windows. Both ¥ and ろ give "\" (ロ or ー), as there.
const JIS = {
  Minus: "-", Equal: "^", IntlYen: "\\", BracketLeft: "@", BracketRight: "[", Backslash: "]",
  Semicolon: ";", Quote: ":", Comma: ",", Period: ".", Slash: "/", IntlRo: "\\"
};

function keyChar(code) {
  if (/^Key[A-Z]$/.test(code)) return code.charCodeAt(3);
  if (/^Digit[0-9]$/.test(code)) return code.charCodeAt(5);
  return JIS[code] ? JIS[code].charCodeAt(0) : 0;
}

// ---------- Drawing (HSP gcopy / mes / boxf on a canvas) ----------

const FONT = '"MS Gothic", "ＭＳ ゴシック", "Osaka-Mono", monospace';
const WHITE = "rgb(255, 255, 255)";

let ctx = null;
let base = null; // buffer 7: the window art
let item = null; // buffer 5: buttons (black see-through)
let keys = { abc: null, kana: null }; // buffer 3 (black see-through)
let keyboard = null; // the picture chosen for this game
let keyCells = null; // buffer 4: row 0 keys up, row 74 keys lit

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function canvasOf(img) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  c.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0);
  return c;
}

// gmode 2: pure black pixels are not copied.
function keyBlack(img) {
  const c = canvasOf(img);
  const g = c.getContext("2d");
  const data = g.getImageData(0, 0, c.width, c.height);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i] === 0 && px[i + 1] === 0 && px[i + 2] === 0) px[i + 3] = 0;
  }
  g.putImageData(data, 0, 0);
  return c;
}

// The window region: every non-black pixel of the mask picture, as the
// original builds it (rows of runs, merged while they repeat).
function maskRegion(img) {
  const c = canvasOf(img);
  const px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  const rows = [];
  for (let y = 0; y < c.height; y++) {
    const runs = [];
    let start = -1;
    for (let x = 0; x <= c.width; x++) {
      const i = (y * c.width + x) * 4;
      const on = x < c.width && (px[i] || px[i + 1] || px[i + 2]);
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        runs.push([start, x]);
        start = -1;
      }
    }
    rows.push(runs);
  }
  let path = "";
  for (let y = 0; y < rows.length; ) {
    const key = JSON.stringify(rows[y]);
    let end = y + 1;
    while (end < rows.length && JSON.stringify(rows[end]) === key) end++;
    for (const [l, r] of rows[y]) path += `M${l} ${y}H${r}V${end}H${l}Z`;
    y = end;
  }
  return `path('${path}')`;
}

function copy(src, sx, sy, w, h, dx = sx, dy = sy) {
  const sw = Math.min(w, src.width - sx);
  const sh = Math.min(h, src.height - sy);
  if (sw > 0 && sh > 0) ctx.drawImage(src, sx, sy, sw, sh, dx, dy, sw, sh);
}

// mes: text with its top at y. Every message uses MS Gothic, bold.
function mes(str, x, y, size, color = WHITE) {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textBaseline = "top";
  ctx.fillText(str, x, y);
}

// ---------- Game state (the original's variables) ----------

let phase = 1; // v13: 1 title, 2 input choice, 3 playing, 4 result
let hover = 0; // v14: 17 START, 18 ×, 19 カナ入力, 20 ローマ字, -1 none
let drawnHover = 100; // v15
let kana = false; // v12
let best = Number.isFinite(stored.best) ? stored.best : -1; // v22 (seconds, lower is better)
let lines = []; // dwords.txt
let count = 0; // v16
let wordIndex = 0; // v17
let target = new Uint8Array(0); // v8, Shift-JIS bytes
let typed = 0; // v18 (bytes)
let lastKey = -1; // v19
let budget = 0; // v38
let left = 0; // v39
let seconds = 0; // v41
let lastSecond = -1; // v42
let closing = false; // v37
let restart = false; // v44
let done = false; // v47
let keysOn = false; // onkey
let mouse = { x: -1, y: -1 }; // live pointer, window coordinates
let mx = -1; // v45 / v46: sampled once per loop
let my = -1;

const sounds = {};
function sound(n) {
  const a = sounds[n];
  if (!a) return;
  a.currentTime = 0;
  a.play().catch(() => {});
}

// ---------- Timing ----------

const STOP = Symbol("stop");
let alive = true;

async function wait(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
  if (!alive) throw STOP;
}

// ---------- *L15: START, × and the input buttons ----------

function drawButtons() {
  if (hover === drawnHover) return;
  if (hover === 17) copy(item, 120, 0, 60, 25, 239, 194);
  else copy(item, 180, 0, 60, 30, 239, 194);
  if (hover === 18) copy(item, 240, 0, 25, 25, 375, 0);
  else copy(item, 300, 0, 25, 25, 375, 0);
  if (phase !== 2) return;
  copy(item, hover === 19 ? 120 : 180, 80, 60, 20, 30, 90);
  copy(item, hover === 20 ? 0 : 60, 80, 60, 20, 170, 90);
  drawnHover = hover;
}

// *L18: clear the message panel. *L23: clear the question lines.
function clearPanel() {
  hover = -1;
  copy(base, 10, 10, 240, 110);
  drawButtons();
}

function clearQuestion() {
  copy(base, 10, 17, 240, 65);
}

// *L22 (drawn over the last one, never cleared: the digits pile up as in the original)
function drawLeft() {
  mes(`残り問題数：あと${left}問`, 19, 106, 10);
}

// *L26: the time bar (boxf includes its end pixels).
function drawGauge() {
  const end = (150 * budget) / 2000 + 70;
  ctx.fillStyle = WHITE;
  ctx.fillRect(70, 95, 151, 6);
  if (budget > 0) {
    ctx.fillStyle = "rgb(255, 0, 0)";
    ctx.fillRect(70, 95, Math.trunc(end) - 69, 6);
  }
}

function keyUp(i) {
  const [x, y] = KEY_POS[i];
  ctx.drawImage(keyCells, x, y, 17, 18, x + 7, y + 132, 17, 18);
}

function keyLit(i) {
  const [x, y] = KEY_POS[i];
  ctx.drawImage(keyCells, x, y + 74, 17, 18, x + 7, y + 132, 17, 18);
}

// ---------- *L16: wait for START, × or an input button ----------

async function waitButtons() {
  restart = false;
  closing = false;
  done = false;
  while (!done) {
    mx = mouse.x;
    my = mouse.y;
    hover = -1;
    if (mx > 245 && mx < 295 && my > 198 && my < 217) hover = 17;
    if (mx > 380 && mx < 395 && my > 5 && my < 20) hover = 18;
    if (phase === 2) {
      if (mx > 30 && mx < 90 && my > 90 && my < 110) hover = 19;
      if (mx > 170 && mx < 230 && my > 90 && my < 110) hover = 20;
    }
    drawButtons();
    await wait(30);
    if (closing || restart) done = true;
  }
}

// ---------- *L24: one question (keys on) ----------

// The original's loop waits 30 ms a turn; measured, 2000 turns took 64 s.
const TURN_MS = 32;

async function typeQuestion() {
  done = false;
  lastKey = -1;
  keysOn = true;
  let next = performance.now();
  while (!done) {
    const second = new Date().getSeconds();
    if (second !== lastSecond) {
      seconds += 1;
      lastSecond = second;
    }
    budget -= 1;
    mx = mouse.x;
    my = mouse.y;
    hover = -1;
    if (mx > 239 && mx < 300 && my > 194 && my < 220) hover = 17;
    if (mx > 375 && mx < 400 && my > 0 && my < 25) hover = 18;
    drawButtons();
    drawGauge();
    next += TURN_MS;
    await wait(Math.max(0, next - performance.now()));
    if (closing || restart || typed === target.length || budget === 0) done = true;
  }
  keysOn = false;
  if (lastKey !== -1) keyUp(lastKey);
}

// *L30: a key while a question is up.
function onGameKey(c) {
  if (c < 44 || c > 94) return;
  let i;
  let alt = 0;
  if (c < 48) i = c - 6;
  else if (c < 58) i = c - 48;
  else if (c < 60) i = c - 22;
  else if (c < 64) return;
  else if (c < 65) i = c - 22;
  else if (c < 91) i = c - 55;
  else if (c === 91) i = 43;
  else if (c === 92) {
    i = 47;
    alt = 44;
  } else if (c === 93) i = 45;
  else i = 46;

  if (lastKey !== -1) keyUp(lastKey);
  lastKey = i;
  keyLit(i);

  const size = kana ? 2 : 1;
  const want = kana ? KEY_BYTES[i].kana : KEY_BYTES[i].abc;
  const also = kana && alt ? KEY_BYTES[alt].kana : null;
  const part = target.slice(typed, typed + size);
  const same = (a) => a && a.length === part.length && a.every((b, k) => b === part[k]);
  if (same(want) || same(also)) {
    typed += size;
    mes(fromSjis(target.slice(0, typed)), 10, 50, 14, "rgb(255, 0, 0)");
    sound(2);
  } else {
    sound(4);
  }
}

// ---------- The program ----------

async function run() {
  for (;;) {
    // *L14: title
    phase = 1;
    hover = 0;
    modeChoice.value = false;
    copy(base, 0, 0, 400, 220);
    drawButtons();
    mes("出てくる文章を時間内に正確に入力してくだ", 19, 17, 10);
    mes("さい。時間がなくなるとゲームオーバーです", 19, 32, 10);
    mes("STARTボタンを押すとゲームが始まります。", 19, 47, 10);
    if (best !== -1) mes(`ただいまのハイスコアは ${best} 秒です`, 19, 77, 10, "rgb(255, 200, 100)");
    spoken.value = "出てくる文章を時間内に正確に入力してください。時間がなくなるとゲームオーバーです。STARTボタンを押すとゲームが始まります。";
    await waitButtons();
    if (closing) return quit();

    // Input choice (START here also starts, in ローマ字)
    phase = 2;
    kana = false;
    hover = 0;
    clearPanel();
    modeChoice.value = true;
    mes("ゲームを開始します！キーボードの入力方法", 19, 17, 10);
    mes("を選んでください。", 19, 32, 10);
    mes("かな入力とローマ字入力が選択できます", 19, 47, 10);
    spoken.value = "ゲームを開始します！キーボードの入力方法を選んでください。かな入力とローマ字入力が選択できます";
    await waitButtons();
    modeChoice.value = false;
    if (closing) return quit();
    kana = hover === 19;
    keyboard = kana ? keys.kana : keys.abc;

    // The keyboard slides in.
    await wait(140);
    for (let h = 10; h <= 70; h += 10) {
      copy(base, 7, 132, 221, 74);
      copy(keyboard, 0, 143 - h, 221, 74, 7, 132);
      await wait(10);
    }
    keyCells = document.createElement("canvas");
    keyCells.width = 221;
    keyCells.height = 148;
    const g = keyCells.getContext("2d");
    g.drawImage(canvasRef.value, 7, 132, 221, 74, 0, 0, 221, 74);
    g.drawImage(base, 7, 132, 221, 74, 0, 74, 221, 74);
    g.drawImage(keyboard, 0, 0, 221, 74, 0, 74, 221, 74);

    phase = 3;
    budget = 2000;
    left = 7;
    wordIndex = Math.floor(Math.random() * count);
    clearPanel();
    mes("それではゲームスタートです", 19, 30, 10);
    await wait(500);
    mes("出題文を時間内に入力してください。START", 19, 50, 10);
    mes("ボタンでゲームをはじめからやり直せます。", 19, 70, 10);
    mes("残り時間", 19, 90, 10);
    await wait(500);
    seconds = 0;
    lastSecond = -1;

    // *L21: seven questions in a row from a random one
    restart = false;
    for (;;) {
      hover = 0;
      typed = 0;
      sound(3);
      drawLeft();
      clearQuestion();
      const line = wordIndex * 3 + 1;
      wordIndex += 1;
      if (wordIndex >= count) wordIndex = 0;
      const prompt = lines[line] || "";
      const answer = (kana ? lines[line + 2] : lines[line + 1]) || "";
      target = toSjis(answer);
      mes(prompt, 10, 30, 14);
      mes(answer, 10, 50, 14, "rgb(255, 255, 200)");
      spoken.value = `${prompt} ${answer}`;
      await typeQuestion();
      if (closing) return quit();
      if (restart) break;
      if (typed === target.length) {
        left -= 1;
        if (left > 0) continue;
      }
      break;
    }
    if (restart) continue;

    // Result
    phase = 4;
    hover = 0;
    drawLeft();
    await wait(500);
    clearPanel();
    if (left === 0) {
      let note = "";
      if (best === -1 || best > seconds) {
        best = seconds;
        note = "ハイスコアです！";
        save({ best });
      }
      mes(` ${seconds} 秒でゲームクリアです。`, 19, 30, 14, "rgb(255, 200, 100)");
      await wait(100);
      mes(`${note}おめでとうございます！`, 19, 50, 10);
      await wait(300);
      mes("スタートボタンで最初からゲームが始まります", 19, 70, 10);
      spoken.value = `${seconds} 秒でゲームクリアです。${note}おめでとうございます！`;
      phase = 1;
      await waitButtons();
      if (closing) return quit();
    } else {
      mes("ゲームオーバー！", 80, 30, 14, "rgb(255, 100, 100)");
      mes("残念ながら時間切れでゲームオーバーです", 19, 50, 10);
      await wait(500);
      mes("もう一度挑戦しますか？スタートボタンで", 19, 65, 10);
      mes("また最初からゲームが始まります。", 19, 80, 10);
      spoken.value = "ゲームオーバー！残念ながら時間切れでゲームオーバーです";
      phase = 1;
      await waitButtons();
      if (closing) return quit();
    }
  }
}

// *L17: save x, y and the best time, then exit.
function quit() {
  save({ best });
  close();
}

// ---------- Mouse and keys ----------

function trackMouse(event) {
  const rect = rootRef.value?.getBoundingClientRect();
  if (!rect) return;
  mouse = { x: Math.floor(event.clientX - rect.left), y: Math.floor(event.clientY - rect.top) };
}

// *L13: every press drags the window first; on release, act on what the
// pointer was over (left button only).
function onPointerDown(event) {
  focus();
  rootRef.value?.focus({ preventScroll: true });
  if (event.button !== 0) return;
  trackMouse(event);
  startDrag(event, () => {
    save();
    if (hover === 17) {
      sound(1);
      restart = true;
    }
    if (hover === 18) {
      closing = true;
      sound(1);
    }
    if (phase === 2) {
      if (mx > 30 && mx < 90 && my > 90 && my < 110) {
        sound(1);
        done = true;
      }
      if (mx > 170 && mx < 230 && my > 90 && my < 110) {
        sound(1);
        done = true;
      }
    }
  });
}

// Enter / Space on the invisible buttons: the same as a click there.
function onHotKey(event, name) {
  if (event.detail !== 0) return; // pointer presses act on release, above
  sound(1);
  if (name === "start") restart = true;
  else if (name === "close") closing = true;
  else {
    hover = name === "kana" ? 19 : 20;
    done = true;
  }
}

function onKeydown(event) {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  const c = keyChar(event.code);
  if (!c) return;
  event.preventDefault();
  if (keysOn) onGameKey(c);
}

// ---------- Start up ----------

onMounted(async () => {
  window.addEventListener("pointermove", trackMouse);
  rootRef.value?.focus({ preventScroll: true });
  try {
    const skin = typingAssets.skins[props.id];
    const [baseImg, maskImg, itemImg, abcImg, kanaImg, words] = await Promise.all([
      loadImage(skin.base),
      loadImage(skin.mask),
      loadImage(typingAssets.item),
      loadImage(typingAssets.keyAbc),
      loadImage(typingAssets.keyKana),
      fetch(typingAssets.words).then((r) => r.arrayBuffer())
    ]);
    if (!alive || !canvasRef.value) return;
    base = baseImg;
    item = keyBlack(itemImg);
    keys = { abc: keyBlack(abcImg), kana: keyBlack(kanaImg) };
    region.value = maskRegion(maskImg);
    lines = new TextDecoder("shift_jis").decode(words).split(/\r?\n/);
    count = parseInt(lines[0], 10) || 0;
    if (count < 1 || count > 110) count = parseInt(lines[0].slice(0, 2), 10) || 1;
    for (const [n, src] of Object.entries(typingAssets.sounds)) {
      sounds[n] = new Audio(src);
      sounds[n].preload = "auto";
    }
    ctx = canvasRef.value.getContext("2d");
    await run();
  } catch (error) {
    if (error !== STOP) throw error;
  }
});

onUnmounted(() => {
  alive = false;
  window.removeEventListener("pointermove", trackMouse);
});

// Keys go to the game whenever its window is the active one.
watch(
  () => activeId.value === props.id,
  (active) => {
    if (active && !rootRef.value?.contains(document.activeElement)) rootRef.value?.focus({ preventScroll: true });
  }
);
</script>
