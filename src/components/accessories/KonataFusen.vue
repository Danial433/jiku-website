<template>
  <!--
    らき☆すた 簡易付箋紙こなた (ls-fusenkn.exe), recreated from the original
    HSP 3 script and its embedded art. Measured against captures of the running
    program (docs: plans/lucky-star-box-fusen.md).

    Note: borderless 300x100 popup, its art drawn 1:1, the window region
    leaving the last column and row (and two corner pixels) see-through.
    Mouse-down on 書込む (x 187-229, y 1-19) opens the edit window; on the ×
    (x 281-299, y 1-19) saves and closes; anywhere else drags the note.
    Text: MS Gothic 12px, black, 30 Shift-JIS bytes per line from (10, 20),
    15px apart, at most 5 lines.
  -->
  <div class="fusen-layer" :style="{ zIndex: win.z }" data-app-window="notes" tabindex="-1">
    <section
      v-show="win.state === 'open'"
      ref="noteRef"
      class="fusen"
      :style="{ left: `${pos.x}px`, top: `${pos.y}px` }"
      tabindex="-1"
      :aria-label="title"
      @pointerdown="onNotePointerDown"
    >
      <img :src="fusenAssets.skin" width="300" height="100" alt="" draggable="false" class="fusen__skin" />

      <div v-show="!editing" class="fusen__text">
        <span v-for="(line, i) in lines" :key="i" class="fusen__line" :style="{ top: `${20 + i * 15}px` }">{{ line }}</span>
      </div>

      <!-- The art's own buttons, made reachable by keyboard. Invisible until focused. -->
      <button type="button" class="fusen__hot fusen__hot--write" aria-label="書込む" @click="onHotKey($event, openEditor)"></button>
      <button type="button" class="fusen__hot fusen__hot--close" :aria-label="closeLabel" @click="onHotKey($event, closeNote)"></button>
    </section>

    <!--
      Edit window (HSP screen 5): an ordinary captioned window, 300x150 client,
      no title text, opened at the note's position. Drawn with the desktop's
      own window frame, as the original takes the system's.
    -->
    <section
      v-if="editing"
      v-show="win.state === 'open'"
      class="fusen-edit win-window"
      :style="{ left: `${editPos.x}px`, top: `${editPos.y}px` }"
      role="dialog"
      aria-label="書込む"
    >
      <div class="win-titlebar fusen-edit__titlebar" @pointerdown="onEditTitlePointerDown">
        <img :src="fusenAssets.icon" width="16" height="16" alt="" class="fusen-edit__icon" />
        <span class="min-w-0 flex-1"></span>
        <!-- Minimize and (greyed) maximize as in the original; shown only. -->
        <span class="win-control fusen-edit__deco" aria-hidden="true">
          <svg width="8" height="7" viewBox="0 0 8 7"><rect x="0" y="5" width="6" height="2" fill="currentColor" /></svg>
        </span>
        <span class="win-control fusen-edit__deco is-disabled" aria-hidden="true">
          <svg width="9" height="9" viewBox="0 0 9 9"><path d="M0 0h9v9H0z M1 2v6h7V2z" fill="currentColor" fill-rule="evenodd" /></svg>
        </span>
        <!-- The original crashes here (runtime error, nothing saved); this cancels instead. -->
        <button type="button" class="win-control ml-0.5" :aria-label="closeLabel" @click="cancelEditor">
          <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
            <path d="M0 0h2v1H0z M6 0h2v1H6z M1 1h2v1H1z M5 1h2v1H5z M2 2h4v1H2z M3 3h2v1H3z M2 4h4v1H2z M1 5h2v1H1z M5 5h2v1H5z M0 6h2v1H0z M6 6h2v1H6z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div class="fusen-edit__client">
        <p class="fusen-edit__message">70文字を超えた分は入力されません</p>
        <input
          ref="inputRef"
          v-model="draft"
          type="text"
          class="fusen-edit__input"
          aria-label="70文字を超えた分は入力されません"
          @input="limitDraft"
        />
        <button type="button" class="fusen-edit__button" style="top: 100px" @click="cancelEditor">キャンセル</button>
        <button type="button" class="fusen-edit__button" style="top: 124px" @click="submitEditor">書込む</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { fusenAssets } from "@/data/luckyStarBox";
import { fromSjis, sjisMid, toSjis } from "@/utils/sjis";

const STORAGE_KEY = "jiku-fusen"; // { x, y, text }: the original's fusen.ini
const WIDTH = 300;
const HEIGHT = 100;

