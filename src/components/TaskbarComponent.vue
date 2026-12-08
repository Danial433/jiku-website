<template>
  <!--
    Win95-style taskbar pinned to the bottom of the viewport. It replaces the old
    top navigation (NavigationComponent.vue) and the floating music pill.
    Layout: [Start (launcher)] | [one button per running app] ... [tray: companions, Media Player, EN/FR, clock]
    Below 640px app buttons show their icon only. Playback controls live in the
    music player window; the tray only opens it.
  -->
  <div
    class="fixed inset-x-0 bottom-0 z-[900]"
    v-motion
    :initial="{ y: 64 }"
    :enter="{
      y: 0,
      transition: { type: 'spring', stiffness: 250, damping: 20, mass: 0.5 }
    }"
  >
    <nav
      :aria-label="labels.label"
      class="taskbar-surface flex h-12 items-center gap-1 px-1 text-ink sm:h-10"
    >
      <!-- Launcher (the "Start" button, renamed) -->
      <div ref="launcherRoot" class="relative flex shrink-0">
        <button
          id="jiku-launcher-button"
          ref="launcherButton"
          type="button"
          class="win-btn h-9 sm:h-8"
          :class="{ 'is-pressed': menuOpen }"
          :aria-expanded="menuOpen"
          aria-controls="jiku-launcher-menu"
          @click="toggleMenu"
        >
          <img
            :src="launcherIconSrc"
            alt=""
            width="24"
            height="24"
            class="launcher-portrait shrink-0"
          />
          <span class="font-bold">{{ labels.launcher }}</span>
        </button>

        <!--
          Start menu (Windows 95 pattern): vertical banner, the apps with their
          desktop shortcut icons, an etched separator, then Display Properties.
        -->
        <div
          v-show="menuOpen"
          id="jiku-launcher-menu"
          ref="menuRef"
          class="bevel-raised absolute bottom-full left-0 mb-0.5 flex p-[3px]"
          @keydown="onMenuKeydown"
        >
          <!-- Vertical banner, as on the classic Start menu -->
          <div class="launcher-banner" aria-hidden="true">
            <span>{{ labels.menuBanner }}</span>
          </div>

          <ul role="menu" class="min-w-[13rem] max-w-[calc(100vw-3rem)] py-0.5" :aria-label="labels.menuLabel">
            <li v-for="item in menuApps" :key="item.key" role="none">
              <button type="button" role="menuitem" class="launcher-item w-full" @click="launch(item.key)">
                <img :src="item.image" width="32" height="32" alt="" class="launcher-icon" />
                <span>{{ item.label }}</span>
              </button>
            </li>

            <li role="separator" class="launcher-separator"></li>

            <li role="none">
              <button type="button" role="menuitem" class="launcher-item w-full" @click="openDisplay">
                <img :src="shortcutIcon('display')" width="32" height="32" alt="" class="launcher-icon" />
                <span>{{ desk.displayMenu }}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>

      <span class="taskbar-divider hidden sm:block" aria-hidden="true"></span>

      <!--
        One button per running app (open or minimized). The active window's
        button is pressed; pressing it minimizes, pressing another focuses it.
        Under 640px the buttons keep their 44px touch size and the strip
        scrolls sideways; the active one is scrolled into view.
      -->
      <ul ref="taskStrip" class="task-strip flex min-w-0 flex-1 items-center gap-1" :aria-label="labels.running">
        <li v-for="(win, i) in running" :key="win.id" class="shrink-0 sm:min-w-0 sm:shrink">
          <button
            type="button"
            class="win-btn h-9 w-11 justify-center px-0 sm:h-8 sm:w-40 sm:max-w-full sm:justify-start sm:px-3"
            :class="{ 'is-active': activeId === win.id }"
            :aria-pressed="activeId === win.id"
            :data-task-window="win.id"
            :aria-label="appTitle(win.id)"
            :title="appTitle(win.id)"
            @click="pressTask(win.id)"
          >
            <span
              class="inline-flex shrink-0"
              v-motion
              :initial="{ scale: 0.4, rotate: 180, opacity: 0 }"
              :enter="{
                scale: 1,
                rotate: 0,
                opacity: 1,
                transition: { type: 'spring', stiffness: 250, damping: 10, mass: 0.5, delay: 50 + i * 60 }
              }"
            >
              <img v-if="APPS[win.id].image" :src="APPS[win.id].image" width="16" height="16" alt="" class="h-4 w-4 shrink-0" />
              <Icon v-else :icon="APPS[win.id].icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
            </span>
            <span class="hidden truncate sm:inline">{{ appTitle(win.id) }}</span>
          </button>
        </li>
      </ul>

      <!-- System tray -->
      <div
        role="group"
        :aria-label="labels.tray"
        class="bevel-pane flex h-10 shrink-0 items-center gap-0.5 px-1 sm:h-8"
      >
        <CompanionsTray />

        <!-- Opens (or brings forward) the music player; only where it exists (local art). -->
        <button
          v-if="available.player"
          type="button"
          class="tray-btn"
          :aria-label="musicPlaying ? labels.playerPlaying : labels.player"
          :title="musicPlaying ? labels.playerPlaying : labels.player"
          @click="openPlayer"
        >
          <span class="relative inline-flex shrink-0">
            <Icon icon="pixelarticons:music" class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span v-if="musicPlaying" class="tray-playing" aria-hidden="true"></span>
          </span>
        </button>

        <button
          type="button"
          class="tray-btn font-bold"
          :aria-label="languageCode + ' · ' + labels.switchLanguage"
          :title="labels.switchLanguage"
          @click="toggleLanguage"
        >
          {{ languageCode }}
        </button>

        <!-- Hidden on the narrowest phones (they show their own clock) to leave room for tasks. -->
        <time
          class="hidden whitespace-nowrap px-1.5 font-pixel text-sm min-[420px]:inline"
          :datetime="now.toISOString()"
          :title="labels.clock"
        >
          {{ clock }}
        </time>
      </div>
    </nav>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useMusicPlayer } from "@/composables/useMusicPlayer";
