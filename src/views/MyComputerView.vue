<template>
  <!--
    My Computer (Jiku OS): the one Explorer. It browses the shared tree in
    useExplorer.js (two virtual drives of curated site content, never the
    visitor's own files); the desktop and Start shortcuts open it at a folder.
      C:\My Projects\<project>  the project's details (ProjectDetails.vue)
      C:\Jiku\Hobbies           the Hobbies folder view (DiaryView.vue), kept
                                alive so the manga shelf survives a trip up
    A click selects, a double-click, Enter or a tap opens. Back (button,
    Backspace, Alt+Left) retraces the actual visits; Up (Alt+Up) goes to the
    parent, also after a shortcut opened a folder directly.
  -->
  <KeepAlive>
    <DiaryView v-if="inHobbies(location)" />
  </KeepAlive>
  <div v-if="!inHobbies(location)" ref="rootRef" class="explorer" tabindex="-1" @keydown="onRootKeydown">
    <!-- Toolbar: Back, Up, address bar -->
    <div class="explorer__toolbar">
      <button type="button" class="win-btn" :disabled="!history.length" @click="back">
        <Icon icon="pixelarticons:arrow-left" class="h-4 w-4 shrink-0" aria-hidden="true" />
        {{ ex.back }}
      </button>
      <button
        type="button"
        class="win-btn explorer__up"
        :disabled="!current.parent"
        :aria-label="c.up"
        :title="c.up"
        @click="up"
      >
        <Icon icon="pixelarticons:arrow-up" class="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>

      <div class="explorer__address">
        <span :id="ids.address" class="explorer__address-label">{{ ex.address }}</span>
        <output class="win-field explorer__address-field" :aria-labelledby="ids.address" aria-live="polite">
          <img :src="current.icon" width="16" height="16" alt="" class="explorer__icon-sm" />
          <span class="truncate">{{ addressOf(location) }}</span>
        </output>
      </div>
    </div>

    <div class="explorer__view bevel-sunken">
      <!-- A project folder: its details -->
      <ProjectDetails v-if="current.project" :key="location" ref="detailsRef" :node="current" />

      <template v-else>
        <!-- First-visit hint (My Computer, once per browser) and the folder intros -->
        <p v-if="location === 'computer' && showHint" class="explorer__cue">
          <img :src="textFileIcon" width="16" height="16" alt="" class="explorer__icon-sm" />
          {{ c.startCue }}
        </p>
        <p v-else-if="location === 'd'" class="explorer__intro">{{ c.discIntro }}</p>
        <p v-else-if="location === 'projects'" class="explorer__intro">{{ t.home.projectsSubtitle }}</p>

        <ul
          v-if="items.length"
          role="listbox"
          :aria-label="current.label"
          :aria-describedby="ids.hint"
          class="explorer__items"
        >
          <li
            v-for="(item, i) in items"
            :key="item.id"
            role="option"
            :aria-selected="item.id === selected ? 'true' : 'false'"
            :tabindex="item.id === focusKey ? 0 : -1"
            :data-item="item.id"
            class="explorer__item"
            @pointerdown="pointerType = $event.pointerType"
            @click="onItemClick(item)"
            @dblclick="openItem(item)"
            @keydown="onItemKeydown($event, i)"
          >
            <img :src="item.iconLg ?? item.icon" width="32" height="32" alt="" draggable="false" class="explorer__icon-lg" />
            <span class="explorer__item-label">{{ item.label }}</span>
          </li>
        </ul>
        <p v-else class="explorer__empty">{{ c.empty }}</p>
        <p :id="ids.hint" class="sr-only">{{ ex.openHint }}</p>
      </template>
    </div>

    <!-- Status bar -->
    <div class="win-statusbar">
      <span class="win-pane" role="status">{{ statusText }}</span>
    </div>
  </div>
</template>

<script>
let computerCount = 0;

/*
  "Try and look around": shown the first time a visitor actually sees the
  My Computer root, then never again in this browser (not on Back, reopen,
  reload or a language switch). "showing" lasts until they leave the root
  or close the window. If storage is blocked it lasts for this visit only.
*/
const HINT_KEY = "jiku-computer-hint-seen";
let hintState = "unseen"; // unseen | showing | done
try {
  if (localStorage.getItem(HINT_KEY)) hintState = "done";
} catch {
  // Storage blocked: treat as a first visit.
}
</script>

<script setup>
import { computed, defineAsyncComponent, nextTick, onUnmounted, ref, watch } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { addressOf, childrenOf, inHobbies, useExplorer } from "@/composables/useExplorer";
import ProjectDetails from "@/components/ProjectDetails.vue";

const DiaryView = defineAsyncComponent(() => import("@/views/DiaryView.vue"));

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const ex = computed(() => t.value.explorer);
const c = computed(() => t.value.computer);

const { open: openApp } = useWindowManager();
const { viewport, setVisible } = useCompanions();
const { location, selected, history, current, navigate, goBack, goUp } = useExplorer();

const n = ++computerCount;
const ids = { address: `computer-address-${n}`, hint: `computer-hint-${n}` };

const rootRef = ref(null);
const detailsRef = ref(null);
const message = ref("");

const textFileIcon = `${import.meta.env.BASE_URL}jiku-icons/text-file.svg`;

const items = computed(() => childrenOf(location.value));

const statusText = computed(() => {
  const project = current.value.project;
  if (project) return `${project.status} · ${project.progress}%`;
  return message.value || ex.value.objects.replace("{n}", items.value.length);
});

// ---------- First-visit hint ----------

const showHint = ref(false);

watch(
  location,
  (id) => {
    if (id === "computer" && hintState === "unseen") {
      hintState = "showing";
      try {
        localStorage.setItem(HINT_KEY, "1");
      } catch {
        // Storage blocked: remembered for this visit only.
      }
    } else if (id !== "computer" && hintState === "showing") {
      hintState = "done";
    }
    showHint.value = hintState === "showing";
  },
  { immediate: true }
);

onUnmounted(() => {
  if (hintState === "showing") hintState = "done";
});

// ---------- Navigation ----------

watch(location, (to, from) => {
  message.value = "";
  // Back up out of Hobbies: this view takes over again, focus the item.
  if (inHobbies(from) && !inHobbies(to)) focusItem(selected.value);
});

function go(to, select = null) {
  navigate(to, select);
  if (current.value.project) nextTick(() => detailsRef.value?.focus());
  else focusItem(select);
}

function back() {
  const previous = goBack();
  if (previous) focusItem(previous.selected);
}

function up() {
  const from = location.value;
  goUp();
  focusItem(from);
}

function openItem(item) {
  selected.value = item.id;
  if (item.kind === "folder" || item.kind === "file") {
    go(item.id);
  } else if (item.app) {
    openApp(item.app, viewport);
  } else if (item.companion) {
    setVisible(item.companion, true);
    message.value = c.value.shown.replace("{name}", item.label);
  }
}

// Backspace and Alt+Left go back, Alt+Up goes up, as in Explorer.
function onRootKeydown(event) {
  const isBack = (event.key === "Backspace" && !event.altKey) || (event.key === "ArrowLeft" && event.altKey);
  if (isBack && history.value.length) {
    event.preventDefault();
    back();
  } else if (event.key === "ArrowUp" && event.altKey && current.value.parent) {
    event.preventDefault();
    up();
  }
}

// ---------- Folder contents (listbox, roving focus) ----------

let pointerType = "mouse";

// The item that takes Tab focus: the selected one, else the first.
const focusKey = computed(() =>
  items.value.some((item) => item.id === selected.value) ? selected.value : items.value[0]?.id
);

function focusItem(key) {
  nextTick(() => {
    if (inHobbies(location.value)) return; // DiaryView handles its own focus
    const k = key ?? focusKey.value;
    const target = k && rootRef.value?.querySelector(`[data-item="${k}"]`);
    // An empty folder has no items: keep focus in the window.
    (target || rootRef.value)?.focus();
  });
}

// A mouse click selects and a double-click opens; a tap opens at once.
function onItemClick(item) {
  if (pointerType === "mouse") selected.value = item.id;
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
    selected.value = next.id;
    focusItem(next.id);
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
