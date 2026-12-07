<template>
  <!--
    One app = one floating Win95 window (Windows 95 Web Designer layout,
    DESIGN.md palette). 1024px and up: free on the desktop, dragged by its
    title bar, resized from the corner grip, overlapping in focus order.
    640-1023px: the same, sized to fit. Under 640px (Pocket PC): every window
    fills the screen above the taskbar and the taskbar switches between them.
  -->
  <section
    v-show="win.state === 'open'"
    ref="rootRef"
    class="app-window win-window flex flex-col outline-none"
    :class="{ 'is-filled': filled, 'win-opening': opening }"
    :style="frameStyle"
    tabindex="-1"
    :aria-labelledby="titleId"
    :data-app-window="id"
    @pointerdown.capture="manager.focus(id)"
  >
    <!-- Title bar: drag to move, double-click to maximize. -->
    <div
      class="win-titlebar app-window__titlebar"
      :class="{ 'is-inactive': !isActive, 'is-draggable': canMove }"
      @pointerdown="startMove"
      @dblclick="!pocket && manager.toggleMaximize(id)"
    >
      <Icon :icon="APPS[id].icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
      <h2 :id="titleId" class="min-w-0 flex-1 truncate text-[inherit] font-[inherit] leading-[inherit]">
        {{ title }}
      </h2>

      <div class="flex shrink-0 items-center" @dblclick.stop>
        <button type="button" class="win-control" :aria-label="labels.minimize" @click="minimizeWindow">
          <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
            <rect x="0" y="5" width="6" height="2" fill="currentColor" />
          </svg>
        </button>

        <button
          v-if="!pocket"
          type="button"
          class="win-control"
          :aria-label="win.maximized ? labels.unmaximize : labels.maximize"
          @click="manager.toggleMaximize(id)"
        >
          <svg v-if="!win.maximized" width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
            <path d="M0 0h9v9H0z M1 2v6h7V2z" fill="currentColor" fill-rule="evenodd" />
          </svg>
          <svg v-else width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
            <path d="M2 0h7v6H8V2H2z M0 3h7v6H0z M1 5v3h5V5z" fill="currentColor" fill-rule="evenodd" />
          </svg>
        </button>

        <button type="button" class="win-control ml-0.5" :aria-label="labels.close" @click="closeWindow">
          <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
            <path d="M0 0h2v1H0z M6 0h2v1H6z M1 1h2v1H1z M5 1h2v1H5z M2 2h4v1H2z M3 3h2v1H3z M2 4h4v1H2z M1 5h2v1H1z M5 5h2v1H5z M0 6h2v1H0z M6 6h2v1H6z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Window body: scrolls on its own. -->
    <div class="app-window__body min-h-0 flex-1 overflow-auto text-ink">
      <slot />
    </div>

    <!-- Resize grip (bottom-right), as on a Win95 window with a status bar. -->
    <span v-if="canMove" class="app-window__grip" aria-hidden="true" @pointerdown="startResize"></span>
  </section>
</template>

<script>
// Module scope: unique DOM ids per window (Vue 3.4 has no useId()).
let windowCount = 0;
</script>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { APPS, clampGeometry, taskbarHeight, useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";

const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true }
});

const titleId = `app-title-${++windowCount}`;
const manager = useWindowManager();
const { viewport } = useCompanions();
const { currentLanguage } = useLanguage();
const labels = computed(() => text[currentLanguage.value].window);

const rootRef = ref(null);
const win = manager.windows[props.id];
const isActive = computed(() => manager.activeId.value === props.id);

// Pocket PC (under 640px): one full-screen window at a time.
const pocket = computed(() => viewport.width < 640);
const filled = computed(() => pocket.value || win.maximized);
const canMove = computed(() => !filled.value);

// Saved geometry is clamped at render time, so shrinking the browser never
// strands a window off screen; growing it gives the old spot back.
const frameStyle = computed(() => {
  const z = { zIndex: win.z };
  if (filled.value) {
    return { ...z, left: "0px", top: "0px", width: "100%", height: `${viewport.height - taskbarHeight(viewport.width)}px` };
  }
  const g = clampGeometry(win, viewport);
  return { ...z, left: `${g.x}px`, top: `${g.y}px`, width: `${g.w}px`, height: `${g.h}px` };
});

// ---------- Open, focus, minimize, close ----------

const opening = ref(false);

watch(
  () => win.state,
  (now, before) => {
    if (now !== "open" || before === "open") return;
    opening.value = true;
    setTimeout(() => (opening.value = false), 200);
  }
);

// Becoming the active window (opened, restored, chosen in the taskbar) moves
// keyboard focus into it, unless focus is already inside.
watch(isActive, async (active) => {
  if (!active) return;
  await nextTick();
  const root = rootRef.value;
  if (root && !root.contains(document.activeElement)) root.focus({ preventScroll: true });
});

function minimizeWindow() {
  manager.minimize(props.id);
  nextTick(() => document.querySelector(`[data-task-window="${props.id}"]`)?.focus());
}

function closeWindow() {
  manager.close(props.id);
  nextTick(() => {
    const next = manager.activeId.value;
    const target = next
      ? document.querySelector(`[data-app-window="${next}"]`)
      : document.getElementById("jiku-launcher-button");
    target?.focus({ preventScroll: true });
  });
}

// ---------- Move and resize (pointer; track 1:1, commit on release) ----------

function track(event, onMove, onDone) {
  if (event.button !== 0 || !canMove.value) return false;
  const originX = event.clientX;
  const originY = event.clientY;
  let moved = false;

  function move(e) {
    const dx = e.clientX - originX;
    const dy = e.clientY - originY;
    if (!moved && Math.hypot(dx, dy) < 3) return; // still a click / double-click
    moved = true;
    document.body.classList.add("is-window-dragging");
    onMove(dx, dy);
  }

  function up() {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    document.body.classList.remove("is-window-dragging");
    if (moved) onDone();
  }

  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  return true;
}

// Store the (clamped) result, then re-apply it: if the clamp lands on the old
// spot, Vue sees no change and would leave the dragged style in place.
function commit(geometry) {
  manager.setGeometry(props.id, geometry, viewport);
  Object.assign(rootRef.value.style, frameStyle.value, { zIndex: String(win.z) });
}

function startMove(event) {
  if (event.target.closest("button")) return;
  const start = clampGeometry(win, viewport);
  const el = rootRef.value;
  let next = start;
  const started = track(
    event,
    (dx, dy) => {
      // The window is the pointer: direct style writes, no state per move.
      next = { ...start, x: start.x + dx, y: start.y + dy };
      el.style.left = `${next.x}px`;
      el.style.top = `${next.y}px`;
    },
    () => commit(next)
  );
  if (started) event.preventDefault(); // no text selection while dragging
}

function startResize(event) {
  const start = clampGeometry(win, viewport);
  const el = rootRef.value;
  let next = start;
  const started = track(
    event,
    (dx, dy) => {
      next = { ...start, w: start.w + dx, h: start.h + dy };
      el.style.width = `${Math.max(320, next.w)}px`;
      el.style.height = `${Math.max(220, next.h)}px`;
    },
    () => commit(next)
  );
  if (started) event.preventDefault();
}
</script>