import { available } from "@/data/luckyStarBox";
import CompanionsTray from "@/components/companions/CompanionsTray.vue";
import { APPS, useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { useTheme } from "@/composables/useTheme";
import { DESK_NOTES_ENABLED } from "@/composables/useDeskNotes";

const { currentLanguage, toggleLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const labels = computed(() => t.value.taskbar);
const desk = computed(() => t.value.desktop);

const route = useRoute();
const { running, activeId, open, focus, minimize } = useWindowManager();
const { viewport } = useCompanions();
const { openDisplayProperties } = useTheme();
const { player } = useMusicPlayer();

const launcherIconSrc = `${import.meta.env.BASE_URL}launcher-konata.png`;

// The desktop shortcut icons (public/jiku-icons/*.png), and the Jiku OS
// SVG icons (public/jiku-icons/*.svg) for START HERE.TXT (Home).
const shortcutIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.png`;
const jikuIcon = (name) => `${import.meta.env.BASE_URL}jiku-icons/${name}.svg`;

// Window titles, as the windows show them.
function appTitle(id) {
  return {
    home: desk.value.home,
    projects: t.value.home.projectsTitle,
    hobbies: desk.value.hobbies,
    computer: t.value.computer.title,
    cast: t.value.cast.title,
    desk: t.value.deskNotes.title,
    editor: t.value.deskEditor.title,
    notes: t.value.computer.fusenTitle,
    player: t.value.computer.playerTitle,
    typing1: t.value.computer.typingTitle,
    typing3: t.value.computer.typingTitle
  }[id];
}

// ---------- Start menu ----------

const menuApps = computed(() =>
  [
    ["computer", shortcutIcon("computer")],
    ["home", jikuIcon("text-file")],
    ["projects", shortcutIcon("folder")],
    ["hobbies", shortcutIcon("games")],
    ["cast", jikuIcon("cast")],
    ...(DESK_NOTES_ENABLED ? [["desk", jikuIcon("desk-notes")]] : [])
  ]
    .map(([id, image]) => ({ key: id, label: appTitle(id), image }))
    // Admin Login opens the Desk Editor, which handles the real sign-in.
    .concat(DESK_NOTES_ENABLED ? [{ key: "editor", label: t.value.deskEditor.menu, image: jikuIcon("text-file") }] : [])
);

const menuOpen = ref(false);
const launcherRoot = ref(null);
const launcherButton = ref(null);
const menuRef = ref(null);

function menuItems() {
  return menuRef.value ? Array.from(menuRef.value.querySelectorAll('[role="menuitem"]')) : [];
}

function launch(id) {
  closeMenu(false);
  open(id, viewport);
}

function openDisplay() {
  closeMenu(false);
  openDisplayProperties();
}

async function openMenu() {
  menuOpen.value = true;
  await nextTick();
  menuItems()[0]?.focus();
}

function closeMenu(returnFocus = true) {
  if (!menuOpen.value) return;
  menuOpen.value = false;
  if (returnFocus) launcherButton.value?.focus();
}

function toggleMenu() {
  if (menuOpen.value) closeMenu();
  else openMenu();
}

// Up/Down move (wrapping), Home/End jump; Esc closes (document handler).
function onMenuKeydown(event) {
  const items = menuItems();
  const index = items.indexOf(document.activeElement);
  const next = {
    ArrowDown: (index + 1) % items.length,
    ArrowUp: (index - 1 + items.length) % items.length,
    Home: 0,
    End: items.length - 1
  }[event.key];

  if (next === undefined) return;
  event.preventDefault();
  items[next]?.focus();
}

// ---------- Taskbar buttons ----------

const taskStrip = ref(null);

// Keep the active window's button visible in the scrolling strip (phones).
watch(
  [activeId, () => running.value.length],
  async ([id]) => {
    if (!id) return;
    await nextTick();
    taskStrip.value
      ?.querySelector(`[data-task-window="${id}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  },
  { immediate: true }
);

function pressTask(id) {
  if (activeId.value === id) {
    minimize(id);
  } else {
    focus(id);
  }
}

function onDocumentPointerDown(event) {
  if (menuOpen.value && !launcherRoot.value?.contains(event.target)) {
    closeMenu(false);
  }
}

function onDocumentKeydown(event) {
  if (event.key === "Escape" && menuOpen.value) closeMenu();
}

watch(() => route.fullPath, () => closeMenu(false));

// ---------- Tray ----------

const musicPlaying = computed(() => player.playing);

function openPlayer() {
  open("player", viewport);
}

const languageCode = computed(() => currentLanguage.value.toUpperCase());

const now = ref(new Date());
let clockTimer = null;

const clock = computed(() =>
  new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-US", {
    hour: "numeric",
    minute: "2-digit"
  }).format(now.value)
);

