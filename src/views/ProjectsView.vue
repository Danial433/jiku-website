<template>
  <!--
    Projects app window content (Jiku OS): a Windows 95 style Explorer.
    Left: folder tree (Desktop > My Computer, Projects > one folder per project).
    Right: the open folder's contents, or a project's details.
    The tree highlight and the address bar both follow the open folder.
    Double-click or Enter opens a folder; Back (button, Backspace, Alt+Left)
    returns to the previous folder with the same item still selected.
    The layout follows the window's width, not the browser's (container query).
  -->
  <div ref="rootRef" class="explorer" @keydown="onRootKeydown">
    <!-- Toolbar: Back + address bar -->
    <div class="explorer__toolbar">
      <button type="button" class="win-btn" :disabled="!history.length" @click="goBack">
        <Icon icon="pixelarticons:arrow-left" class="h-4 w-4 shrink-0" aria-hidden="true" />
        {{ ex.back }}
      </button>

      <div class="explorer__address">
        <span :id="ids.address" class="explorer__address-label">{{ ex.address }}</span>
        <output class="win-field explorer__address-field" :aria-labelledby="ids.address" aria-live="polite">
          <img :src="current.icon" width="16" height="16" alt="" class="explorer__icon-sm" />
          <span class="truncate">{{ addressPath }}</span>
        </output>
      </div>
    </div>

    <div class="explorer__panes">
      <!-- Folder tree -->
      <div class="explorer__tree bevel-sunken">
        <ul role="tree" :aria-label="ex.folders">
          <li
            v-for="(node, i) in treeNodes"
            :key="node.id"
            role="treeitem"
            :aria-level="node.level"
            :aria-expanded="node.hasChildren ? 'true' : undefined"
            :aria-selected="node.id === location ? 'true' : 'false'"
            :tabindex="node.id === treeFocus ? 0 : -1"
            :data-tree="node.id"
            class="explorer__tree-item"
            :style="{ paddingLeft: `${(node.level - 1) * 1.125 + 0.25}rem` }"
            @click="navigate(node.id)"
            @keydown="onTreeKeydown($event, i)"
            @focus="treeFocus = node.id"
          >
            <!-- Dotted Win95 tree lines (decorative). -->
            <span
              v-for="guide in node.guides"
              :key="guide.col"
              class="explorer__guide"
              :class="guide.kind"
              :style="{ left: `${guide.col * 1.125 + 0.75}rem` }"
              aria-hidden="true"
            ></span>
            <img :src="node.icon" width="16" height="16" alt="" class="explorer__icon-sm" />
            <span class="explorer__tree-label">{{ node.label }}</span>
          </li>
        </ul>
      </div>

      <!-- Contents of the open folder -->
      <div class="explorer__view bevel-sunken">
        <!-- A project folder: its details -->
        <article
          v-if="current.project"
          :key="location"
          class="explorer__details"
          v-motion
          :initial="{ opacity: 0, y: 8 }"
          :enter="{ opacity: 1, y: 0, transition: { type: 'keyframes', duration: 160, ease: 'easeOut' } }"
        >
          <header class="flex items-center gap-3">
            <span class="explorer__details-icon bevel-raised">
              <img :src="current.iconLg" width="32" height="32" alt="" aria-hidden="true" class="explorer__icon-lg" />
            </span>
            <div class="min-w-0">
              <h3 ref="detailsHeadingRef" tabindex="-1" class="explorer__details-title">
                {{ current.project.title }}
              </h3>
              <p class="explorer__meta">{{ current.project.type }}</p>
            </div>
          </header>

          <p class="mt-3 max-w-prose">{{ current.project.description }}</p>

          <dl class="explorer__props">
            <dt>{{ ex.log }}</dt>
            <dd>{{ current.project.log }}</dd>
            <dt>{{ ex.status }}</dt>
            <dd>{{ current.project.status }}</dd>
            <dt>{{ ex.type }}</dt>
            <dd>{{ current.project.type }}</dd>
            <dt>{{ ex.progress }}</dt>
            <dd class="flex items-center gap-2">
              <span
                class="explorer__progress bevel-sunken"
                role="progressbar"
                :aria-valuenow="current.project.progress"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-label="ex.progress"
              >
                <span class="explorer__progress-fill" :style="{ width: `${current.project.progress}%` }"></span>
              </span>
              <span class="explorer__meta">{{ current.project.progress }}%</span>
            </dd>
            <dt>{{ ex.learned }}</dt>
            <dd>
              <ul class="flex flex-wrap gap-1">
                <li v-for="tech in current.project.technologies" :key="tech" class="explorer__tag bevel-pane">
                  {{ tech }}
                </li>
              </ul>
            </dd>
          </dl>

          <a
            v-if="current.project.github"
            :href="current.project.github"
            target="_blank"
            rel="noopener noreferrer"
            class="win-btn mt-4"
          >
            <Icon icon="mingcute:github-fill" class="h-4 w-4 shrink-0" aria-hidden="true" />
            GitHub
          </a>
        </article>

        <!-- Any other folder: its items as large icons -->
        <template v-else>
          <p v-if="location === 'projects'" class="explorer__intro">{{ t.home.projectsSubtitle }}</p>
          <ul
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
          <p :id="ids.hint" class="sr-only">{{ ex.openHint }}</p>
        </template>
      </div>
    </div>

    <!-- Status bar -->
    <div class="win-statusbar">
      <span class="win-pane">{{ statusText }}</span>
    </div>
  </div>
