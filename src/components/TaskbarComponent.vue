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
          <img
            :src="sakuraSrc"
            alt=""
            width="20"
            height="20"
            class="launcher-sakura h-5 w-5 shrink-0"
          />
          <span class="font-bold">{{ labels.launcher }}</span>
        </button>

        <!--
          Start menu (Windows 95 pattern): vertical banner, then cascading
          Programs and Settings menus. Under 640px the cascades open inline.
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
            <li
              v-for="group in menuGroups"
              :key="group.key"
              role="none"
              class="launcher-group"
              @pointerenter="hoverGroup(group.key)"
            >
              <button
                type="button"
                role="menuitem"
                class="launcher-item w-full"
                :class="{ 'is-open': openGroup === group.key }"
                aria-haspopup="menu"
                :aria-expanded="openGroup === group.key"
                :data-group="group.key"
                @click="toggleGroup(group.key)"
              >
                <Icon :icon="group.icon" class="h-5 w-5 shrink-0" aria-hidden="true" />
                <span class="flex-1 text-left">{{ group.label }}</span>
                <svg class="launcher-arrow" width="4" height="7" viewBox="0 0 4 7" aria-hidden="true">
                  <path d="M0 0h1v7H0z M1 1h1v5H1z M2 2h1v3H2z M3 3h1v1H3z" fill="currentColor" />
                </svg>
              </button>

              <ul
                v-show="openGroup === group.key"
                role="menu"
                :aria-label="group.label"
                class="launcher-submenu bevel-raised p-[3px]"
              >
                <li v-for="item in group.items" :key="item.key" role="none">
                  <button type="button" role="menuitem" class="launcher-item w-full" @click="item.run">
                    <Icon :icon="item.icon" class="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{{ item.label }}</span>
                  </button>
                </li>
              </ul>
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

const sakuraSrc = `${import.meta.env.BASE_URL}sakura.svg`;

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

const menuGroups = computed(() => [
  {
    key: "programs",
    label: labels.value.programs,
    icon: "pixelarticons:folder",
    items: ["home", "projects", "hobbies", "chatroom"].map((id) => ({
      key: id,
      label: appTitle(id),
      icon: APPS[id].icon,
      run: () => launch(id)
    }))
  },
  {
    key: "settings",
    label: labels.value.settings,
    icon: "pixelarticons:sliders",
    items: [{ key: "display", label: desk.value.displayMenu, icon: "pixelarticons:monitor", run: openDisplay }]
  }
]);

const menuOpen = ref(false);
const openGroup = ref(null);
const launcherRoot = ref(null);
const launcherButton = ref(null);
const menuRef = ref(null);

// Visible menu items, in order (the open cascade's items follow their parent).
function menuItems() {
  return menuRef.value
    ? Array.from(menuRef.value.querySelectorAll('[role="menuitem"]')).filter((el) => el.offsetParent)
    : [];
}

function launch(id) {
  closeMenu(false);
  open(id, viewport);
}

function openDisplay() {
  closeMenu(false);
  openDisplayProperties();
}

// Pointer: hovering a group opens its cascade (desktop widths), as in Win95.
function hoverGroup(key) {
  if (viewport.width >= 640) openGroup.value = key;
}

async function toggleGroup(key, focusFirst = false) {
  openGroup.value = openGroup.value === key ? null : key;
  if (openGroup.value && focusFirst) {
    await nextTick();
    menuRef.value.querySelector(`[data-group="${key}"] + ul [role="menuitem"]`)?.focus();
  }
}

async function openMenu() {
  menuOpen.value = true;
  openGroup.value = null;
  await nextTick();
  menuItems()[0]?.focus();
}

function closeMenu(returnFocus = true) {
  if (!menuOpen.value) return;
  menuOpen.value = false;
  openGroup.value = null;
  if (returnFocus) launcherButton.value?.focus();
}

function toggleMenu() {
  if (menuOpen.value) closeMenu();
  else openMenu();
}

// Up/Down move, Home/End jump, Right opens a cascade, Left closes it, Esc closes.
function onMenuKeydown(event) {
  const items = menuItems();
  const current = document.activeElement;
  const index = items.indexOf(current);
  const group = current?.dataset.group;
  const parent = current?.closest(".launcher-submenu")?.previousElementSibling;

  if (event.key === "ArrowDown") {
    event.preventDefault();
    items[(index + 1) % items.length]?.focus();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    items[(index - 1 + items.length) % items.length]?.focus();
  } else if (event.key === "Home") {
    event.preventDefault();
    items[0]?.focus();
  } else if (event.key === "End") {
    event.preventDefault();
    items[items.length - 1]?.focus();
  } else if (event.key === "ArrowRight" && group) {
    event.preventDefault();
    if (openGroup.value !== group) toggleGroup(group, true);
    else menuRef.value.querySelector(`[data-group="${group}"] + ul [role="menuitem"]`)?.focus();
  } else if ((event.key === "ArrowLeft" || event.key === "Escape") && parent) {
    event.preventDefault();
    event.stopPropagation();
    openGroup.value = null;
    parent.focus();
  }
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
  min-height: 2.5rem;
  padding: 0.25rem 1rem 0.25rem 0.625rem;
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

/* Cascading menus open to the right of their item (640px and up). */
.launcher-group {
  position: relative;
}

.launcher-submenu {
  position: absolute;
  top: -3px;
  left: 100%;
  z-index: 1;
  min-width: 13rem;
}

.launcher-arrow {
  flex: none;
  margin-left: 1rem;
  shape-rendering: crispEdges;
}

/* Pocket PC (under 640px): cascades open inline under their item. */
@media (max-width: 639px) {
  .launcher-submenu {
    position: static;
    min-width: 0;
    padding: 0 0 0 1.25rem;
    box-shadow: none;
  }

  .launcher-arrow {
    transform: rotate(90deg);
  }
}

/* Classic menu highlight: the theme's selection fill, white text (6.39:1 or more). */
.launcher-item.is-open,
.launcher-item:hover,
.launcher-item:focus-visible {
  background-color: var(--win-select);
  color: #ffffff;
  outline: none;
}

.launcher-sakura {
  animation: sakuraSway 5s ease-in-out infinite alternate;
}

@keyframes sakuraSway {
  from {
    transform: rotate(-10deg);
  }

  to {
    transform: rotate(10deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .launcher-sakura {
    animation-duration: 15s;
  }
}
</style>
