<template>
  <!--
    Desk Editor (owner bookmark ?desk-editor=1): the owner writes Desk Notes and daily
    facts here. Opens on the sign-in state; only after the Worker confirms the
    Cloudflare Access session (GET /admin/me) do the editors appear. If the
    session expires mid-edit the editors stay mounted (text kept) and a banner
    offers to sign in again.
  -->
  <div class="ed">
    <!-- Before the first confirmed sign-in -->
    <div v-if="!everSignedIn" class="ed-gate" :role="session === 'checking' ? 'status' : undefined">
      <template v-if="session === 'checking' || session === 'unknown'">
        <p>{{ ui.checking }}</p>
      </template>
      <template v-else-if="session === 'not-owner'">
        <p role="alert">{{ ui.notOwner }}</p>
        <button type="button" class="win-btn" @click="signOut">{{ ui.signOut }}</button>
      </template>
      <template v-else-if="session === 'offline'">
        <p role="alert">{{ ui.offline }}</p>
        <button type="button" class="win-btn" @click="checkSession">{{ ui.retry }}</button>
      </template>
      <template v-else>
        <p>{{ ui.signedOut }}</p>
        <button type="button" class="win-btn ed-primary" @click="signIn">{{ ui.signIn }}</button>
      </template>
    </div>

    <template v-else>
      <div class="ed-bar">
        <span class="ed-bar__who">{{ ui.signedInAs.replace("{email}", email) }}</span>
        <button type="button" class="win-btn" @click="signOut">{{ ui.signOut }}</button>
      </div>

      <div v-if="session !== 'signed-in'" class="ed-message is-error ed-expired" role="alert">
        <span>{{ ui.expired }}</span>
        <button type="button" class="win-btn" @click="signIn">{{ ui.signIn }}</button>
      </div>

      <div role="tablist" :aria-label="ui.title" class="ed-tabs" @keydown="onTabKeydown">
        <button
          v-for="tab in tabs"
          :id="`ed-tab-${tab.key}`"
          :key="tab.key"
          :ref="(el) => (tabRefs[tab.key] = el)"
          type="button"
          role="tab"
          class="ed-tab"
          :class="{ 'is-selected': activeTab === tab.key }"
          :aria-selected="activeTab === tab.key ? 'true' : 'false'"
          :aria-controls="`ed-panel-${tab.key}`"
          :tabindex="activeTab === tab.key ? 0 : -1"
          @click="activeTab = tab.key"
        >
          <span class="ed-tab__label">{{ tab.label }}</span>
        </button>
      </div>

      <div class="ed-sheet">
        <!-- v-show: both stay mounted, so switching tabs keeps unsaved text. -->
        <section v-show="activeTab === 'notes'" id="ed-panel-notes" role="tabpanel" aria-labelledby="ed-tab-notes">
          <DeskNoteEditor />
        </section>
        <section v-show="activeTab === 'facts'" id="ed-panel-facts" role="tabpanel" aria-labelledby="ed-tab-facts">
          <DeskFactEditor />
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import DeskNoteEditor from "@/components/DeskNoteEditor.vue";
import DeskFactEditor from "@/components/DeskFactEditor.vue";
import { useDeskAdmin } from "@/composables/useDeskAdmin";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();
const ui = computed(() => text[currentLanguage.value].deskEditor);

const { session, email, checkSession, signIn, signOut } = useDeskAdmin();

const everSignedIn = ref(session.value === "signed-in");
watch(session, (value) => {
  if (value === "signed-in") everSignedIn.value = true;
});

const tabs = computed(() => [
  { key: "notes", label: ui.value.tabNotes },
  { key: "facts", label: ui.value.tabFacts }
]);
const activeTab = ref("notes");
const tabRefs = reactive({});

async function onTabKeydown(event) {
  const keys = tabs.value.map((tab) => tab.key);
  const index = keys.indexOf(activeTab.value);
  const next = { ArrowRight: (index + 1) % keys.length, ArrowLeft: (index - 1 + keys.length) % keys.length, Home: 0, End: keys.length - 1 }[
    event.key
  ];
  if (next === undefined) return;
  event.preventDefault();
  activeTab.value = keys[next];
  await nextTick();
  tabRefs[keys[next]]?.focus();
}

onMounted(() => {
  if (session.value !== "signed-in") checkSession();
});
</script>

<style>
/* Shared by DeskEditorView, DeskNoteEditor and DeskFactEditor (ed-* prefix). */
.ed {
  container-type: inline-size;
  padding: 0.75rem;
  color: var(--win-ink);
}

