<template>
  <!--
    My Computer (Jiku OS): two virtual drives of curated site content, never
    the visitor's own files.
      JIKU (C:)            START HERE.TXT (opens Home), My Projects (opens the
                           Projects window), My Pictures (empty for now)
      Lucky Star BOX (D:)  the desktop accessories that work in the browser
    Same interaction as the Projects explorer: a click selects, a double-click,
    Enter or a tap opens. Back (button, Backspace, Alt+Left) and Up return.
  -->
  <div ref="rootRef" class="explorer" tabindex="-1" @keydown="onRootKeydown">
    <!-- Toolbar: Back, Up, address bar -->
    <div class="explorer__toolbar">
      <button type="button" class="win-btn" :disabled="!history.length" @click="goBack">
        <Icon icon="pixelarticons:arrow-left" class="h-4 w-4 shrink-0" aria-hidden="true" />
        {{ ex.back }}
      </button>
      <button
        type="button"
        class="win-btn explorer__up"
        :disabled="!current.parent"
        :aria-label="c.up"
        :title="c.up"
        @click="goUp"
      >
        <Icon icon="pixelarticons:arrow-up" class="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>

      <div class="explorer__address">
        <span :id="ids.address" class="explorer__address-label">{{ ex.address }}</span>
        <output class="win-field explorer__address-field" :aria-labelledby="ids.address" aria-live="polite">
          <img :src="current.icon" width="16" height="16" alt="" class="explorer__icon-sm" />
          <span class="truncate">{{ addressPath }}</span>
        </output>
      </div>
    </div>

    <div class="explorer__view bevel-sunken">
      <!-- Start here cue (My Computer) and the disc's label (D:) -->
      <p v-if="location === 'computer'" class="explorer__cue">
        <img :src="jikuIcon('text-file')" width="16" height="16" alt="" class="explorer__icon-sm" />
        {{ c.startCue }}
      </p>
      <p v-else-if="location === 'd'" class="explorer__intro">{{ c.discIntro }}</p>

      <ul
        v-if="items.length"
        role="listbox"
        :aria-label="current.label"
        :aria-describedby="ids.hint"
        class="explorer__items"
      >
        <li
          v-for="(item, i) in items"
          :key="item.key"
          role="option"
          :aria-selected="item.key === selected ? 'true' : 'false'"
          :tabindex="item.key === focusKey ? 0 : -1"
          :data-item="item.key"
          class="explorer__item"
          @pointerdown="pointerType = $event.pointerType"
          @click="onItemClick(item)"
          @dblclick="openItem(item)"
          @keydown="onItemKeydown($event, i)"
        >
          <img :src="item.icon" width="32" height="32" alt="" draggable="false" class="explorer__icon-lg" />
          <span class="explorer__item-label">{{ item.label }}</span>
        </li>
      </ul>
      <p v-else class="explorer__empty">{{ c.empty }}</p>
      <p :id="ids.hint" class="sr-only">{{ ex.openHint }}</p>
    </div>

    <!-- Status bar -->
    <div class="win-statusbar">
      <span class="win-pane" role="status">{{ statusText }}</span>
    </div>
  </div>
</template>

<script>
let computerCount = 0;
</script>

<script setup>
import { computed, nextTick, ref } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { available, typingAssets } from "@/data/luckyStarBox";

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const ex = computed(() => t.value.explorer);
const c = computed(() => t.value.computer);

const { open: openApp } = useWindowManager();
const { viewport, setVisible } = useCompanions();

const n = ++computerCount;
const ids = { address: `computer-address-${n}`, hint: `computer-hint-${n}` };

const rootRef = ref(null);

// The desktop shortcut icons (public/jiku-icons/*.png) and the other Jiku OS
// pixel icons (public/jiku-icons/*.svg).
const shortcutIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.png`;
const jikuIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.svg`;

// ---------- Folders and their contents ----------

const folders = computed(() => ({
  computer: { label: c.value.title, icon: shortcutIcon("computer"), parent: null },
  c: { label: c.value.driveC, icon: jikuIcon("drive-c"), parent: "computer" },
  pictures: { label: c.value.myPictures, icon: shortcutIcon("folder"), parent: "c" },
  d: { label: c.value.driveD, icon: jikuIcon("drive-d"), parent: "computer" }
}));

// Item kinds: folder (navigates), app (opens a window), companion (shows a
// desktop accessory that already exists).
const contents = computed(() => ({
  computer: [
    { key: "c", label: c.value.driveC, icon: jikuIcon("drive-c"), folder: "c" },
    { key: "d", label: c.value.driveD, icon: jikuIcon("drive-d"), folder: "d" }
  ],
  c: [
    { key: "start-here", label: c.value.startHere, icon: jikuIcon("text-file"), app: "home" },
    { key: "my-projects", label: c.value.myProjects, icon: shortcutIcon("folder"), app: "projects" },
    { key: "pictures", label: c.value.myPictures, icon: shortcutIcon("folder"), folder: "pictures" }
  ],
  pictures: [],
  d: [
    // Only the programs whose original files are on this machine (see src/data/luckyStarBox.js).
    ...[
      { key: "notes", label: c.value.stickyNotes, icon: jikuIcon("sticky-note"), app: "notes" },
      { key: "player", label: c.value.mediaPlayer, icon: jikuIcon("media-player"), app: "player" },
      { key: "typing1", label: c.value.typing1, icon: typingAssets.icon, app: "typing1" },
      { key: "typing3", label: c.value.typing3, icon: typingAssets.icon, app: "typing3" }
    ].filter((item) => available[item.app]),
    { key: "clock", label: c.value.clock, icon: jikuIcon("clock"), companion: "clock" },
    { key: "calendar", label: c.value.calendar, icon: jikuIcon("calendar"), companion: "calendar" }
  ]
}));

