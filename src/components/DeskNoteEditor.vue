<template>
  <!--
    Desk Editor, Notes tab: the owner's notes (drafts and published) beside a
    form. Preview shows the note in the reader's own page (DeskNotePage). Text
    being written is backed up in localStorage until the server confirms a
    save, so a failed save or an expired sign-in never loses it.
    Layout classes (ed-*) live in DeskEditorView.vue.
  -->
  <div class="ed-split">
    <section class="ed-list" :aria-label="ui.listNotes">
      <button type="button" class="win-btn" @click="startNew">
        <Icon icon="pixelarticons:plus" class="h-4 w-4 shrink-0" aria-hidden="true" />
        {{ ui.newNote }}
      </button>
      <p v-if="loading" class="ed-hint" role="status">{{ ui.loading }}</p>
      <p v-else-if="loadFailed" class="ed-hint" role="alert">
        {{ ui.loadFailed }}
        <button type="button" class="win-btn" @click="load">{{ ui.retry }}</button>
      </p>
      <p v-else-if="!notes.length" class="ed-hint">{{ ui.emptyNotes }}</p>
      <ul v-else class="ed-items">
        <li v-for="note in notes" :key="note.id">
          <button
            type="button"
            class="ed-item"
            :class="{ 'is-selected': note.id === selectedId }"
            :aria-current="note.id === selectedId ? 'true' : undefined"
            @click="select(note)"
          >
            <span class="ed-item__label">{{ note.title || note.body.split("\n")[0] }}</span>
            <span class="ed-badge" :class="{ 'is-live': note.status === 'published' }">
              {{ note.status === "published" ? ui.published : ui.draft }}
            </span>
          </button>
        </li>
      </ul>
    </section>

    <section class="ed-form" :aria-label="selected ? selected.title || ui.fieldBody : ui.newNote">
      <p v-if="message" class="ed-message" :class="`is-${message.kind}`" :role="message.kind === 'error' ? 'alert' : 'status'">
        {{ message.text }}
      </p>

      <template v-if="!previewing">
        <label class="ed-field">
          <span>{{ ui.fieldTitle }}</span>
          <input v-model="form.title" type="text" maxlength="200" class="win-field" />
        </label>

        <label class="ed-field">
          <span>{{ ui.fieldBody }}</span>
          <textarea ref="bodyRef" v-model="form.body" rows="8" maxlength="20000" class="win-field ed-textarea" :lang="form.lang"></textarea>
        </label>

        <label class="ed-field ed-field--inline">
          <span>{{ ui.fieldLang }}</span>
          <select v-model="form.lang" class="win-field">
            <option value="en">{{ ui.langEn }}</option>
            <option value="fr">{{ ui.langFr }}</option>
          </select>
        </label>

        <fieldset class="ed-fieldset">
          <legend>{{ ui.fieldLink }}</legend>
          <select v-model="form.linkType" class="win-field" :aria-label="ui.fieldLink">
            <option value="none">{{ ui.linkNone }}</option>
            <option value="web">{{ ui.linkWeb }}</option>
            <option value="app">{{ ui.linkApp }}</option>
          </select>
          <label v-if="form.linkType === 'web'" class="ed-field">
            <span>{{ ui.fieldHref }}</span>
            <input v-model="form.href" type="url" inputmode="url" maxlength="2000" class="win-field" placeholder="https://" />
          </label>
          <label v-if="form.linkType === 'app'" class="ed-field">
            <span>{{ ui.fieldApp }}</span>
            <select v-model="form.app" class="win-field">
              <option v-for="app in apps" :key="app.id" :value="app.id">{{ app.title }}</option>
            </select>
          </label>
          <label v-if="form.linkType !== 'none'" class="ed-field">
            <span>{{ ui.fieldLinkLabel }}</span>
            <input v-model="form.linkLabel" type="text" maxlength="120" class="win-field" />
          </label>
        </fieldset>
      </template>

      <DeskNotePage v-else :note="previewNote" />

      <div class="ed-actions">
        <button type="button" class="win-btn" :aria-pressed="previewing" @click="previewing = !previewing">
          {{ previewing ? ui.edit : ui.preview }}
        </button>
        <span class="ed-actions__spacer"></span>
        <template v-if="isLive">
          <button type="button" class="win-btn" :disabled="busy" @click="unpublish">{{ ui.unpublish }}</button>
          <button type="button" class="win-btn ed-primary" :disabled="busy" @click="save('published')">
            {{ busy ? ui.saving : ui.update }}
          </button>
        </template>
        <template v-else>
          <button type="button" class="win-btn" :disabled="busy" @click="save('draft')">{{ ui.saveDraft }}</button>
          <button type="button" class="win-btn ed-primary" :disabled="busy" @click="save('published')">
            {{ busy ? ui.saving : ui.publish }}
          </button>
        </template>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import DeskNotePage from "@/components/DeskNotePage.vue";
import { useDeskAdmin } from "@/composables/useDeskAdmin";
import { LINKABLE_APPS, safeLink, useDeskNotes } from "@/composables/useDeskNotes";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const BACKUP_KEY = "jiku-desk-editor-note";

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const ui = computed(() => t.value.deskEditor);

const apps = computed(() =>
  LINKABLE_APPS.map((id) => ({
    id,
    title: { home: t.value.desktop.home, projects: t.value.home.projectsTitle, hobbies: t.value.desktop.hobbies, computer: t.value.computer.title }[id]
  }))
);

