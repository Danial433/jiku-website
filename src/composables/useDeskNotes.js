import { computed, ref } from "vue";

/*
|--------------------------------------------------------------------------
| Desk Notes (Bulletin.exe): published notes, newest first
|--------------------------------------------------------------------------
|
| Shared state, so the reader window and the startup popup
| (useStartupPopups.js) use one fetch. Published notes come from the Worker (jiku-labs-api, GET /notes).
|
| Dev only: add ?desk-fixtures=sample, =empty or =fail to the address to use
| the sample notes in src/data/deskNotesFixtures.js, an empty archive, or a
| network failure instead of the live API.
|
*/

// The Worker (jiku-labs-api). VITE_DESK_API=http://localhost:8787 points dev at a local Worker.
export const DESK_API = import.meta.env.VITE_DESK_API || "https://api.jikulabs.xyz";

const notes = ref([]);
const loading = ref(false);
const failed = ref(false);
let loaded = false;
let pending = null;

async function fetchNotes() {
  const mode = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("desk-fixtures") : null;
  if (mode) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (mode === "fail") throw new Error("Sample network failure");
    if (mode === "empty") return [];
    return (await import("@/data/deskNotesFixtures")).deskNoteFixtures;
  }

  const response = await fetch(`${DESK_API}/notes`, { cache: "no-store", headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Notes request failed with status ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data?.notes)) throw new Error("Unexpected notes response");
  return data.notes;
}

// Jiku OS apps a note may open.
export const LINKABLE_APPS = ["home", "projects", "hobbies", "computer"];

// Only https/http links and the apps above are allowed; anything else is
// dropped, so a bad link can never become a script or a broken target.
export function safeLink(link) {
  if (!link) return null;
  if (link.app) return LINKABLE_APPS.includes(link.app) ? { app: link.app, label: link.label || "" } : null;
  try {
    const url = new URL(link.href);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return { href: url.href, label: link.label || "" };
  } catch {
    return null;
  }
}

function normalize(note) {
  const publishedAt = new Date(note.publishedAt);
  if (typeof note.id !== "string" || typeof note.body !== "string" || Number.isNaN(publishedAt.getTime())) {
    return null;
  }
  return {
    id: note.id,
    title: typeof note.title === "string" ? note.title.trim() : "",
    body: note.body.trim(),
    lang: note.lang === "fr" ? "fr" : "en",
    link: safeLink(note.link),
    publishedAt
  };
}

function load() {
  pending = run();
  return pending;
}

async function run() {
  loading.value = true;
  failed.value = false;
  try {
    const raw = await fetchNotes();
    notes.value = raw
      .map(normalize)
      .filter(Boolean)
      .sort((a, b) => b.publishedAt - a.publishedAt);
    loaded = true;
  } catch {
    // Keep whatever was shown before; the reader offers Retry, never a false empty desk.
    failed.value = true;
  } finally {
    loading.value = false;
  }
}

// Resolves once the first load has finished (successfully or not).
export function notesLoaded() {
  if (!loaded && !loading.value) return load();
  return pending || Promise.resolve();
}

export function useDeskNotes() {
  if (!loaded && !loading.value) load();

  return {
    notes,
    latest: computed(() => notes.value[0] || null),
    loading,
    failed,
    retry: load
  };
}
