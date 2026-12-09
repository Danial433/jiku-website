import { ref } from "vue";
import { DESK_API } from "@/composables/useDeskNotes";

/*
|--------------------------------------------------------------------------
| Fun Fact of the Day: today's owner-published fact
|--------------------------------------------------------------------------
|
| "Today" is the visitor's own local date (YYYY-MM-DD), the same day the
| startup popup uses to remember that it showed today's fact. Shared state,
| so the Fun Fact window and the startup popup use one fetch per day.
|
*/

// The visitor's local calendar date, e.g. "2026-12-09".
export function localDate(now = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const fact = ref(null);
const date = ref(null);
const loading = ref(false);
const failed = ref(false);
let pending = null;

async function run(day) {
  loading.value = true;
  failed.value = false;
  try {
    const response = await fetch(`${DESK_API}/facts?date=${day}`, {
      cache: "no-store",
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error(`Fact request failed with status ${response.status}`);
    const data = await response.json();
    const raw = data?.fact;
    fact.value =
      raw && typeof raw.id === "string" && typeof raw.text === "string" && raw.text.trim()
        ? { id: raw.id, text: raw.text.trim(), date: day }
        : null;
    date.value = day;
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}

// Load today's fact unless it is already loaded (or loading) for today.
export function loadFact({ force = false } = {}) {
  const day = localDate();
  if (!force && (date.value === day || loading.value) && pending) return pending;
  pending = run(day);
  return pending;
}

export function useFunFact() {
  loadFact();
  return { fact, loading, failed, retry: () => loadFact({ force: true }) };
}
