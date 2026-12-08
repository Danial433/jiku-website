<template>
  <!--
    Win95-style taskbar pinned to the bottom of the viewport. It replaces the old
    top navigation (NavigationComponent.vue) and the floating music pill.
    Layout: [Jiku launcher] | [one button per running app] ... [tray: companions, music, EN/FR, clock]
    Below 640px app buttons show their icon only.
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
      <div ref="launcherRoot" class="relative shrink-0">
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
          <!-- Original pixel cat peeking over the button's lower edge (art/launcher-cat). -->
          <img
            :src="catSrc"
            alt=""
            width="24"
            height="24"
            class="launcher-cat shrink-0"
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
      -->
      <ul class="flex min-w-0 flex-1 items-center gap-1" :aria-label="labels.running">
        <li v-for="(win, i) in running" :key="win.id" class="min-w-0 shrink">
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
              <Icon :icon="APPS[win.id].icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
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
        <BackgroundMusic />

        <button
          type="button"
          class="tray-btn font-bold"
          :aria-label="languageCode + ' · ' + labels.switchLanguage"
          :title="labels.switchLanguage"
          @click="toggleLanguage"
        >
          {{ languageCode }}
        </button>

        <time
          class="whitespace-nowrap px-1.5 font-pixel text-sm"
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
import BackgroundMusic from "@/components/BackgroundMusic.vue";
import CompanionsTray from "@/components/companions/CompanionsTray.vue";
import { APPS, useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { useTheme } from "@/composables/useTheme";

const { currentLanguage, toggleLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const labels = computed(() => t.value.taskbar);
const desk = computed(() => t.value.desktop);

const route = useRoute();
const { running, activeId, open, focus, minimize } = useWindowManager();
const { viewport } = useCompanions();
const { openDisplayProperties } = useTheme();

const catSrc = `${import.meta.env.BASE_URL}launcher-cat.png`;

// Same Windows 95/98 icons as the desktop shortcuts (public/win95-icons).
const shortcutIcon = (name) => `${import.meta.env.BASE_URL}win95-icons/${name}.png`;

// Window titles, as the windows show them.
function appTitle(id) {
  return {
    home: desk.value.home,
    projects: t.value.home.projectsTitle,
    hobbies: desk.value.hobbies,
    chatroom: desk.value.chatroom
  }[id];
}

// ---------- Start menu ----------

const menuApps = computed(() =>
  [
    ["home", "my-computer"],
    ["projects", "folder"],
    ["hobbies", "joystick"],
    ["chatroom", "netmeeting-chat"]
  ].map(([id, image]) => ({ key: id, label: appTitle(id), image: shortcutIcon(image) }))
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

/* The cat sits on the button's lower edge, as if peeking over a ledge. */
.launcher-cat {
  align-self: flex-end;
  width: 24px;
  height: 24px;
  margin-bottom: -2px; /* paws rest just above the bottom bevel */
  image-rendering: pixelated;
}
</style>
