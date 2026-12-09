import { computed, reactive, ref } from "vue";
import { fusenAssets, playerAssets, typingAssets } from "@/data/luckyStarBox";
import { FOLDER_SHORTCUTS, showFolder } from "@/composables/useExplorer";

/*
|--------------------------------------------------------------------------
| Jiku OS window manager (one window per app)
|--------------------------------------------------------------------------
|
| Each app (Home, My Computer, Meet the Cast, Desk Journal and the Lucky
| Star BOX accessories) is ONE floating window,
| as in a Windows 95 program. The site starts on an empty desktop; apps open
| from a desktop icon (double-click), the Start menu, the taskbar or a direct
| link (/hobbies).
|
| My Computer is the only Explorer. The IDs "projects" and "hobbies" (desktop,
| Start, note links, /hobbies, old saved targets) are shortcuts: they open My
| Computer at that folder (FOLDER_SHORTCUTS in useExplorer.js). "fact" is the
| Desk Journal's second tab.
|
| Per app: state (closed | open | minimized), maximized, geometry (x, y, w, h)
| and z (focus order). The open window with the highest z is the active one:
| coloured title bar and a pressed taskbar button; the rest go inactive.
| Geometry lives in memory for the visit, so a reload starts tidy.
|
*/

export const APPS = {
  home: { route: "/", icon: "pixelarticons:home", size: [900, 660] },
  // My Computer, the one Explorer (MyComputerView.vue). Its address follows
  // the open folder (explorerRoute in useExplorer.js).
  computer: { route: "/", icon: "pixelarticons:computer", size: [640, 440] },
  // Desk Journal: the owner's notes, then today's fact (DeskNotesView.vue).
  desk: { route: "/", icon: "pixelarticons:note", image: `${import.meta.env.BASE_URL}jiku-icons/desk-notes.svg`, size: [720, 460] },
  // Meet the Cast: the Lucky Star character viewer (CastView.vue).
  cast: { route: "/", icon: "pixelarticons:users", image: `${import.meta.env.BASE_URL}jiku-icons/cast.svg`, size: [860, 620] },
  // Desk Editor (owner bookmark ?desk-editor=1): owner only, DeskEditorView.vue.
  editor: { route: "/", icon: "pixelarticons:edit", size: [860, 620] },
  // Konata Sticky Notes: a borderless 300x100 note (KonataFusen.vue) with the
  // original program icon (see src/data/luckyStarBox.js).
  notes: { route: "/", icon: "pixelarticons:sticky-note-text", image: fusenAssets.icon, size: [300, 100] },
  // Borderless canvas recreations (src/components/accessories), same icon.
  player: { route: "/", icon: "pixelarticons:music", image: playerAssets.icon, size: [300, 136] },
  typing1: { route: "/", icon: "pixelarticons:keyboard", image: typingAssets.icon, size: [400, 220] },
  typing3: { route: "/", icon: "pixelarticons:keyboard", image: typingAssets.icon, size: [400, 220] }
};

// Taskbar height (matches --taskbar-h: 48px, 40px from 640px up).
export function taskbarHeight(viewportWidth) {
  return viewportWidth >= 640 ? 40 : 48;
}

// Smallest size a window can be resized to.
export const MIN_SIZE = { w: 320, h: 220 };

const windows = reactive(
  Object.fromEntries(
    Object.keys(APPS).map((id) => [
      id,
      { id, state: "closed", maximized: false, x: null, y: null, w: null, h: null, z: 0, opened: 0 }
    ])
  )
);

// The Desk Journal's open tab: "notes" or "fact".
export const journalTab = ref("notes");

let topZ = 0;
let openCount = 0;

function cascadeGeometry(id, viewport, size = APPS[id].size) {
  const avail = viewport.height - taskbarHeight(viewport.width);
  const [dw, dh] = size;
  const w = Math.min(dw, viewport.width - 32);
  const h = Math.min(dh, avail - 24);
  // Cascade: step 28px down and right from the top-most running window, as in
  // Win95. The first window opens centred. Wrap back up when it would run off.
  let top = null;
  for (const win of Object.values(windows)) {
    if (win.id !== id && win.state !== "closed" && (!top || win.z > top.z)) top = win;
  }
  let x = top ? top.x + 28 : (viewport.width - w) / 2;
  let y = top ? top.y + 28 : Math.max(8, (avail - h) / 2);
  if (x + w > viewport.width || y + h > avail) {
    x = 24;
    y = 8;
  }
  return clampGeometry({ x, y, w, h }, viewport);
}

// Keep the whole window on screen, above the taskbar: shrink it to fit the
// screen if needed, then move it in. A smaller browser window never strands one.
export function clampGeometry({ x, y, w, h }, viewport) {
  const avail = viewport.height - taskbarHeight(viewport.width);
  const width = Math.min(Math.max(MIN_SIZE.w, w), viewport.width);
  const height = Math.min(Math.max(MIN_SIZE.h, h), avail);
  return {
    w: width,
    h: height,
    x: Math.round(Math.min(Math.max(x, 0), viewport.width - width)),
    y: Math.round(Math.min(Math.max(y, 0), avail - height))
  };
}

export function useWindowManager() {
  function focus(id) {
    const win = windows[id];
    if (!win || win.state === "closed") return;
    if (win.state === "minimized") win.state = "open";
    if (win.z !== topZ) win.z = ++topZ;
  }

  function open(id, viewport) {
    let size;
    // Folder shortcuts open the Explorer at their folder.
    const shortcut = FOLDER_SHORTCUTS[id];
    if (shortcut) {
      showFolder(shortcut.folder, { fresh: windows.computer.state === "closed" });
      size = shortcut.size;
      id = "computer";
    }
    // Old Fun Fact and Desk Notes opens: the matching Desk Journal tab.
    if (id === "fact" || id === "desk") {
      journalTab.value = id === "fact" ? "fact" : "notes";
      id = "desk";
    }
    const win = windows[id];
    if (!win) return;
    if (win.state === "closed") {
      Object.assign(win, cascadeGeometry(id, viewport, size), { maximized: false, opened: ++openCount });
    }
    win.state = "open";
    win.z = ++topZ;
  }

  function minimize(id) {
    if (windows[id]) windows[id].state = "minimized";
  }

  function close(id) {
    const win = windows[id];
    if (!win) return;
    win.state = "closed";
    win.maximized = false;
  }

  function toggleMaximize(id) {
    const win = windows[id];
    if (win) win.maximized = !win.maximized;
  }

  function setGeometry(id, geometry, viewport) {
    Object.assign(windows[id], clampGeometry({ ...windows[id], ...geometry }, viewport));
  }

  // Open windows in the order they were opened (taskbar order).
  const running = computed(() =>
    Object.values(windows)
      .filter((w) => w.state !== "closed")
      .sort((a, b) => a.opened - b.opened)
  );

  // The active window: the top-most one that is not minimized.
  const activeId = computed(() => {
    let best = null;
    for (const w of Object.values(windows)) {
      if (w.state === "open" && (!best || w.z > best.z)) best = w;
    }
    return best ? best.id : null;
  });

  return { windows, running, activeId, open, focus, minimize, close, toggleMaximize, setGeometry };
}