</template>

<script>
let explorerCount = 0;
</script>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const ex = computed(() => t.value.explorer);

const { open: openApp } = useWindowManager();
const { viewport } = useCompanions();

const n = ++explorerCount;
const ids = { address: `explorer-address-${n}`, hint: `explorer-hint-${n}` };

const rootRef = ref(null);
const detailsHeadingRef = ref(null);

// Jiku OS desktop shortcut icons: original 32x32 pixel art (public/jiku-icons/*.png,
// source in art/desktop-icons).
const icon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.png`;

// Original project art (art/project-icons): 32x32 in the file pane and details
// header, a simplified 16x16 in the tree and address bar.
const projectIcon = (id, size) => `${import.meta.env.BASE_URL}project-icons/${id}-${size}.png`;

// ---------- Folders ----------

// Every folder, keyed by id, with its parent. Project folders use the project's
// stable id, so the open folder survives an EN/FR switch.
const folders = computed(() => {
  const list = {
    desktop: { label: ex.value.desktop, icon: icon("display"), parent: null },
    computer: { label: ex.value.myComputer, icon: icon("computer"), parent: "desktop" },
    projects: { label: t.value.desktop.projects, icon: icon("folder"), parent: "desktop" }
  };
  // Keyed by the project's stable id (titles differ between EN and FR).
  t.value.home.projects.forEach((project) => {
    list[`project-${project.id}`] = {
      label: project.title,
      icon: projectIcon(project.id, 16),
      iconLg: projectIcon(project.id, 32),
      parent: "projects",
      project
    };
  });
  return list;
});

function levelOf(id) {
  let level = 1;
  for (let p = folders.value[id].parent; p; p = folders.value[p].parent) level++;
  return level;
}

function isLastChild(id) {
  const parent = folders.value[id].parent;
  const siblings = Object.keys(folders.value).filter((k) => folders.value[k].parent === parent);
  return siblings[siblings.length - 1] === id;
}

// Tree rows in display order (always expanded). Each row carries its dotted
// guide lines: an elbow to its parent ("is-last" stops it halfway), plus a
// straight line in each ancestor column whose branch continues below.
const treeNodes = computed(() =>
  Object.entries(folders.value).map(([id, folder]) => {
    const level = levelOf(id);
    const guides = [];
    if (level > 1) guides.push({ col: level - 2, kind: isLastChild(id) ? "is-elbow is-last" : "is-elbow" });
    let ancestor = folder.parent;
    for (let col = level - 3; col >= 0 && ancestor; col--) {
      if (!isLastChild(ancestor)) guides.push({ col, kind: "is-through" });
      ancestor = folders.value[ancestor].parent;
    }
    return {
      id,
      ...folder,
      level,
      guides,
      hasChildren: Object.values(folders.value).some((f) => f.parent === id)
    };
  })
);

// What the open folder contains. My Computer holds the other apps.
const items = computed(() => {
  if (location.value === "computer") {
    return [
      { key: "app-home", label: t.value.desktop.home, icon: icon("computer"), app: "home" },
      { key: "app-hobbies", label: t.value.desktop.hobbies, icon: icon("games"), app: "hobbies" },
      { key: "app-chatroom", label: t.value.desktop.chatroom, icon: icon("chat"), app: "chatroom" }
    ];
  }
  return Object.entries(folders.value)
    .filter(([, folder]) => folder.parent === location.value)
    .map(([id, folder]) => ({ key: id, label: folder.label, icon: folder.iconLg ?? folder.icon }));
});

// ---------- Navigation ----------

const location = ref("projects");
const selected = ref(null);
const history = ref([]); // [{ location, selected }], newest last

const current = computed(() => folders.value[location.value]);

const addressPath = computed(() => {
  const parts = [];
  for (let id = location.value; id; id = folders.value[id].parent) parts.unshift(folders.value[id].label);
  return parts.join("\\");
});

const statusText = computed(() => {
  const project = current.value.project;
  if (project) return `${project.status} · ${project.progress}%`;
  return ex.value.objects.replace("{n}", items.value.length);
});

function navigate(to) {
  if (to === location.value) return;
  history.value.push({ location: location.value, selected: selected.value });
  const from = location.value;
  location.value = to;
  // Going up to a parent selects the folder you came from, as Explorer does.
  selected.value = folders.value[from].parent === to ? from : null;
}

function goBack() {
  const previous = history.value.pop();
  if (!previous) return;
  location.value = previous.location;
  selected.value = previous.selected;
  focusItem(previous.selected);
}

function openItem(item) {
  selected.value = item.key;
  if (item.app) {
    openApp(item.app, viewport);
    return;
  }
  navigate(item.key);
  if (folders.value[item.key].project) {
    nextTick(() => detailsHeadingRef.value?.focus());
  } else {
    focusItem(null);
  }
}

// Backspace and Alt+Left go back, as in Explorer.
function onRootKeydown(event) {
  if ((event.key === "Backspace" && !event.altKey) || (event.key === "ArrowLeft" && event.altKey)) {
    if (!history.value.length) return;
    event.preventDefault();
    goBack();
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
    rootRef.value?.querySelector(`[data-item="${k}"]`)?.focus();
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

// ---------- Tree (roving focus) ----------

const treeFocus = ref(location.value);
watch(location, (id) => (treeFocus.value = id));

function onTreeKeydown(event, index) {
  const last = treeNodes.value.length - 1;
  const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: last };
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    navigate(treeNodes.value[index].id);
  } else if (event.key in moves) {
    event.preventDefault();
    const id = treeNodes.value[Math.min(Math.max(moves[event.key], 0), last)].id;
    treeFocus.value = id;
    nextTick(() => rootRef.value?.querySelector(`[data-tree="${id}"]`)?.focus());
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
}

/* ---------- Toolbar ---------- */

/* Toolbar strip, etched off from the panes as in Explorer. */
.explorer__toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.125rem 0.125rem 0.375rem;
  box-shadow:
    0 1px 0 var(--win-light),
    inset 0 -1px 0 var(--win-shadow);
}

.explorer__address {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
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

/* ---------- Panes ---------- */

.explorer__panes {
  display: grid;
  flex: 1 1 auto;
  min-height: 0;
  grid-template-columns: minmax(10rem, 14rem) 1fr;
  gap: 0.25rem;
}

.explorer__tree,
.explorer__view {
  min-height: 0;
  overflow: auto;
  padding: 0.25rem;
}

/* Narrow window: tree on top, contents below. */
@container (max-width: 540px) {
  .explorer__panes {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }

  .explorer__tree {
    max-height: 7.5rem;
  }

  .explorer__address-label {
    display: none;
  }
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

/* ---------- Tree ---------- */

.explorer__tree-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding-block: 0.125rem;
  padding-right: 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  white-space: nowrap;
  cursor: default;
}

.explorer__tree-label {
  padding: 0 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Dotted guide lines. Elbow: down from the parent's icon, then across to this
   row's icon; the last child stops halfway. Through: a parent's branch
   passing this row. */
.explorer__guide {
  position: absolute;
  top: 0;
  bottom: 0;
  pointer-events: none;
  border-left: 1px dotted var(--win-shadow);
}

.explorer__guide.is-last {
  bottom: 50%;
}

.explorer__guide.is-elbow::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 0;
  width: 0.5rem;
  border-top: 1px dotted var(--win-shadow);
}

.explorer__guide.is-elbow:not(.is-last)::after {
  top: 50%;
}

.explorer__tree-item[aria-selected="true"] .explorer__tree-label {
  background-color: var(--win-select);
  color: #ffffff;
}

.explorer__tree-item:focus-visible {
  outline: none;
}

.explorer__tree-item:focus-visible .explorer__tree-label {
  outline: 1px dotted var(--win-ink);
  outline-offset: 0;
}

/* My desktop: plum on the rose selection is only 2.1:1, so the focus ring
   sits outside the fill, on the white pane (15:1), as it does for the items. */
:global([data-theme="lucky-star"]) .explorer__tree-item:focus-visible .explorer__tree-label {
  outline-offset: 1px;
}

/* ---------- Large icons ---------- */

.explorer__intro {
  margin: 0.25rem 0.5rem 0.75rem;
  max-width: 60ch;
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
  /* Wrap between words, as Explorer does; break a word only if it can't fit. */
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

/* ---------- Details ---------- */

.explorer__details {
  padding: 0.5rem 0.75rem 0.75rem;
}

.explorer__details-icon {
  display: grid;
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
  place-items: center;
  color: var(--win-link);
}

.explorer__details-title {
  font-family: var(--win-font-pixel);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.2;
  outline: none;
}

.explorer__meta {
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  color: var(--win-muted);
}

.explorer__props {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.375rem 1rem;
  align-items: center;
  margin-top: 1rem;
}

.explorer__props dt {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

.explorer__props dd {
  font-family: var(--win-font-mono);
  font-size: 0.8125rem;
}

.explorer__progress {
  display: block;
  width: 10rem;
  max-width: 100%;
  height: 1rem;
  padding: 3px;
}

.explorer__progress-fill {
  display: block;
  height: 100%;
  background: repeating-linear-gradient(90deg, var(--win-sakura-ink) 0 6px, transparent 6px 8px);
}

.explorer__tag {
  padding: 0.0625rem 0.375rem;
  background-color: var(--win-face);
}
</style>
