<template>
  <!--
    Desk Editor, Daily facts tab: one short fact per date. Publishing a date
    that already has a published fact is refused by the server (409) and
    flagged here, never silently replaced. Unsaved text is backed up like
    notes. Layout classes (ed-*) live in DeskEditorView.vue.
  -->
  <div class="ed-split">
    <section class="ed-list" :aria-label="ui.listFacts">
      <button type="button" class="win-btn" @click="startNew">
        <Icon icon="pixelarticons:plus" class="h-4 w-4 shrink-0" aria-hidden="true" />
        {{ ui.newFact }}
      </button>
      <p v-if="loading" class="ed-hint" role="status">{{ ui.loading }}</p>
      <p v-else-if="loadFailed" class="ed-hint" role="alert">
        {{ ui.loadFailed }}
        <button type="button" class="win-btn" @click="load">{{ ui.retry }}</button>
      </p>
      <p v-else-if="!facts.length" class="ed-hint">{{ ui.emptyFacts }}</p>
      <ul v-else class="ed-items">
        <li v-for="fact in facts" :key="fact.id">
          <button
            type="button"
            class="ed-item"
            :class="{ 'is-selected': fact.id === selectedId }"
            :aria-current="fact.id === selectedId ? 'true' : undefined"
            @click="select(fact)"
          >
            <span class="ed-item__label"><time :datetime="fact.date">{{ formatDate(fact.date) }}</time> · {{ fact.text }}</span>
            <span class="ed-badge" :class="{ 'is-live': fact.status === 'published' }">
              {{ fact.status === "published" ? ui.published : ui.draft }}
            </span>
          </button>
        </li>
      </ul>
    </section>

    <section class="ed-form" :aria-label="ui.newFact">
      <p v-if="message" class="ed-message" :class="`is-${message.kind}`" :role="message.kind === 'error' ? 'alert' : 'status'">
        {{ message.text }}
      </p>

      <template v-if="!previewing">
        <label class="ed-field">
          <span>{{ ui.fieldFactText }}</span>
          <textarea ref="textRef" v-model="form.text" rows="3" maxlength="500" class="win-field ed-textarea"></textarea>
        </label>
        <label class="ed-field ed-field--inline">
          <span>{{ ui.fieldDate }}</span>
          <input v-model="form.date" type="date" required class="win-field" />
        </label>
      </template>

      <!-- Preview: the small card the Fun Fact accessory will show. -->
      <article v-else class="ed-fact-card">
        <h3>{{ ui.factCardTitle }}</h3>
        <time :datetime="form.date">{{ formatDate(form.date) }}</time>
        <p>{{ form.text.trim() || "…" }}</p>
      </article>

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
import { useDeskAdmin } from "@/composables/useDeskAdmin";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const BACKUP_KEY = "jiku-desk-editor-fact";

const { currentLanguage } = useLanguage();
const ui = computed(() => text[currentLanguage.value].deskEditor);

const { listFacts, saveFact } = useDeskAdmin();

const facts = ref([]);
const loading = ref(false);
const loadFailed = ref(false);

const selectedId = ref(null);
const selected = computed(() => facts.value.find((f) => f.id === selectedId.value) || null);
const isLive = computed(() => selected.value?.status === "published");

// Today in the browser's own calendar (facts follow the visitor's local date).
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const blank = () => ({ text: "", date: today() });
const form = reactive(blank());
let snapshot = JSON.stringify(form);
const dirty = () => JSON.stringify(form) !== snapshot;

const previewing = ref(false);
const busy = ref(false);
const message = ref(null);
const textRef = ref(null);

function setForm(values) {
  Object.assign(form, values);
  snapshot = JSON.stringify(form);
}

function formatDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return date || "";
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long" }).format(new Date(y, m - 1, d));
}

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
    if (!backup?.form || typeof backup.form.text !== "string") return;
    const base = backup.id ? facts.value.find((f) => f.id === backup.id) : null;
    selectedId.value = backup.id || null;
    setForm(base ? { text: base.text, date: base.date } : blank());
    Object.assign(form, { text: backup.form.text, date: backup.form.date || today() });
    message.value = { kind: "ok", text: ui.value.restored };
  } catch {
    // A broken backup is ignored.
  }
}

async function load() {
  loading.value = true;
  loadFailed.value = false;
  try {
    facts.value = await listFacts();
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}

function confirmLeave() {
  return !dirty() || window.confirm(ui.value.confirmDiscard);
}

function select(fact) {
  if (fact.id === selectedId.value || !confirmLeave()) return;
  selectedId.value = fact.id;
  setForm({ text: fact.text, date: fact.date });
  previewing.value = false;
  message.value = null;
}

function startNew() {
  if (!confirmLeave()) return;
  selectedId.value = null;
  setForm(blank());
  previewing.value = false;
  message.value = null;
  textRef.value?.focus();
}

async function save(status) {
  if (busy.value) return;
  if (!form.text.trim() || !form.date) {
    previewing.value = false;
    const field = !form.text.trim() ? ui.value.fieldFactText : ui.value.fieldDate;
    message.value = { kind: "error", text: ui.value.invalid.replace("{field}", field) };
    return;
  }

  const wasLive = isLive.value;
  busy.value = true;
  message.value = { kind: "ok", text: ui.value.saving };
  try {
    const fact = await saveFact(selectedId.value, { text: form.text, date: form.date, status });
    const index = facts.value.findIndex((f) => f.id === fact.id);
    if (index === -1) facts.value.unshift(fact);
    else facts.value.splice(index, 1, fact);
    facts.value.sort((a, b) => b.date.localeCompare(a.date));
    selectedId.value = fact.id;
    setForm({ text: fact.text, date: fact.date });
    localStorage.removeItem(BACKUP_KEY);

    const key = status === "draft" ? (wasLive ? "savedUnpublished" : "savedDraft") : wasLive ? "savedUpdated" : "savedPublished";
    message.value = { kind: "ok", text: ui.value[key] };
  } catch (error) {
    let textOut = error.status === 401 ? ui.value.expired : ui.value.saveFailed;
    if (error.code === "date_taken") {
      textOut = ui.value.dateTaken.replace("{date}", formatDate(form.date)).replace("{text}", error.extra?.existing?.text || "…");
    } else if (error.code === "invalid" && error.extra?.field) {
      const label = { text: ui.value.fieldFactText, date: ui.value.fieldDate }[error.extra.field] || error.extra.field;
      textOut = ui.value.invalid.replace("{field}", label);
    }
    message.value = { kind: "error", text: textOut };
  } finally {
    busy.value = false;
  }
}

function unpublish() {
  if (window.confirm(ui.value.confirmUnpublishFact)) save("draft");
}

onMounted(async () => {
  await load();
  restoreBackup();
});
</script>
