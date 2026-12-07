import { computed, reactive, ref, watch } from "vue";

/*
|--------------------------------------------------------------------------
| Desktop companions (Lucky Star clock, calendar, dancer)
|--------------------------------------------------------------------------
|
| Shared, persisted state for the little desktop accessories.
|
|   visible : shown or hidden (hide with the art's own X, or the tray menu)
|   x, y    : saved top-left position in px on the floating desktop layer,
|             or null for the default spot. The saved value is the user's
|             intent; what is rendered is clamped to the current viewport,
|             so a companion is never lost after the window shrinks and
|             comes back to its spot when the window grows again.
|   paused  : dancer only. null means "not chosen yet": follow the
|             prefers-reduced-motion setting.
|   skin    : calendar picture (1-6)
|
| onTop: companions normally sit under the windows (like icons on a real
| desktop), so they never cover content. "Keep on top" raises them.
|
| Assets: public/lucky-star/ (built by scripts/lucky-star/build_assets.py).
| They are not cleared for public redistribution; see DESIGN.md.
|
*/

const STORAGE_KEY = "jiku-companions";

export const COMPANIONS = {
  clock: { width: 220, height: 200 },
  dancer: { width: 215, height: 156 },
  calendar: { width: 300, height: 300 }
};

const defaults = () => ({
  clock: { visible: true, x: null, y: null },
  dancer: { visible: true, x: null, y: null, paused: null },
  calendar: { visible: true, x: null, y: null, skin: 1 },
  onTop: false
});

function load() {
  const base = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved) return base;

    for (const id of Object.keys(COMPANIONS)) {
      Object.assign(base[id], saved[id] || {});
    }
    base.onTop = Boolean(saved.onTop);
    return base;
  } catch {
    return base;
  }
}

const state = reactive(load());

watch(
  state,
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Storage blocked: the layout still works for this visit.
    }
  },
  { deep: true }
);

// Viewport size and reduced-motion preference, shared by every companion.
const viewport = reactive({ width: 1280, height: 800 });
const prefersReducedMotion = ref(false);

if (typeof window !== "undefined") {
  const update = () => {
    viewport.width = window.innerWidth;
    viewport.height = window.innerHeight;
  };
  update();
  window.addEventListener("resize", update, { passive: true });

  const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (media) {
    prefersReducedMotion.value = media.matches;
    media.addEventListener?.("change", (event) => {
      prefersReducedMotion.value = event.matches;
    });
  }
}

// Floating layer only where the screen has room for a desktop; below this
// the companions sit in a shelf at the end of the page instead.
export const FLOATING_MIN_WIDTH = 1024;
const MARGIN = 8;

function taskbarHeight() {
  return viewport.width >= 640 ? 40 : 48;
}

// Default spots: a column on the right edge, like the owner's real desktop
// (clock at the top, dancer in the middle, calendar at the bottom).
function defaultPosition(id) {
  const { width, height } = COMPANIONS[id];
  const right = viewport.width - width - MARGIN * 2;
  const bottom = viewport.height - taskbarHeight() - MARGIN;

  if (id === "clock") return { x: viewport.width - width - MARGIN, y: MARGIN };
  if (id === "calendar") return { x: right, y: bottom - height };
  // Dancer: between the two, nudged left so it does not sit on the calendar's X.
  return { x: right - 16, y: Math.max(MARGIN + 200, bottom - height - 300 - MARGIN) };
}

export function clampPosition(id, x, y) {
  const { width, height } = COMPANIONS[id];
  const maxX = Math.max(0, viewport.width - width);
  const maxY = Math.max(0, viewport.height - taskbarHeight() - height);
  return {
    x: Math.round(Math.min(Math.max(0, x), maxX)),
    y: Math.round(Math.min(Math.max(0, y), maxY))
  };
}

export function useCompanions() {
  const isFloating = computed(() => viewport.width >= FLOATING_MIN_WIDTH);

  // The position to render: saved spot (or default), kept inside the viewport.
  function positionOf(id) {
    const entry = state[id];
    const base = entry.x === null || entry.y === null ? defaultPosition(id) : entry;
    return clampPosition(id, base.x, base.y);
  }

  function moveTo(id, x, y) {
    const next = clampPosition(id, x, y);
    state[id].x = next.x;
    state[id].y = next.y;
  }

  function setVisible(id, visible) {
    state[id].visible = visible;
  }

  const dancerPaused = computed(() =>
    state.dancer.paused === null ? prefersReducedMotion.value : state.dancer.paused
  );

  function setDancerPaused(paused) {
    state.dancer.paused = paused;
  }

  function nextCalendarSkin() {
    state.calendar.skin = (state.calendar.skin % 6) + 1;
  }

  // Reset layout: every companion back to its default spot and visible again.
  function resetLayout() {
    const fresh = defaults();
    for (const id of Object.keys(COMPANIONS)) {
      state[id].x = null;
      state[id].y = null;
      state[id].visible = true;
    }
    state.onTop = fresh.onTop;
  }

  return {
    state,
    viewport,
    isFloating,
    positionOf,
    moveTo,
    setVisible,
    dancerPaused,
    setDancerPaused,
    nextCalendarSkin,
    resetLayout,
    prefersReducedMotion
  };
}