onMounted(() => {
  document.addEventListener("pointerdown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeydown);
  clockTimer = setInterval(() => {
    now.value = new Date();
  }, 15000);
});

onUnmounted(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown);
  document.removeEventListener("keydown", onDocumentKeydown);
  clearInterval(clockTimer);
});
</script>

<style scoped>
/* Win95 taskbar: a single raised edge along the top, flat face below. */
.taskbar-surface {
  background-color: var(--win-face);
  box-shadow:
    inset 0 1px 0 var(--win-light-2),
    inset 0 2px 0 var(--win-light);
  padding-bottom: env(safe-area-inset-bottom);
}

/* Task strip: scrolls sideways when the buttons don't fit (phones). No
   scrollbar: the cut-off button at the edge shows there is more. */
.task-strip {
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}

.task-strip::-webkit-scrollbar {
  display: none;
}

/* Etched vertical separator between the launcher and the tasks. */
.taskbar-divider {
  align-self: stretch;
  width: 2px;
  margin: 0.375rem 0.125rem;
  border-left: 1px solid var(--win-shadow);
  border-right: 1px solid var(--win-light);
}

.launcher-banner {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 1.75rem;
  padding: 0.5rem 0;
  background: var(--win-title);
  color: #ffffff;
  font-family: var(--win-font-pixel);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.launcher-banner span {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
}

.launcher-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  min-height: 2.75rem;
  padding: 0.25rem 1.25rem 0.25rem 0.5rem;
  color: var(--win-ink);
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  white-space: nowrap;
}

.launcher-separator {
  height: 2px;
  margin: 0.25rem 0.375rem;
  border-top: 1px solid var(--win-shadow);
  border-bottom: 1px solid var(--win-light);
}

/* Classic menu highlight: the theme's selection fill, white text (6.39:1 or more). */
.launcher-item:hover,
.launcher-item:focus-visible {
  background-color: var(--win-select);
  color: #ffffff;
  outline: none;
}

.launcher-icon {
  flex: none;
  width: 32px;
  height: 32px;
  image-rendering: pixelated;
}

/* Konata sits on the button's lower edge, as if peeking over a ledge. */
.launcher-portrait {
  align-self: flex-end;
  width: 24px;
  height: 24px;
  margin-bottom: -2px; /* rests just above the bottom bevel */
  image-rendering: pixelated;
}

/* Now playing: a small sakura dot on the tray note. */
.tray-playing {
  position: absolute;
  right: -3px;
  bottom: -2px;
  width: 6px;
  height: 6px;
  background-color: var(--win-sakura-ink);
  box-shadow: 0 0 0 1px var(--win-face);
}
</style>
