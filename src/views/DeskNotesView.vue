<template>
  <!--
    Desk Journal window content: the one reader for what Danial publishes, a
    property sheet with two tabs (same pattern as the Desk Editor). Notes
    lists every note by month beside the selected one, the newest first;
    Today's fact is the fact for the visitor's local date. It opens only from
    Start or a link, never by itself. In a narrow window the list and the
    note take turns, with Back to list.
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
      <!-- ===== Notes ===== -->
      <section
        v-show="activeTab === 'notes'"
        id="desk-panel-notes"
        role="tabpanel"
        aria-labelledby="desk-tab-notes"
        class="desk__panel"
      >
        <p v-if="loading && !notes.length" class="desk__status" role="status">{{ ui.loading }}</p>
        <div v-else-if="failed && !notes.length" class="desk__status" role="alert">
          <p>{{ ui.failed }}</p>
          <button type="button" class="win-btn" @click="retry">{{ ui.retry }}</button>
        </div>
        <p v-else-if="!notes.length" class="desk__status">{{ ui.empty }}</p>

        <div v-else class="desk__past" :class="{ 'is-reading': reading }">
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
        </div>
      </section>

      <!-- ===== Today's fact (a date with no fact is not an error) ===== -->
      <section
        v-show="activeTab === 'fact'"
        id="desk-panel-fact"
        role="tabpanel"
        aria-labelledby="desk-tab-fact"
        class="desk__panel"
      >
        <article class="fact__card">
          <time class="fact__date" :datetime="today">{{ todayLabel }}</time>
          <p v-if="factLoading && !fact" class="fact__status" role="status">{{ factUi.loading }}</p>
          <div v-else-if="factFailed && !fact" class="fact__status" role="alert">
            <p>{{ factUi.failed }}</p>
            <button type="button" class="win-btn" @click="retryFact">{{ factUi.retry }}</button>
          </div>
          <p v-else-if="!fact" class="fact__status">{{ factUi.empty }}</p>
          <p v-else class="fact__text">{{ fact.text }}</p>
        </article>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref } from "vue";
import DeskNotePage from "@/components/DeskNotePage.vue";
import { useDeskNotes } from "@/composables/useDeskNotes";
import { localDate, useFunFact } from "@/composables/useFunFact";
import { journalTab } from "@/composables/useWindowManager";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();
const ui = computed(() => text[currentLanguage.value].deskNotes);
const factUi = computed(() => text[currentLanguage.value].funFact);

const { notes, loading, failed, retry } = useDeskNotes();
const { fact, loading: factLoading, failed: factFailed, retry: retryFact } = useFunFact();

// ---------- Tabs (WAI-ARIA tabs: automatic activation, roving tabindex) ----------

const tabs = computed(() => [
  { key: "notes", label: ui.value.tabNotes },
  { key: "fact", label: ui.value.tabFact }
]);
// Shared with the window manager: opening "fact" (old links) picks the fact tab.
const activeTab = journalTab;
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

// ---------- Today's fact ----------

const today = localDate();
const todayLabel = computed(() => {
  const [y, m, d] = today.split("-").map(Number);
  return new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(y, m - 1, d));
});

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
// Starts on the newest note, so a narrow window opens on it, not the list.
const reading = ref(true);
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

/* ---------- Today's fact ---------- */

.fact__card {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.875rem 1rem;
  background-color: var(--win-field);
  box-shadow:
    inset 1px 1px 0 var(--win-shadow),
    inset -1px -1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-dark),
    inset -2px -2px 0 var(--win-light-2);
}

.fact__date {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  color: var(--win-muted);
}

.fact__text {
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.fact__status {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.625rem;
  font-family: var(--win-font-pixel);
}

.fact__status {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.625rem;
  font-family: var(--win-font-pixel);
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
