import { computed, ref } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { available, typingAssets } from "@/data/luckyStarBox";

/*
|--------------------------------------------------------------------------
| Jiku OS: one machine, one Explorer
|--------------------------------------------------------------------------
|
| Every folder, file and program the visitor can browse, keyed by a stable
| ID with the ID of its parent. My Computer (MyComputerView.vue) is the only
| Explorer window; the desktop and Start shortcuts open it at a folder of
| this tree (FOLDER_SHORTCUTS), so every route to Hobbies or Projects lands
| on the same object as browsing to it from My Computer.
|
|   My Computer
|   ├── C:  START HERE.TXT, My Projects\<project>, My Pictures,
|   │       Jiku\Hobbies\(manga shelf, blinkies, vn.txt),
|   │       Program Files\Meet the Cast\Meet the Cast.exe
|   └── D:  the Lucky Star BOX accessories
|
| Labels change with the language; IDs and parents never do. Addresses are
| built from the drive letter and the folder names, not drive captions.
|
| Node kinds: folder (navigates), file (opens in place, like vn.txt),
| app (opens its own window), companion (shows a desktop accessory).
|
*/

const shortcutIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.png`;
const jikuIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.svg`;
const projectIcon = (id, size) => `${import.meta.env.BASE_URL}project-icons/${id}-${size}.png`;

// Shortcut targets: launching one of these IDs opens the Explorer at this
// folder. size is the window's first size when the shortcut opens it.
export const FOLDER_SHORTCUTS = {
  computer: { folder: "computer", size: [640, 440] },
  projects: { folder: "projects", size: [980, 660] },
  hobbies: { folder: "hobbies", size: [960, 700] }
};

// Hobbies has its own address (/hobbies); everything else lives at /.
const HOBBIES_SUBTREE = ["hobbies", "manga", "blinkies", "vn"];

const { currentLanguage } = useLanguage();

export const tree = computed(() => {
  const t = text[currentLanguage.value];
  const c = t.computer;
  const folder = shortcutIcon("folder");
  const nodes = [
    { id: "computer", parent: null, kind: "folder", label: c.title, icon: shortcutIcon("computer") },

    { id: "c", parent: "computer", kind: "folder", label: c.driveC, letter: "C:", icon: jikuIcon("drive-c") },
    { id: "start-here", parent: "c", kind: "app", app: "home", label: c.startHere, icon: jikuIcon("text-file") },
    { id: "projects", parent: "c", kind: "folder", label: c.myProjects, icon: folder },
    ...t.home.projects.map((project) => ({
      id: `project-${project.id}`,
      parent: "projects",
      kind: "folder",
      label: project.title,
      icon: projectIcon(project.id, 16),
      iconLg: projectIcon(project.id, 32),
      project
    })),
    { id: "pictures", parent: "c", kind: "folder", label: c.myPictures, icon: folder },
    { id: "jiku", parent: "c", kind: "folder", label: "Jiku", icon: folder },
    { id: "hobbies", parent: "jiku", kind: "folder", label: t.desktop.hobbies, icon: folder },
    { id: "manga", parent: "hobbies", kind: "folder", label: c.mangaShelf, icon: folder },
    { id: "blinkies", parent: "hobbies", kind: "folder", label: "blinkies", icon: folder },
    { id: "vn", parent: "hobbies", kind: "file", label: "vn.txt", icon: jikuIcon("text-file") },
    { id: "program-files", parent: "c", kind: "folder", label: c.programFiles, icon: folder },
    { id: "cast-folder", parent: "program-files", kind: "folder", label: t.cast.title, icon: folder },
    { id: "cast-exe", parent: "cast-folder", kind: "app", app: "cast", label: `${t.cast.title}.exe`, icon: jikuIcon("cast") },

    { id: "d", parent: "computer", kind: "folder", label: c.driveD, letter: "D:", icon: jikuIcon("drive-d") },
    // Only the programs whose original files are on this machine (see src/data/luckyStarBox.js).
    ...[
      { id: "notes", label: c.stickyNotes, icon: jikuIcon("sticky-note") },
      { id: "player", label: c.mediaPlayer, icon: jikuIcon("media-player") },
      { id: "typing1", label: c.typing1, icon: typingAssets.icon },
      { id: "typing3", label: c.typing3, icon: typingAssets.icon }
    ]
      .filter((item) => available[item.id])
      .map((item) => ({ ...item, parent: "d", kind: "app", app: item.id })),
    { id: "clock", parent: "d", kind: "companion", companion: "clock", label: c.clock, icon: jikuIcon("clock") },
    { id: "calendar", parent: "d", kind: "companion", companion: "calendar", label: c.calendar, icon: jikuIcon("calendar") }
  ];
  return Object.fromEntries(nodes.map((node) => [node.id, node]));
});

export function childrenOf(id) {
  return Object.values(tree.value).filter((node) => node.parent === id);
}

// "My Computer", "C:\", "C:\Jiku\Hobbies".
export function addressOf(id) {
  const parts = [];
  for (let node = tree.value[id]; node; node = tree.value[node.parent]) {
    if (node.letter) return `${node.letter}\\${parts.join("\\")}`;
    parts.unshift(node.label);
  }
  return tree.value[id]?.label ?? "";
}

// ---------- The Explorer window's navigation (one window, shared state) ----------

const location = ref("computer");
const selected = ref(null);
const history = ref([]); // [{ location, selected }], newest last: the actual visits

export function inHobbies(id) {
  return HOBBIES_SUBTREE.includes(id);
}

export function useExplorer() {
  const current = computed(() => tree.value[location.value] ?? tree.value.computer);

  function navigate(to, select = null) {
    if (to === location.value || !tree.value[to]) return;
    history.value.push({ location: location.value, selected: selected.value });
    location.value = to;
    selected.value = select;
  }

  function goBack() {
    const previous = history.value.pop();
    if (!previous) return null;
    location.value = previous.location;
    selected.value = previous.selected;
    return previous;
  }

  // Up is the parent, never history: it works after a direct launch too, and
  // selects the folder you came from, as Explorer does.
  function goUp() {
    const parent = current.value.parent;
    if (parent) navigate(parent, location.value);
  }

  return { tree, location, selected, history, current, navigate, goBack, goUp };
}

// A shortcut opens the Explorer at its folder. A fresh window starts with an
// empty Back list; an open one records the jump as a visit.
export function showFolder(folder, { fresh }) {
  if (fresh) {
    history.value = [];
    location.value = folder;
    selected.value = null;
  } else if (folder !== location.value) {
    history.value.push({ location: location.value, selected: selected.value });
    location.value = folder;
    selected.value = null;
  }
}

// The address the browser shows while the Explorer is the active window.
export const explorerRoute = computed(() => (inHobbies(location.value) ? "/hobbies" : "/"));
