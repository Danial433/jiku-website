<template>
  <!--
    Desk Notes (Bulletin.exe) window content: a property sheet with two tabs,
    the same tab pattern as Hobbies.exe (DiaryView.vue). Latest shows the
    newest note; Past lists every note by month beside the selected one. In a
    narrow window the list and the note take turns, with Back to list.
  -->
  <div class="desk">
    <div role="tablist" :aria-label="ui.tabsLabel" class="desk__tabs" @keydown="onTabKeydown">
      <button
        v-for="tab in tabs"
        :id="`desk-tab-${tab.key}`"
        :key="tab.key"
        :ref="(el) => (tabRefs[tab.key] = el)"
        type="button"
        role="tab"
        class="desk__tab"
        :class="{ 'is-selected': activeTab === tab.key }"
        :aria-selected="activeTab === tab.key ? 'true' : 'false'"
        :aria-controls="`desk-panel-${tab.key}`"
        :tabindex="activeTab === tab.key ? 0 : -1"
        @click="activeTab = tab.key"
      >
        <span class="desk__tab-label">{{ tab.label }}</span>
      </button>
    </div>

    <div class="desk__sheet">
      <!-- Loading, failure and empty states are shared by both tabs. -->
      <p v-if="loading && !notes.length" class="desk__status" role="status">{{ ui.loading }}</p>
      <div v-else-if="failed && !notes.length" class="desk__status" role="alert">
        <p>{{ ui.failed }}</p>
        <button type="button" class="win-btn" @click="retry">{{ ui.retry }}</button>
      </div>
      <p v-else-if="!notes.length" class="desk__status">{{ ui.empty }}</p>

      <template v-else>
        <!-- ===== Latest ===== -->
        <section
          v-show="activeTab === 'latest'"
          id="desk-panel-latest"
          role="tabpanel"
          aria-labelledby="desk-tab-latest"
          class="desk__panel"
        >
          <DeskNotePage :note="latest" />
        </section>

        <!-- ===== Past notes ===== -->
        <section
          v-show="activeTab === 'past'"
          id="desk-panel-past"
          role="tabpanel"
          aria-labelledby="desk-tab-past"
          class="desk__panel desk__past"
          :class="{ 'is-reading': reading }"
        >
          <nav class="desk__list" :aria-label="ui.listLabel">
            <div v-for="group in months" :key="group.key" class="desk__month">
              <h3 class="desk__month-label">{{ group.label }}</h3>
              <ul>
                <li v-for="note in group.notes" :key="note.id">
                  <button
                    :ref="(el) => (itemRefs[note.id] = el)"
                    type="button"
                    class="desk__item"
                    :class="{ 'is-selected': selected?.id === note.id }"
                    :aria-current="selected?.id === note.id ? 'true' : undefined"
                    @click="choose(note.id)"
                  >
                    <span class="desk__item-label" :lang="note.title ? undefined : note.lang">{{ labelOf(note) }}</span>
                  </button>
                </li>
              </ul>
            </div>
          </nav>

          <div class="desk__reader">
            <button type="button" class="win-btn desk__back" @click="backToList">
              <Icon icon="pixelarticons:arrow-left" class="h-4 w-4 shrink-0" aria-hidden="true" />
              {{ ui.back }}
            </button>
            <DeskNotePage v-if="selected" ref="pageRef" :key="selected.id" :note="selected" />
          </div>
        </section>
      </template>
    </div>

    <label class="desk__check">
      <input type="checkbox" :checked="notePopup" @change="setNotePopup($event.target.checked)" />
      <span>{{ ui.autoShow }}</span>
    </label>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from "vue";
import DeskNotePage from "@/components/DeskNotePage.vue";
import { useDeskNotes } from "@/composables/useDeskNotes";
import { markNoteSeen, usePopupPreferences } from "@/composables/useStartupPopups";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();
const ui = computed(() => text[currentLanguage.value].deskNotes);

const { notes, latest, loading, failed, retry } = useDeskNotes();
const { notePopup, setNotePopup } = usePopupPreferences();

// Reading the latest note from Start counts as seen: it won't pop up later.
watch(
  latest,
  (note) => {
    if (note) markNoteSeen(note.id);
  },
  { immediate: true }
);

// ---------- Tabs (WAI-ARIA tabs: automatic activation, roving tabindex) ----------

const tabs = computed(() => [
  { key: "latest", label: ui.value.tabLatest },
  { key: "past", label: ui.value.tabPast }
]);
const activeTab = ref("latest");
const tabRefs = reactive({});

async function onTabKeydown(event) {
  const keys = tabs.value.map((tab) => tab.key);
  const index = keys.indexOf(activeTab.value);
  const next = {
    ArrowRight: (index + 1) % keys.length,
    ArrowLeft: (index - 1 + keys.length) % keys.length,
    Home: 0,
    End: keys.length - 1
  }[event.key];
  if (next === undefined) return;

  event.preventDefault();
  activeTab.value = keys[next];
  await nextTick();
  tabRefs[keys[next]]?.focus();
}

