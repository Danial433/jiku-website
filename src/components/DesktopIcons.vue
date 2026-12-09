<template>
  <!--
    Desktop shortcuts, opened like real ones: a click selects, a double-click
    (or Enter, or a tap on touch screens) opens the app's windows.
    1024px and up: free on the wallpaper, starting on a diagonal along the film
    strip, draggable, under the open windows like a real desktop.
    Narrower screens: a row at the top of the page, so icons never cover a window.
  -->
  <Teleport to="body" :disabled="!isFloating">
    <nav
      :aria-label="desk.label"
      :class="
        isFloating
          ? 'desk-icon-layer fixed inset-0 z-[6]'
          : 'relative z-20 mx-auto max-w-6xl px-3 pt-4 sm:px-6'
      "
    >
      <ul :class="isFloating ? '' : 'flex flex-wrap justify-center gap-x-1 gap-y-2 sm:justify-start'">
        <li
          v-for="(item, i) in shortcuts"
          :key="item.key"
          :class="{ 'desk-icon-slot': isFloating, 'is-front': selected === item.key }"
          :style="isFloating ? slotStyle(item.key) : undefined"
        >
          <button
            type="button"
            class="desk-icon"
            :class="{ 'is-selected': selected === item.key, 'is-dragging': dragging === item.key }"
            :aria-haspopup="item.action ? 'dialog' : undefined"
            :aria-describedby="hintId"
            @pointerdown="onPointerDown($event, item)"
            @click="onClick($event, item)"
            @dblclick="open(item)"
            @keydown="onKeydown($event, item)"
            @blur="selected === item.key && (selected = null)"
          >
            <span
              class="desk-icon__glyph"
              v-motion
              :initial="{ opacity: 0, scale: 0.6 }"
              :enter="{
                opacity: 1,
                scale: 1,
                transition: { type: 'spring', stiffness: 260, damping: 14, delay: 150 + i * 60 }
              }"
            >
              <img :src="item.image" width="32" height="32" alt="" draggable="false" class="desk-icon__image" />
              <svg v-if="!item.action" class="desk-icon__badge" viewBox="0 0 7 7" aria-hidden="true">
                <path d="M0 0h7v7H0z" fill="#ffffff" />
                <path d="M0 0h7v7H0z M1 1v5h5V1z" fill="currentColor" fill-rule="evenodd" />
                <path d="M3 2h2v2H4V3H3z M2 4h1v1H2z M3 3h1v1H3z" fill="currentColor" />
              </svg>
            </span>
            <span class="desk-icon__label">{{ item.label }}</span>
          </button>
        </li>
      </ul>
      <p :id="hintId" class="sr-only">{{ isFloating ? desk.iconHintFloating : desk.iconHint }}</p>
    </nav>
  </Teleport>
</template>

<script setup>
import { computed, ref } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useWindowManager } from "@/composables/useWindowManager";
import { useTheme } from "@/composables/useTheme";
import { useCompanions } from "@/composables/useCompanions";
import { useDesktopIcons, filmPosition, clampIcon } from "@/composables/useDesktopIcons";

const { currentLanguage } = useLanguage();
const desk = computed(() => text[currentLanguage.value].desktop);

const { open: openApp } = useWindowManager();
const { openDisplayProperties } = useTheme();
const { viewport, isFloating } = useCompanions();
const { saved, savePosition } = useDesktopIcons();

const hintId = "desk-icon-hint";
const TASKBAR = 40; // taskbar height from 640px up (icons float from 1024px)

// Jiku OS desktop shortcut icons: original 32x32 pixel art (public/jiku-icons/*.png,
// source in art/desktop-icons).
const icon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.png`;

const shortcuts = computed(() => [
  {
    key: "computer",
    label: desk.value.computer,
    image: icon("computer"),
    launch: () => openApp("computer", viewport)
  },
  {
    key: "hobbies",
    label: desk.value.hobbies,
    image: icon("folder"),
    launch: () => openApp("hobbies", viewport)
  },
  {
    key: "cast",
    label: text[currentLanguage.value].cast.title,
    image: `${import.meta.env.BASE_URL}jiku-icons/cast.svg`,
    launch: () => openApp("cast", viewport)
  },
  {
    key: "projects",
    label: desk.value.projects,
    image: icon("folder"),
    launch: () => openApp("projects", viewport)
  },
  {
    key: "display",
    label: desk.value.display,
    image: icon("display"),
    action: true,
    launch: () => openDisplayProperties()
  }
]);

// ---------- Select and open ----------

const selected = ref(null);
let pointerType = "mouse";
let suppressClick = false;

function open(item) {
  selected.value = item.key;
  item.launch();
}

function onClick(event, item) {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  // Enter / Space (detail 0) and taps open at once; a mouse click selects,
  // and the double-click opens.
  if (event.detail === 0 || pointerType !== "mouse") open(item);
  else selected.value = item.key;
}

// ---------- Position (floating desktop) ----------

function positionOf(key) {
  const p = saved[key];
  // Saved spots are clamped at render time, so a smaller window never loses an icon.
  return p
    ? clampIcon(p.x, p.y, viewport, TASKBAR)
    : filmPosition(key, viewport, TASKBAR);
}

function slotStyle(key) {
  const { x, y } = positionOf(key);
  return { transform: `translate3d(${x}px, ${y}px, 0)` };
}

// Arrow keys move a focused icon (the non-drag alternative).
function onKeydown(event, item) {
  const step = event.shiftKey ? 40 : 10;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (!isFloating.value || !(event.key in moves)) return;
  event.preventDefault();
  const { x, y } = positionOf(item.key);
  const [dx, dy] = moves[event.key];
  savePosition(item.key, clampIcon(x + dx, y + dy, viewport, TASKBAR));
}

// ---------- Drag (floating desktop, mouse and pen; touch keeps scrolling) ----------

const dragging = ref(null);

function onPointerDown(event, item) {
  pointerType = event.pointerType;
  if (!isFloating.value || event.button !== 0 || event.pointerType === "touch") return;

  const slot = event.currentTarget.parentElement;
  const start = positionOf(item.key);
  const originX = event.clientX;
  const originY = event.clientY;
  let moved = false;
  let current = start;

  function onMove(e) {
    const dx = e.clientX - originX;
    const dy = e.clientY - originY;
    if (!moved && Math.hypot(dx, dy) < 4) return; // still a click
    if (!moved) {
      moved = true;
      dragging.value = item.key;
      selected.value = item.key;
    }
    // Track phase: the icon is the pointer, 1:1, no state per move.
    current = { x: start.x + dx, y: start.y + dy };
    slot.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
  }

  function onUp() {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    if (!moved) return;
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 0);
    dragging.value = null;
    savePosition(item.key, clampIcon(current.x, current.y, viewport, TASKBAR));
    // The saved (clamped) spot becomes the rendered one.
    const p = positionOf(item.key);
    slot.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
  }

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
}
</script>
