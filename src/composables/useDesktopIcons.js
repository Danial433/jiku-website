import { reactive, watch } from "vue";

/*
|--------------------------------------------------------------------------
| Desktop icon positions (floating desktop, 1024px and wider)
|--------------------------------------------------------------------------
|
| Icons start in a line along the film strip of the owner's wallpaper (the
| owner's own arrangement) and can be dragged anywhere. Dragged positions are saved; the taskbar's
| desktop menu → "Reset layout" puts them back on the film.
|
*/

const STORAGE_KEY = "jiku-desktop-icons";

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

// { [iconKey]: { x, y } } — only icons the visitor has moved.
const saved = reactive(load());

watch(saved, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: positions last for this visit only.
  }
});

export const ICON_SIZE = { width: 88, height: 84 }; // keep in sync with .desk-icon width in main.css

/*
  Default spots, set by the owner by dragging the icons on a 1600x900 screen:
  a line just above the film strip in the 1280x1024 wallpaper. Stored as icon
  centres in wallpaper pixels. The wallpaper is stretched to the viewport
  (Windows "Stretch"), so the same per-axis scale keeps each icon on the same
  spot of the picture at any viewport size.
*/
const DEFAULT_SPOTS = {
  computer: { x: 63, y: 611 },
  hobbies: { x: 188, y: 539 },
  cast: { x: 304, y: 489 },
  projects: { x: 434, y: 443 },
  display: { x: 538, y: 393 }
};

export function filmPosition(key, viewport, taskbarHeight) {
  const spot = DEFAULT_SPOTS[key] ?? DEFAULT_SPOTS.computer;
  return clampIcon(
    spot.x * (viewport.width / 1280) - ICON_SIZE.width / 2,
    spot.y * (viewport.height / 1024) - ICON_SIZE.height / 2,
    viewport,
    taskbarHeight
  );
}

export function clampIcon(x, y, viewport, taskbarHeight) {
  return {
    x: Math.round(Math.min(Math.max(0, x), viewport.width - ICON_SIZE.width)),
    y: Math.round(Math.min(Math.max(0, y), viewport.height - taskbarHeight - ICON_SIZE.height))
  };
}

export function useDesktopIcons() {
  function savePosition(key, position) {
    saved[key] = position;
  }

  // "Reset layout": back to the default spots.
  function arrangeIcons() {
    for (const key of Object.keys(saved)) delete saved[key];
  }

  return { saved, savePosition, arrangeIcons };
}