// ---------- Navigation ----------

const location = ref("computer");
const selected = ref(null);
const history = ref([]); // [{ location, selected }], newest last
const message = ref("");

const current = computed(() => folders.value[location.value]);
const items = computed(() => contents.value[location.value]);

const addressPath = computed(() => {
  const parts = [];
  for (let id = location.value; id; id = folders.value[id].parent) parts.unshift(folders.value[id].label);
  return parts.join("\\");
});

const statusText = computed(() => message.value || ex.value.objects.replace("{n}", items.value.length));

function navigate(to, select = null) {
  if (to === location.value) return;
  history.value.push({ location: location.value, selected: selected.value });
  location.value = to;
  selected.value = select;
  message.value = "";
  focusItem(select);
}

function goBack() {
  const previous = history.value.pop();
  if (!previous) return;
  location.value = previous.location;
  selected.value = previous.selected;
  message.value = "";
  focusItem(previous.selected);
}

// Up selects the folder you came from, as Explorer does.
function goUp() {
  const parent = current.value.parent;
  if (parent) navigate(parent, location.value);
}

function openItem(item) {
  selected.value = item.key;
  if (item.folder) {
    navigate(item.folder);
  } else if (item.app) {
    openApp(item.app, viewport);
  } else if (item.companion) {
    setVisible(item.companion, true);
    message.value = c.value.shown.replace("{name}", item.label);
  }
}

// Backspace and Alt+Left go back, Alt+Up goes up, as in Explorer.
function onRootKeydown(event) {
  const back = (event.key === "Backspace" && !event.altKey) || (event.key === "ArrowLeft" && event.altKey);
  if (back && history.value.length) {
    event.preventDefault();
    goBack();
  } else if (event.key === "ArrowUp" && event.altKey && current.value.parent) {
    event.preventDefault();
    goUp();
  }
}

// ---------- Folder contents (listbox, roving focus) ----------

let pointerType = "mouse";

// The item that takes Tab focus: the selected one, else the first.
const focusKey = computed(() =>
  items.value.some((item) => item.key === selected.value) ? selected.value : items.value[0]?.key
);

function focusItem(key) {
  nextTick(() => {
    const k = key ?? focusKey.value;
    const target = k && rootRef.value?.querySelector(`[data-item="${k}"]`);
    // An empty folder has no items: keep focus in the window.
    (target || rootRef.value)?.focus();
  });
}

// A mouse click selects and a double-click opens; a tap opens at once.
function onItemClick(item) {
  if (pointerType === "mouse") selected.value = item.key;
  else openItem(item);
}

function onItemKeydown(event, index) {
  const last = items.value.length - 1;
  const moves = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last };
  if (event.key === "Enter") {
    event.preventDefault();
    openItem(items.value[index]);
  } else if (event.key in moves && !event.altKey) {
    event.preventDefault();
    const next = items.value[Math.min(Math.max(moves[event.key], 0), last)];
    selected.value = next.key;
    focusItem(next.key);
  }
}
</script>

<style scoped>
.explorer {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  height: 100%;
  padding: 0.25rem;
  outline: none;
}

/* ---------- Toolbar (as in the Projects explorer) ---------- */

.explorer__toolbar {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.125rem 0.125rem 0.375rem;
  box-shadow:
    0 1px 0 var(--win-light),
    inset 0 -1px 0 var(--win-shadow);
}

.explorer__up {
  width: 2.25rem;
  padding: 0;
}

.explorer__address {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
  margin-left: 0.125rem;
}

.explorer__address-label {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

.explorer__address-field {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.5rem;
  font-family: var(--win-font-mono);
  font-size: 0.8125rem;
}

@container (max-width: 420px) {
  .explorer__address-label {
    display: none;
  }
}

/* ---------- Contents ---------- */

.explorer__view {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0.375rem;
}

.explorer__icon-sm {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.explorer__icon-lg {
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  image-rendering: pixelated;
  -webkit-user-drag: none;
}

/* "Start here" cue: a sakura-soft note at the top of My Computer (ink 10.20:1). */
.explorer__cue {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.125rem 0.25rem 0.625rem;
  padding: 0.375rem 0.625rem;
  background-color: var(--win-sakura-soft);
  color: #1f3329;
  font-size: 0.875rem;
  box-shadow: inset 0 0 0 1px var(--win-sakura-ink);
}

.explorer__intro {
  margin: 0.25rem 0.5rem 0.75rem;
  max-width: 60ch;
  font-size: 0.9375rem;
}

.explorer__empty {
  margin: 0.5rem;
  color: var(--win-muted);
  font-size: 0.875rem;
}

.explorer__items {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 0.5rem;
  padding: 0.25rem;
}

.explorer__item {
  display: flex;
  width: 7rem;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.125rem;
  text-align: center;
  cursor: default;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.explorer__item-label {
  padding: 0.0625rem 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
  line-height: 1.15;
  overflow-wrap: break-word;
  text-wrap: balance;
  max-width: 100%;
}

.explorer__item[aria-selected="true"] .explorer__item-label {
  background-color: var(--win-select);
  color: #ffffff;
}

.explorer__item:focus-visible {
  outline: none;
}

.explorer__item:focus-visible .explorer__item-label {
  outline: 1px dotted var(--win-ink);
  outline-offset: 1px;
}
</style>