const { currentLanguage } = useLanguage();
const title = computed(() => text[currentLanguage.value].computer.fusenTitle);
const closeLabel = computed(() => text[currentLanguage.value].window.close);

const manager = useWindowManager();
const { viewport } = useCompanions();
const win = manager.windows.notes;

const noteRef = ref(null);
const inputRef = ref(null);

// ---------- fusen.ini ----------

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

const saved = load();
const note = ref(typeof saved?.text === "string" ? saved.text : "");

// First run: centred on the screen. A saved spot is used only if some of the
// note is still on screen, the same check as the original.
const pos = reactive({ x: Math.round(viewport.width / 2 - 150), y: Math.round(viewport.height / 2 - 50) });
if (
  saved &&
  Number.isFinite(saved.x) &&
  Number.isFinite(saved.y) &&
  saved.x < viewport.width &&
  saved.y < viewport.height &&
  saved.x > -WIDTH &&
  saved.y > -HEIGHT
) {
  pos.x = saved.x;
  pos.y = saved.y;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ x: pos.x, y: pos.y, text: note.value }));
  } catch {
    // Storage blocked: the note lasts for this visit only.
  }
}

// ---------- Text (byte-exact line breaks) ----------

const lines = computed(() => {
  const bytes = toSjis(note.value);
  const out = [sjisMid(bytes, 0, 30)];
  for (let i = 1; i < 5 && bytes.length > i * 30; i++) out.push(sjisMid(bytes, i * 30, 30));
  return out;
});

// ---------- Mouse-down: 書込む, ×, or drag ----------

function onNotePointerDown(event) {
  manager.focus("notes");
  if (event.button !== 0) return;
  const rect = noteRef.value.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  if (x > 280 && x < 300 && y > 0 && y < 20) {
    event.preventDefault();
    closeNote();
  } else if (x > 186 && x < 230 && y > 0 && y < 20) {
    event.preventDefault();
    openEditor();
  } else {
    startDrag(event, pos, () => save());
  }
}

// Keyboard (Enter / Space) on the invisible hot buttons. Pointer presses are
// handled on mouse-down above, like the original.
function onHotKey(event, action) {
  if (event.detail === 0) action();
}

// 1:1 drag, like the original's title-bar drag (no threshold, no clamping).
function startDrag(event, target, onDone) {
  event.preventDefault();
  const originX = event.clientX - target.x;
  const originY = event.clientY - target.y;
  const el = event.currentTarget;
  try {
    el.setPointerCapture(event.pointerId);
  } catch {
    // Not a live pointer (synthetic event): moves still arrive while over the note.
  }

  function move(e) {
    target.x = Math.round(e.clientX - originX);
    target.y = Math.round(e.clientY - originY);
  }
  function up() {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    onDone?.();
  }
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
}

function closeNote() {
  editing.value = false;
  save();
  manager.close("notes");
  nextTick(() => {
    const next = manager.activeId.value;
    const target = next
      ? document.querySelector(`[data-app-window="${next}"]`)
      : document.getElementById("jiku-launcher-button");
    target?.focus({ preventScroll: true });
  });
}

// ---------- Edit window ----------

const editing = ref(false);
const draft = ref("");
const editPos = reactive({ x: 0, y: 0 });

function openEditor() {
  draft.value = note.value;
  editPos.x = pos.x;
  editPos.y = pos.y;
  editing.value = true;
  // The original edit box opens with the caret, and the view, at the start.
  nextTick(() => {
    const input = inputRef.value;
    if (!input) return;
    input.focus();
    input.setSelectionRange(0, 0);
    input.scrollLeft = 0;
  });
}

// The input box takes at most 200 bytes.
function limitDraft() {
  let value = draft.value;
  while (toSjis(value).length > 200) value = Array.from(value).slice(0, -1).join("");
  if (value !== draft.value) draft.value = value;
}

// 書込む: keep the first 140 bytes (70 full-width characters). The original
// saves only on drag or close; this also saves here so a reload keeps it.
function submitEditor() {
  const bytes = toSjis(draft.value);
  note.value = bytes.length > 140 ? fromSjis(bytes.slice(0, 140)) : draft.value;
  editing.value = false;
  save();
  noteRef.value?.focus({ preventScroll: true });
}

function cancelEditor() {
  editing.value = false;
  noteRef.value?.focus({ preventScroll: true });
}

function onEditTitlePointerDown(event) {
  if (event.button !== 0 || event.target.closest("button")) return;
  startDrag(event, editPos);
}

// ---------- Focus ----------

onMounted(() => noteRef.value?.focus({ preventScroll: true }));