.ed-gate {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem 0.25rem;
  font-family: var(--win-font-pixel);
}

.ed-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.625rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  color: var(--win-muted);
}

.ed-bar__who {
  overflow-wrap: anywhere;
}

/* ---------- Tabs (same property-sheet pattern as Hobbies.exe) ---------- */

.ed-tabs {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  padding-left: 2px;
}

.ed-tab {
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
  box-shadow:
    inset 1px 1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-light-2),
    inset -1px 0 0 var(--win-dark),
    inset -2px 0 0 var(--win-shadow);
}

.ed-tab.is-selected {
  z-index: 2;
  margin-top: 0;
  margin-bottom: -2px;
  padding-bottom: calc(0.3125rem + 4px);
  font-weight: 700;
}

.ed-tab:not(.is-selected) + .ed-tab:not(.is-selected) {
  margin-left: -1px;
}

.ed-tab:focus-visible {
  outline: none;
}

.ed-tab:focus-visible .ed-tab__label {
  outline: 1px dotted var(--win-ink);
  outline-offset: 2px;
}

.ed-sheet {
  padding: 0.875rem 0.75rem 0.75rem;
  background-color: var(--win-face);
  box-shadow:
    inset -1px -1px 0 var(--win-dark),
    inset 1px 1px 0 var(--win-light),
    inset -2px -2px 0 var(--win-shadow),
    inset 2px 2px 0 var(--win-light-2);
}

/* ---------- List beside form ---------- */

.ed-split {
  display: grid;
  grid-template-columns: minmax(11rem, 15rem) minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}

.ed-list,
.ed-form {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.625rem;
}

.ed-list > .win-btn {
  align-self: flex-start;
}

.ed-items {
  padding: 0.25rem;
  background-color: var(--win-field);
  box-shadow:
    inset 1px 1px 0 var(--win-shadow),
    inset -1px -1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-dark),
    inset -2px -2px 0 var(--win-light-2);
}

.ed-item {
  display: flex;
  width: 100%;
  min-height: 2rem;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem;
  text-align: left;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  color: var(--win-ink);
}

.ed-item__label {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ed-item.is-selected {
  background-color: var(--win-select);
  color: #ffffff;
}

.ed-item:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: -2px;
}

.ed-item.is-selected:focus-visible {
  outline-color: #ffffff;
}

.ed-badge {
  flex: none;
  padding: 0 0.25rem;
  font-size: 0.75rem;
  border: 1px solid currentColor;
}

.ed-badge.is-live {
  font-weight: 700;
}

.ed-hint {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  color: var(--win-muted);
}

/* ---------- Form ---------- */

.ed-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

.ed-field--inline {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.ed-fieldset {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.5rem 0.625rem 0.625rem;
  border-top: 1px solid var(--win-shadow);
  box-shadow: inset 0 1px 0 var(--win-light);
}

.ed-fieldset > .ed-field {
  align-self: stretch;
}

.ed-fieldset legend {
  padding: 0 0.25rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

/* Short controls keep their own width and the pixel lettering of the chrome. */
.ed-form select.win-field,
.ed-form input[type="date"].win-field {
  width: auto;
  min-width: 10rem;
  max-width: 100%;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

/* Prose fields in the readable body font, like the reader. */
.ed-textarea {
  min-height: 6rem;
  resize: vertical;
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}

.ed-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.ed-actions__spacer {
  flex: 1;
}

/* Default action: the extra ink outline of a classic dialog's OK button. */
.ed-primary {
  box-shadow:
    0 0 0 1px var(--win-dark),
    inset -1px -1px 0 var(--win-dark),
    inset 1px 1px 0 var(--win-light),
    inset -2px -2px 0 var(--win-shadow),
    inset 2px 2px 0 var(--win-light-2);
}

.ed-message {
  padding: 0.375rem 0.5rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  background-color: var(--win-field);
  border-left: 3px solid var(--win-select);
}

.ed-message.is-error {
  border-left-color: #a3261f;
  color: #a3261f;
}

.ed-expired {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.625rem;
}

/* Fact preview: the card the Fun Fact accessory will show. */
.ed-fact-card {
  display: flex;
  max-width: 22rem;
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

.ed-fact-card h3 {
  font-family: var(--win-font-pixel);
  font-weight: 700;
}

.ed-fact-card time {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  color: var(--win-muted);
}

.ed-fact-card p {
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

/* Narrow window: list above the form. */
@container (max-width: 34rem) {
  .ed-split {
    grid-template-columns: minmax(0, 1fr);
  }

  .ed-item {
    min-height: 2.75rem;
  }
}
</style>