const { listNotes, saveNote } = useDeskAdmin();
const { retry: refreshReader } = useDeskNotes();

const notes = ref([]);
const loading = ref(false);
const loadFailed = ref(false);

const selectedId = ref(null); // null: a new, unsaved note
const selected = computed(() => notes.value.find((n) => n.id === selectedId.value) || null);
const isLive = computed(() => selected.value?.status === "published");

const blank = () => ({ title: "", body: "", lang: "en", linkType: "none", href: "", app: LINKABLE_APPS[0], linkLabel: "" });
const form = reactive(blank());
let snapshot = JSON.stringify(blank());
const dirty = () => JSON.stringify(form) !== snapshot;

const previewing = ref(false);
const busy = ref(false);
const message = ref(null);
const bodyRef = ref(null);

function fromNote(note) {
  const link = note.link || {};
  return {
    title: note.title || "",
    body: note.body,
    lang: note.lang,
    linkType: link.href ? "web" : link.app ? "app" : "none",
    href: link.href || "",
    app: link.app || LINKABLE_APPS[0],
    linkLabel: link.label || ""
  };
}

function setForm(values) {
  Object.assign(form, values);
  snapshot = JSON.stringify(form);
}

function payload(status) {
  const link =
    form.linkType === "web"
      ? { href: form.href.trim(), label: form.linkLabel }
      : form.linkType === "app"
        ? { app: form.app, label: form.linkLabel }
        : null;
  return { title: form.title, body: form.body, lang: form.lang, link, status };
}

// The note as the reader will show it.
const previewNote = computed(() => ({
  id: selectedId.value || "preview",
  title: form.title.trim(),
  body: form.body.trim() || "…",
  lang: form.lang,
  link: safeLink(payload("draft").link),
  publishedAt: selected.value?.publishedAt ? new Date(selected.value.publishedAt) : new Date()
}));

// ---------- Unsaved-text backup ----------

watch(
  form,
  () => {
    try {
      if (dirty()) localStorage.setItem(BACKUP_KEY, JSON.stringify({ id: selectedId.value, form }));
      else localStorage.removeItem(BACKUP_KEY);
    } catch {
      // Storage blocked: the text still lives in this window.
    }
  },
  { deep: true }
);

function restoreBackup() {
  try {
    const backup = JSON.parse(localStorage.getItem(BACKUP_KEY) || "null");
    if (!backup?.form || typeof backup.form.body !== "string") return;
    const base = backup.id ? notes.value.find((n) => n.id === backup.id) : null;
    // Keep the id even if the list failed to load, so saving updates that note.
    selectedId.value = backup.id || null;
    setForm(base ? fromNote(base) : blank());
    Object.assign(form, { ...blank(), ...backup.form });
    message.value = { kind: "ok", text: ui.value.restored };
  } catch {
    // A broken backup is ignored.
  }
}

// ---------- List ----------

async function load() {
  loading.value = true;
  loadFailed.value = false;
  try {
    notes.value = await listNotes();
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}

function confirmLeave() {
  return !dirty() || window.confirm(ui.value.confirmDiscard);
}

function select(note) {
  if (note.id === selectedId.value || !confirmLeave()) return;
  selectedId.value = note.id;
  setForm(fromNote(note));
  previewing.value = false;
  message.value = null;
}

function startNew() {
  if (!confirmLeave()) return;
  selectedId.value = null;
  setForm(blank());
  previewing.value = false;
  message.value = null;
  bodyRef.value?.focus();
}

// ---------- Save ----------

async function save(status) {
  if (busy.value) return;
  if (!form.body.trim()) {
    previewing.value = false;
    message.value = { kind: "error", text: ui.value.invalid.replace("{field}", ui.value.fieldBody) };
    return;
  }

  const wasLive = isLive.value;
  busy.value = true;
  message.value = { kind: "ok", text: ui.value.saving };
  try {
    const note = await saveNote(selectedId.value, payload(status));
    const index = notes.value.findIndex((n) => n.id === note.id);
    if (index === -1) notes.value.unshift(note);
    else notes.value.splice(index, 1, note);
    selectedId.value = note.id;
    setForm(fromNote(note));
    localStorage.removeItem(BACKUP_KEY);

    const key = status === "draft" ? (wasLive ? "savedUnpublished" : "savedDraft") : wasLive ? "savedUpdated" : "savedPublished";
    message.value = { kind: "ok", text: ui.value[key] };
    refreshReader();
  } catch (error) {
    // The server names the field ("link.href"); show the form's own label.
    const labels = { title: "fieldTitle", body: "fieldBody", lang: "fieldLang", "link.href": "fieldHref", "link.app": "fieldApp", "link.label": "fieldLinkLabel" };
    const field = error.code === "invalid" ? ui.value[labels[error.extra?.field]] || error.extra?.field : null;
    message.value = {
      kind: "error",
      text: field ? ui.value.invalid.replace("{field}", field) : error.status === 401 ? ui.value.expired : ui.value.saveFailed
    };
  } finally {
    busy.value = false;
  }
}

function unpublish() {
  if (window.confirm(ui.value.confirmUnpublishNote)) save("draft");
}

onMounted(async () => {
  await load();
  restoreBackup();
});
</script>
