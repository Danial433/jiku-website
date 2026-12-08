import { nextTick, reactive } from "vue";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";

/*
  Shared behaviour of the borderless Lucky Star BOX windows (typing games,
  music player): the position the original keeps in its .ini file, the
  original's first-run spot and on-screen check, 1:1 dragging, and closing
  with focus handed to the next window.

  storageKey holds { x, y, ...extra } in localStorage.
  centre: the original's first-run offset from the screen centre.
  limit: a saved spot is used if x < screen width, y < screen height,
  x > -limit[0] and y > -limit[1] (the original's own check).
*/
export function useAccessoryWindow(id, { storageKey, centre, limit }) {
  const manager = useWindowManager();
  const { viewport } = useCompanions();
  const win = manager.windows[id];

  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
  } catch {
    stored = {};
  }

  const pos = reactive({
    x: Math.round(viewport.width / 2 - centre[0]),
    y: Math.round(viewport.height / 2 - centre[1])
  });
  if (
    Number.isFinite(stored.x) &&
    Number.isFinite(stored.y) &&
    stored.x < viewport.width &&
    stored.y < viewport.height &&
    stored.x > -limit[0] &&
    stored.y > -limit[1]
  ) {
    pos.x = stored.x;
    pos.y = stored.y;
  }

  function save(extra = {}) {
    Object.assign(stored, extra, { x: pos.x, y: pos.y });
    try {
      localStorage.setItem(storageKey, JSON.stringify(stored));
    } catch {
      // Storage blocked: it lasts for this visit only.
    }
  }

  // 1:1 drag from a pointer press, as the original's title-bar drag (no
  // threshold, no clamping). onDone runs when the button is released.
  function startDrag(event, onDone) {
    event.preventDefault();
    const originX = event.clientX - pos.x;
    const originY = event.clientY - pos.y;
    const el = event.currentTarget;
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      // Not a live pointer (synthetic event): moves still arrive while over it.
    }
    function move(e) {
      pos.x = Math.round(e.clientX - originX);
      pos.y = Math.round(e.clientY - originY);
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

  function close() {
    manager.close(id);
    nextTick(() => {
      const next = manager.activeId.value;
      const target = next
        ? document.querySelector(`[data-app-window="${next}"]`)
        : document.getElementById("jiku-launcher-button");
      target?.focus({ preventScroll: true });
    });
  }

  return { win, pos, stored, save, startDrag, close, focus: () => manager.focus(id), activeId: manager.activeId };
}

// A window region as a CSS clip-path, from rectangles [left, top, right, bottom)
// (what GetRegionData returns). clip-path also limits clicks to the region.
export function regionPath(rects) {
  return `path('${rects.map(([l, t, r, b]) => `M${l} ${t}H${r}V${b}H${l}Z`).join("")}')`;
}