watch(
  () => manager.activeId.value === "notes",
  (active) => {
    if (active && !noteRef.value?.contains(document.activeElement)) {
      nextTick(() => noteRef.value?.focus({ preventScroll: true }));
    }
  }
);
</script>

<style scoped>
.fusen-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  outline: none;
}

/* The window region: CreateRoundRectRgn(0, 0, 300, 100, 1, 1) as Windows
   draws it, measured on a capture: x 0-298, y 0-98, with (298, 0) and
   (298, 98) cut. Everything outside shows the desktop and takes no clicks. */
.fusen {
  position: absolute;
  width: 300px;
  height: 100px;
  pointer-events: auto;
  cursor: default;
  user-select: none;
  touch-action: none;
  outline: none;
  clip-path: polygon(0 0, 298px 0, 298px 1px, 299px 1px, 299px 98px, 298px 98px, 298px 99px, 0 99px);
  -webkit-tap-highlight-color: transparent;
}

.fusen__skin {
  display: block;
  width: 300px;
  height: 100px;
  -webkit-user-drag: none;
}

.fusen__line {
  position: absolute;
  left: 10px;
  color: #000000;
  font-family: "MS Gothic", "ＭＳ ゴシック", "Osaka-Mono", monospace;
  font-size: 12px;
  line-height: 12px;
  white-space: pre;
  pointer-events: none;
}

.fusen__hot {
  position: absolute;
  top: 1px;
  height: 19px;
  background: transparent;
  pointer-events: none; /* mouse-down on the note decides; these are for the keyboard */
}

.fusen__hot--write {
  left: 187px;
  width: 43px;
}

.fusen__hot--close {
  left: 281px;
  width: 18px;
}

.fusen__hot:focus-visible {
  outline: 1px dotted #000000;
  outline-offset: 0;
}

/* ---------- Edit window ---------- */

.fusen-edit {
  position: absolute;
  pointer-events: auto;
}

.fusen-edit__titlebar {
  cursor: default;
  user-select: none;
  touch-action: none;
}

.fusen-edit__icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.fusen-edit__deco {
  cursor: default;
}

.fusen-edit__deco + .fusen-edit__deco {
  margin-left: 2px;
}

.fusen-edit__deco.is-disabled {
  color: var(--win-shadow);
}

/* Client area: exactly the original's 300x150, objects at its coordinates. */
.fusen-edit__client {
  position: relative;
  width: 300px;
  height: 150px;
  background-color: #ffffff; /* HSP's default cls white */
  color: #000000;
}

.fusen-edit__message {
  position: absolute;
  top: 5px;
  left: 10px;
  font-family: "MS Gothic", "ＭＳ ゴシック", "Osaka-Mono", monospace;
  font-size: 10px;
  font-weight: 700;
  line-height: 10px;
  white-space: nowrap;
}

/* A one-line edit box stretched to 200x80: the text sits on its first line. */
.fusen-edit__input {
  position: absolute;
  top: 20px;
  left: 10px;
  width: 200px;
  height: 80px;
  padding: 3px 3px 61px;
  background-color: var(--win-field);
  color: #000000;
  font-family: "MS UI Gothic", "Meiryo UI", sans-serif;
  font-size: 12px;
  border-radius: 0;
  box-shadow:
    inset -1px -1px 0 var(--win-light),
    inset 1px 1px 0 var(--win-shadow),
    inset -2px -2px 0 var(--win-light-2),
    inset 2px 2px 0 var(--win-dark);
}

.fusen-edit__input:focus-visible {
  outline: none;
}

.fusen-edit__button {
  position: absolute;
  left: 10px;
  width: 64px;
  height: 24px;
  background-color: var(--win-face);
  color: #000000;
  font-family: "MS UI Gothic", "Meiryo UI", sans-serif;
  font-size: 12px;
  border-radius: 0;
  cursor: default;
  box-shadow:
    inset -1px -1px 0 var(--win-dark),
    inset 1px 1px 0 var(--win-light),
    inset -2px -2px 0 var(--win-shadow),
    inset 2px 2px 0 var(--win-light-2);
}

.fusen-edit__button:active {
  padding: 1px 0 0 1px;
  box-shadow:
    inset -1px -1px 0 var(--win-light),
    inset 1px 1px 0 var(--win-dark),
    inset -2px -2px 0 var(--win-light-2),
    inset 2px 2px 0 var(--win-shadow);
}

.fusen-edit__button:focus-visible {
  outline: 1px dotted #000000;
  outline-offset: -4px;
}
</style>
