<template>
  <!--
    Display Properties: a native <dialog> opened with showModal(), so the browser
    handles the top layer, Esc, focus trapping and returning focus to the opener.
  -->
  <dialog
    ref="dialogRef"
    class="display-dialog m-auto w-[min(26rem,calc(100vw-1rem))] max-h-[calc(100dvh-var(--taskbar-h)-1rem)] overflow-visible bg-transparent p-0 text-ink"
    :aria-labelledby="titleId"
    @close="onClose"
    @click.self="cancel"
  >
    <div class="win-window flex max-h-[inherit] flex-col">
      <div class="win-titlebar">
        <Icon icon="pixelarticons:monitor" class="h-4 w-4 shrink-0" aria-hidden="true" />
        <h2 :id="titleId" class="min-w-0 flex-1 truncate text-[inherit] font-[inherit] leading-[inherit]">
          {{ desk.dialogTitle }}
        </h2>
        <button type="button" class="win-control" :aria-label="windowLabels.close" @click="cancel">
          <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
            <path d="M0 0h2v1H0z M6 0h2v1H6z M1 1h2v1H1z M5 1h2v1H5z M2 2h4v1H2z M3 3h2v1H3z M2 4h4v1H2z M1 5h2v1H1z M5 5h2v1H5z M0 6h2v1H0z M6 6h2v1H6z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div class="min-h-0 overflow-y-auto px-3 pb-3 pt-4">
        <!--
          Preview monitor. data-theme scopes the selected theme's variables to this
          box only, so the preview changes without touching the real desktop.
        -->
        <div class="mx-auto w-56" role="img" :aria-label="`${desk.preview}: ${themeName(selected)}`">
          <div class="bevel-raised bg-face p-2 pb-3">
            <div class="bevel-sunken p-0.5">
              <div
                :data-theme="selected"
                class="preview-screen relative h-28 overflow-hidden"
              >
                <!-- Mini desktop icons -->
                <div class="absolute left-1.5 top-1.5 flex flex-col gap-1.5" aria-hidden="true">
                  <span v-for="n in 3" :key="n" class="block h-3 w-3 bg-white/90 outline outline-1 outline-[#1f3329]/60"></span>
                </div>

                <!-- Mini window, in the selected theme's title bar colour -->
                <div class="win-window absolute left-8 right-4 top-4 p-[2px]">
                  <div class="preview-title flex h-2.5 items-center justify-end gap-px px-0.5">
                    <span v-for="n in 3" :key="n" class="block h-1.5 w-1.5 bg-face"></span>
                  </div>
                  <div class="space-y-1 bg-face p-1.5">
                    <span class="block h-1 w-3/4 bg-ink/70"></span>
                    <span class="block h-1 w-1/2 bg-ink/40"></span>
                  </div>
                </div>

                <!-- Mini taskbar -->
                <div class="absolute inset-x-0 bottom-0 flex h-3 items-center bg-face px-0.5 shadow-[inset_0_1px_0_var(--win-light)]">
                  <span class="block h-2 w-5 bg-face shadow-[inset_-1px_-1px_0_var(--win-dark),inset_1px_1px_0_var(--win-light)]"></span>
                </div>
              </div>
            </div>
          </div>
          <!-- Monitor stand -->
          <div class="mx-auto h-2 w-10 bevel-raised bg-face"></div>
          <div class="mx-auto h-2 w-24 bevel-raised bg-face"></div>
        </div>

        <fieldset class="mt-4">
          <legend class="mb-1.5 font-pixel text-[0.9375rem] font-semibold">{{ desk.wallpaper }}</legend>

          <div class="win-field max-h-48 overflow-y-auto p-0.5">
            <label
              v-for="theme in themes"
              :key="theme.id"
              class="theme-option flex cursor-pointer items-start gap-2 px-2 py-1.5"
              :class="{ 'is-selected': selected === theme.id }"
            >
              <input
                v-model="selected"
                type="radio"
                name="jiku-theme"
                :value="theme.id"
                class="mt-1 h-4 w-4 shrink-0 accent-[#1f3329]"
              />
              <span
                class="mt-0.5 block h-4 w-6 shrink-0 bevel-pane"
                :data-theme="theme.id"
                :style="{ background: 'var(--win-wallpaper), var(--win-desktop)' }"
                aria-hidden="true"
              ></span>
              <span class="min-w-0">
                <span class="block font-semibold leading-tight">{{ themeName(theme.id) }}</span>
                <span class="theme-desc block text-sm leading-snug">{{ themeDescription(theme.id) }}</span>
              </span>
            </label>
          </div>
        </fieldset>

        <!-- Classic dialog buttons: OK applies and closes, Apply keeps it open. -->
        <div class="mt-4 flex justify-end gap-2">
          <button type="button" class="win-btn min-w-[5.5rem] justify-center" @click="confirm">
            {{ desk.ok }}
          </button>
          <button type="button" class="win-btn min-w-[5.5rem] justify-center" @click="cancel">
            {{ desk.cancel }}
          </button>
          <button
            type="button"
            class="win-btn min-w-[5.5rem] justify-center"
            :disabled="selected === currentTheme"
            @click="apply"
          >
            {{ desk.apply }}
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useTheme } from "@/composables/useTheme";

const titleId = "display-properties-title";

const { currentLanguage } = useLanguage();
const desk = computed(() => text[currentLanguage.value].desktop);
const windowLabels = computed(() => text[currentLanguage.value].window);

const { themes, currentTheme, setTheme, displayPropertiesOpen, closeDisplayProperties } = useTheme();

const dialogRef = ref(null);
// The theme picked in the list; it only reaches the desktop on Apply or OK.
const selected = ref(currentTheme.value);

const themeName = (id) => desk.value.themes[id]?.name ?? id;
const themeDescription = (id) => desk.value.themes[id]?.description ?? "";

watch(displayPropertiesOpen, async (open) => {
  const dialog = dialogRef.value;
  if (!dialog) return;

  if (open && !dialog.open) {
    selected.value = currentTheme.value;
    dialog.showModal();
    // Start on the checked theme, like a native radio group.
    await nextTick();
    dialog.querySelector('input[type="radio"]:checked')?.focus();
  } else if (!open && dialog.open) {
    dialog.close();
  }
});

// Fires for Esc and every programmatic close: keep the shared state in sync.
function onClose() {
  closeDisplayProperties();
}

function apply() {
  setTheme(selected.value);
}

function confirm() {
  apply();
  closeDisplayProperties();
}

function cancel() {
  closeDisplayProperties();
}
</script>

<style scoped>
.display-dialog::backdrop {
  background: rgba(31, 51, 41, 0.35);
}

.preview-screen {
  background: var(--win-wallpaper);
  background-color: var(--win-desktop);
}

.preview-title {
  background: var(--win-title);
}

/* Selected theme row: the current theme's highlight fill with white text (6.39:1 or more). */
.theme-option.is-selected {
  background-color: var(--win-select);
  color: #ffffff;
}

.theme-desc {
  color: var(--win-muted);
}

.theme-option.is-selected .theme-desc {
  color: #ffffff;
}

.theme-option:focus-within {
  outline: 1px dotted currentColor;
  outline-offset: -2px;
}

/* The pop-in matches restored windows: short, no bounce. */
.display-dialog[open] > .win-window {
  animation: dialogOpen 160ms cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes dialogOpen {
  from {
    opacity: 0;
    transform: scale(0.96);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .display-dialog[open] > .win-window {
    animation: none;
  }
}
</style>
