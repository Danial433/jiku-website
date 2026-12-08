<template>
  <!-- Tray button + Win95 popup menu for the desktop companions. -->
  <div ref="rootRef" class="relative">
    <button
      ref="buttonRef"
      type="button"
      class="tray-btn"
      :class="{ 'bg-face-shade': open }"
      aria-haspopup="menu"
      :aria-expanded="open"
      aria-controls="jiku-companions-menu"
      :aria-label="labels.menuButton"
      :title="labels.menuButton"
      @click="open ? close() : openMenu()"
    >
      <Icon icon="pixelarticons:mood-happy" class="h-4 w-4 shrink-0" aria-hidden="true" />
    </button>

    <div
      v-show="open"
      id="jiku-companions-menu"
      ref="menuRef"
      class="bevel-raised absolute bottom-full right-0 mb-1 w-64 max-w-[calc(100vw-1rem)] bg-face p-0.5 text-ink"
      role="menu"
      :aria-label="labels.menuTitle"
      @keydown="onMenuKeydown"
    >
      <button
        v-for="item in toggles"
        :key="item.id"
        type="button"
        role="menuitemcheckbox"
        class="companion-item"
        :aria-checked="item.checked"
        @click="item.toggle"
      >
        <span class="check" aria-hidden="true">
          <svg v-if="item.checked" width="7" height="7" viewBox="0 0 7 7">
            <path d="M6 0h1v2H6z M5 2h1v1H5z M4 3h1v1H4z M0 2h1v2H0z M1 3h1v2H1z M2 4h1v2H2z M3 4h1v1H3z" fill="currentColor" />
          </svg>
        </span>
        <Icon :icon="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{{ item.label }}</span>
      </button>

      <div class="menu-separator" role="separator"></div>

      <button type="button" role="menuitem" class="companion-item" @click="nextCalendarSkin">
        <span class="check" aria-hidden="true"></span>
        <Icon icon="pixelarticons:image" class="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{{ labels.changePicture }}</span>
      </button>
      <button type="button" role="menuitem" class="companion-item" @click="reset">
        <span class="check" aria-hidden="true"></span>
        <Icon icon="pixelarticons:reload" class="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{{ labels.resetLayout }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { useCompanions } from "@/composables/useCompanions";
import { useDesktopIcons } from "@/composables/useDesktopIcons";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { state, isFloating, setVisible, dancerPaused, setDancerPaused, nextCalendarSkin, resetLayout } =
  useCompanions();
const { arrangeIcons } = useDesktopIcons();
const { currentLanguage } = useLanguage();
const labels = computed(() => text[currentLanguage.value].companions);

const open = ref(false);
const rootRef = ref(null);
const buttonRef = ref(null);
const menuRef = ref(null);

const toggles = computed(() => {
  const items = [
    { id: "clock", icon: "pixelarticons:clock", label: labels.value.showClock, checked: state.clock.visible, toggle: () => setVisible("clock", !state.clock.visible) },
    { id: "calendar", icon: "pixelarticons:calendar", label: labels.value.showCalendar, checked: state.calendar.visible, toggle: () => setVisible("calendar", !state.calendar.visible) },
    { id: "dancer", icon: "pixelarticons:human-handsup", label: labels.value.showDancer, checked: state.dancer.visible, toggle: () => setVisible("dancer", !state.dancer.visible) },
    { id: "pause", icon: "pixelarticons:pause", label: labels.value.pauseDancer, checked: dancerPaused.value, toggle: () => setDancerPaused(!dancerPaused.value) }
  ];
  // "Keep on top" only means something on the floating desktop layer.
  if (isFloating.value) {
    items.push({ id: "top", icon: "pixelarticons:arrow-bar-up", label: labels.value.keepOnTop, checked: state.onTop, toggle: () => (state.onTop = !state.onTop) });
  }
  return items;
});

function items() {
  return menuRef.value ? Array.from(menuRef.value.querySelectorAll("button")) : [];
}

async function openMenu() {
  open.value = true;
  await nextTick();
  items()[0]?.focus();
}

function close(returnFocus = true) {
  if (!open.value) return;
  open.value = false;
  if (returnFocus) buttonRef.value?.focus();
}

function reset() {
  if (!window.confirm(labels.value.resetConfirm)) return;
  resetLayout();
  arrangeIcons();
  close();
}

function onMenuKeydown(event) {
  const list = items();
  const index = list.indexOf(document.activeElement);
  const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: list.length - 1 };

  if (event.key in moves) {
    event.preventDefault();
    list[(moves[event.key] + list.length) % list.length]?.focus();
  } else if (event.key === "Escape") {
    event.preventDefault();
    close();
  } else if (event.key === "Tab") {
    close(false);
  }
}

function onDocumentPointerDown(event) {
  if (open.value && !rootRef.value?.contains(event.target)) close(false);
}

onMounted(() => document.addEventListener("pointerdown", onDocumentPointerDown));
onUnmounted(() => document.removeEventListener("pointerdown", onDocumentPointerDown));
</script>

<style scoped>
.companion-item {
  display: flex;
  width: 100%;
  min-height: 2.25rem;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.5rem 0 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  text-align: left;
  color: var(--win-ink);
}

.companion-item:hover,
.companion-item:focus-visible {
  background-color: var(--win-select);
  color: #ffffff;
  outline: none;
}

.check {
  display: grid;
  width: 0.75rem;
  place-items: center;
  flex: none;
}

.check svg {
  shape-rendering: crispEdges;
}

.menu-separator {
  height: 2px;
  margin: 0.25rem 0.375rem;
  border-top: 1px solid var(--win-shadow);
  border-bottom: 1px solid var(--win-light);
}

@media (min-width: 640px) {
  .companion-item {
    min-height: 1.875rem;
  }
}
</style>