// ---------- Past notes ----------

// Notes grouped by month, newest first (notes are already sorted).
const months = computed(() => {
  const format = new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-GB", {
    month: "long",
    year: "numeric"
  });
  const groups = [];
  for (const note of notes.value) {
    const key = `${note.publishedAt.getFullYear()}-${note.publishedAt.getMonth()}`;
    if (groups.at(-1)?.key !== key) groups.push({ key, label: format.format(note.publishedAt), notes: [] });
    groups.at(-1).notes.push(note);
  }
  return groups;
});

// Title, or the first line of the body.
const labelOf = (note) => note.title || note.body.split("\n")[0];

const selectedId = ref(null);
const selected = computed(() => notes.value.find((n) => n.id === selectedId.value) || notes.value[0] || null);

// Narrow windows: true while a note fills the panel instead of the list.
const reading = ref(false);
const pageRef = ref(null);
const itemRefs = reactive({});

async function choose(id) {
  selectedId.value = id;
  reading.value = true;
  await nextTick();
  // Only move focus when the list was replaced by the note (narrow window).
  if (itemRefs[id] && !itemRefs[id].offsetParent) pageRef.value?.focus();
}

async function backToList() {
  reading.value = false;
  await nextTick();
  itemRefs[selected.value?.id]?.focus();
}
</script>

<style scoped>
/* Layout follows the app window's width, not the browser's. */
.desk {
  container-type: inline-size;
  padding: 0.75rem;
  color: var(--win-ink);
}

/* ---------- Property-sheet tabs (same as Hobbies.exe) ---------- */

.desk__tabs {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  padding-left: 2px;
}

.desk__tab {
  position: relative;
  margin-top: 2px;
  padding: 0.375rem 0.875rem 0.3125rem;
  background-color: var(--win-face);
  color: var(--win-ink);
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  line-height: 1.1;
  white-space: nowrap;
  border-radius: 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  box-shadow:
    inset 1px 1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-light-2),
    inset -1px 0 0 var(--win-dark),
    inset -2px 0 0 var(--win-shadow);
}

.desk__tab.is-selected {
  z-index: 2;
  margin-top: 0;
  margin-bottom: -2px;
  padding-bottom: calc(0.3125rem + 4px);
  font-weight: 700;
}

.desk__tab:not(.is-selected) + .desk__tab:not(.is-selected) {
  margin-left: -1px;
}

.desk__tab:focus-visible {
  outline: none;
}

.desk__tab:focus-visible .desk__tab-label {
  outline: 1px dotted var(--win-ink);
  outline-offset: 2px;
}

.desk__sheet {
  padding: 0.875rem 0.75rem 0.75rem;
  background-color: var(--win-face);
  box-shadow:
    inset -1px -1px 0 var(--win-dark),
    inset 1px 1px 0 var(--win-light),
    inset -2px -2px 0 var(--win-shadow),
    inset 2px 2px 0 var(--win-light-2);
}

.desk__status {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem 0.25rem;
  font-family: var(--win-font-pixel);
}

/* ---------- Past notes: list beside the note ---------- */

.desk__past {
  display: grid;
  grid-template-columns: minmax(11rem, 15rem) minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}

.desk__list {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.375rem;
  background-color: var(--win-field);
  box-shadow:
    inset 1px 1px 0 var(--win-shadow),
    inset -1px -1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-dark),
    inset -2px -2px 0 var(--win-light-2);
}

.desk__month-label {
  padding: 0 0.25rem 0.125rem;
  font-family: var(--win-font-pixel);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--win-muted);
}

.desk__item {
  display: block;
  width: 100%;
  min-height: 2rem;
  padding: 0.25rem;
  text-align: left;
  font-family: var(--win-font-pixel);
  font-size: 0.9375rem;
  color: var(--win-ink);
}

.desk__item-label {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.desk__item.is-selected {
  background-color: var(--win-select);
  color: #ffffff;
}

.desk__item:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: -2px;
}

.desk__item.is-selected:focus-visible {
  outline-color: #ffffff;
}

.desk__back {
  display: none;
  align-self: flex-start;
}

.desk__reader {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.625rem;
}

.desk__check {
  display: inline-flex;
  min-height: 2rem;
  align-items: center;
  gap: 0.375rem;
  margin-top: 0.625rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

.desk__check input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--win-select);
}

/* Narrow window: the note gets the whole panel, with Back to list. */
@container (max-width: 34rem) {
  .desk__past {
    grid-template-columns: minmax(0, 1fr);
  }

  .desk__past:not(.is-reading) .desk__reader,
  .desk__past.is-reading .desk__list {
    display: none;
  }

  .desk__back {
    display: inline-flex;
  }

  .desk__item {
    min-height: 2.75rem;
  }
}
</style>
