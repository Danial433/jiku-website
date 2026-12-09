import { ref } from "vue";
import { notesLoaded, useDeskNotes } from "@/composables/useDeskNotes";
import { loadFact, localDate, useFunFact } from "@/composables/useFunFact";

/*
|--------------------------------------------------------------------------
| Startup popups: the latest unseen note, or today's fun fact
|--------------------------------------------------------------------------
|
| After the entrance closes, show at most ONE sticky note per visit
| (DeskStickyNote.vue, a mini version; the full apps stay in Start):
|   1. the latest note, if it hasn't been shown in this
|      browser yet (its stable ID is remembered as soon as it is shown, so
|      a refresh or a later typo fix doesn't announce it again);
|   2. otherwise today's fun fact, if there is a fact for the visitor's
|      local date that hasn't been shown today.
| Each has its own opt-out. Everything lives in this browser's localStorage
| (no read receipts anywhere else). Network errors are ignored: the desktop
| simply opens without a popup, and Start still opens both apps.
|
*/

const KEYS = {
  noteSeen: "jiku-desk-note-seen",
  notePopup: "jiku-desk-note-popup",
  factShown: "jiku-fun-fact-shown",
  factPopup: "jiku-fun-fact-popup"
};

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
}

// Opt-outs: on unless the visitor turned them off.
const notePopup = ref(read(KEYS.notePopup) !== "off");
const factPopup = ref(read(KEYS.factPopup) !== "off");

function setNotePopup(on) {
  notePopup.value = on;
  write(KEYS.notePopup, on ? "on" : "off");
}

function setFactPopup(on) {
  factPopup.value = on;
  write(KEYS.factPopup, on ? "on" : "off");
}

// Called whenever the visitor actually sees the latest note or today's fact,
// popup or not, so a note read from Start doesn't pop up again later.
export function markNoteSeen(id) {
  if (id) write(KEYS.noteSeen, id);
}

export function markFactShown(day = localDate()) {
  write(KEYS.factShown, day);
}

// The sticky note on screen: { kind: "note", note } or { kind: "fact", fact }.
const sticky = ref(null);

function dismissSticky() {
  sticky.value = null;
}

let ran = false;

// busy() is true while the visitor is signing in or writing (the Desk
// Editor), which a popup must never interrupt.
export async function runStartupPopups({ busy }) {
  if (ran) return;
  ran = true;

  try {
    if (notePopup.value) {
      await notesLoaded();
      const { latest } = useDeskNotes();
      const note = latest.value;
      if (note && read(KEYS.noteSeen) !== note.id) {
        if (busy()) return;
        markNoteSeen(note.id);
        sticky.value = { kind: "note", note };
        return;
      }
    }

    if (factPopup.value) {
      const today = localDate();
      if (read(KEYS.factShown) === today) return;
      await loadFact();
      const { fact } = useFunFact();
      if (fact.value && fact.value.date === today && !busy()) {
        markFactShown(today);
        sticky.value = { kind: "fact", fact: fact.value };
      }
    }
  } catch {
    // Never block the desktop over a popup.
  }
}

export function useStickyNote() {
  return { sticky, dismissSticky };
}

export function usePopupPreferences() {
  return { notePopup, factPopup, setNotePopup, setFactPopup };
}
