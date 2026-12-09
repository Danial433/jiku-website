<template>
  <!--
    The startup popup (useStartupPopups.js): a mini sticky note pinned near
    the top right of the desktop instead of the whole app. Non-modal: it
    doesn't take focus, Esc (when focused) or × dismisses it, and Open Desk
    Notes hands over to the full reader.
  -->
  <Transition name="desk-sticky">
    <aside
      v-if="sticky"
      class="desk-sticky"
      :class="`desk-sticky--${sticky.kind}`"
      :aria-label="heading"
      @keydown.esc="dismiss"
    >
      <span class="desk-sticky__tape" aria-hidden="true"></span>

      <header class="desk-sticky__head">
        <div class="min-w-0">
          <h2 class="desk-sticky__title">{{ heading }}</h2>
          <time class="desk-sticky__date" :datetime="dateValue">{{ dateLabel }}</time>
        </div>
        <button type="button" class="desk-sticky__close" :aria-label="notesUi.dismiss" @click="dismiss">
          <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
            <path d="M0 0h2v1H0z M6 0h2v1H6z M1 1h2v1H1z M5 1h2v1H5z M2 2h4v1H2z M3 3h2v1H3z M2 4h4v1H2z M1 5h2v1H1z M5 5h2v1H5z M0 6h2v1H0z M6 6h2v1H6z" fill="currentColor" />
          </svg>
        </button>
      </header>

      <p class="desk-sticky__body" :lang="sticky.kind === 'note' ? sticky.note.lang : undefined">{{ bodyText }}</p>

      <button v-if="sticky.kind === 'note'" type="button" class="win-btn desk-sticky__open" @click="openFull">
        {{ notesUi.openFull }}
      </button>
    </aside>
  </Transition>
</template>

<script setup>
import { computed } from "vue";
import { useStickyNote } from "@/composables/useStartupPopups";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const notesUi = computed(() => t.value.deskNotes);

const { sticky, dismissSticky } = useStickyNote();
const { open } = useWindowManager();
const { viewport } = useCompanions();

const heading = computed(() => {
  if (!sticky.value) return "";
  if (sticky.value.kind === "fact") return t.value.funFact.title;
  return sticky.value.note.title || notesUi.value.from;
});

const bodyText = computed(() => (sticky.value?.kind === "fact" ? sticky.value.fact.text : sticky.value?.note.body || ""));

const date = computed(() => {
  if (!sticky.value) return null;
  if (sticky.value.kind === "note") return sticky.value.note.publishedAt;
  const [y, m, d] = sticky.value.fact.date.split("-").map(Number);
  return new Date(y, m - 1, d);
});

const dateValue = computed(() =>
  sticky.value?.kind === "fact" ? sticky.value.fact.date : date.value?.toISOString()
);

const dateLabel = computed(() =>
  date.value
    ? new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(date.value)
    : ""
);

function dismiss() {
  dismissSticky();
}

function openFull() {
  dismissSticky();
  open("desk", viewport);
}
</script>

<style scoped>
/* Pinned near the top right, over the windows, under the taskbar. */
.desk-sticky {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  z-index: 5000;
  display: flex;
  width: min(17rem, calc(100vw - 2rem));
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.125rem 0.875rem 0.875rem;
  pointer-events: auto;
  color: #3d1838;
  background-color: var(--sticky-paper, #fff4b8);
  transform: rotate(-1.5deg);
  box-shadow:
    inset 0 -1px 0 rgba(61, 24, 56, 0.18),
    2px 2px 0 rgba(61, 24, 56, 0.35);
}

.desk-sticky--fact {
  --sticky-paper: #ffe0ee;
}

/* A strip of tape holding the note up. */
.desk-sticky__tape {
  position: absolute;
  top: -0.5rem;
  left: 50%;
  width: 4.5rem;
  height: 1rem;
  background-color: rgba(255, 255, 255, 0.6);
  transform: translateX(-50%) rotate(2deg);
  box-shadow: 0 0 0 1px rgba(61, 24, 56, 0.12);
}

.desk-sticky__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.desk-sticky__title {
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.desk-sticky__date {
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
  color: #6b3a62;
}

.desk-sticky__close {
  display: inline-grid;
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
  place-items: center;
  color: #3d1838;
}

.desk-sticky__close:hover {
  background-color: rgba(61, 24, 56, 0.08);
}

.desk-sticky__close:focus-visible,
.desk-sticky__open:focus-visible {
  outline: 1px dotted #3d1838;
  outline-offset: 1px;
}

/* Long notes stop after a few lines; Open Desk Notes shows the rest. */
.desk-sticky__body {
  display: -webkit-box;
  overflow: hidden;
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  font-size: 0.9375rem;
  line-height: 1.5;
  white-space: pre-line;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 8;
  line-clamp: 8;
}

.desk-sticky__open {
  align-self: flex-start;
}

/* Slides down a little as it is stuck on; no motion for reduced motion. */
.desk-sticky-enter-active {
  transition:
    opacity 200ms ease-out,
    transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
}

.desk-sticky-leave-active {
  transition: opacity 120ms ease-in;
}

.desk-sticky-enter-from {
  opacity: 0;
  transform: translateY(-0.75rem) rotate(-1.5deg);
}

.desk-sticky-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .desk-sticky-enter-active,
  .desk-sticky-leave-active {
    transition: opacity 120ms linear;
  }

  .desk-sticky-enter-from {
    transform: rotate(-1.5deg);
  }
}

@media (max-width: 639px) {
  .desk-sticky {
    top: 0.75rem;
    right: 1rem;
  }
}
</style>
