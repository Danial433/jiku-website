<template>
  <!--
    One Desk Note as a white inset page. Used by the reader's Latest and Past
    tabs (and later by the editor's preview), so all three look the same.
    The body is plain text: Vue escapes it, so a note can never inject HTML.
  -->
  <article class="note-page" :aria-labelledby="headingId">
    <header class="note-page__head">
      <h2 :id="headingId" ref="headingRef" tabindex="-1" class="note-page__from">
        {{ note.title || ui.from }}
      </h2>
      <p v-if="note.title" class="note-page__from note-page__from--sub">{{ ui.from }}</p>
      <time class="note-page__date" :datetime="note.publishedAt.toISOString()">{{ date }}</time>
    </header>

    <div class="note-page__body" :lang="note.lang">
      <p v-for="(paragraph, i) in paragraphs" :key="i">{{ paragraph }}</p>
    </div>

    <p v-if="note.link" class="note-page__link">
      <a v-if="note.link.href" :href="note.link.href" target="_blank" rel="noopener noreferrer">
        {{ note.link.label || note.link.href }}
      </a>
      <button v-else type="button" class="win-btn" @click="openApp">
        {{ note.link.label || ui.openApp.replace("{app}", appTitle) }}
      </button>
    </p>
  </article>
</template>

<script setup>
import { computed, ref } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import { useWindowManager } from "@/composables/useWindowManager";
import { useCompanions } from "@/composables/useCompanions";

const props = defineProps({
  note: { type: Object, required: true }
});

const { currentLanguage } = useLanguage();
const t = computed(() => text[currentLanguage.value]);
const ui = computed(() => t.value.deskNotes);

const headingRef = ref(null);
const headingId = computed(() => `desk-note-${props.note.id}`);

const date = computed(() =>
  new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long" }).format(
    props.note.publishedAt
  )
);

// A blank line starts a new paragraph; single line breaks stay (white-space: pre-line).
const paragraphs = computed(() => props.note.body.split(/\n\s*\n/).filter((p) => p.trim()));

const appTitle = computed(() => {
  const app = props.note.link?.app;
  return {
    home: t.value.desktop.home,
    projects: t.value.home.projectsTitle,
    hobbies: t.value.desktop.hobbies,
    chatroom: t.value.desktop.chatroom,
    computer: t.value.computer.title
  }[app];
});

const { open } = useWindowManager();
const { viewport } = useCompanions();

function openApp() {
  open(props.note.link.app, viewport);
}

defineExpose({ focus: () => headingRef.value?.focus() });
</script>

<style scoped>
.note-page {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  padding: 1rem 1.125rem;
  background-color: var(--win-field);
  color: var(--win-ink);
  box-shadow:
    inset 1px 1px 0 var(--win-shadow),
    inset -1px -1px 0 var(--win-light),
    inset 2px 2px 0 var(--win-dark),
    inset -2px -2px 0 var(--win-light-2);
}

.note-page__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
}

.note-page__from {
  font-family: var(--win-font-pixel);
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.2;
}

.note-page__from:focus {
  outline: none;
}

.note-page__from--sub {
  font-weight: 500;
  color: var(--win-muted);
}

.note-page__date {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
  color: var(--win-muted);
}

/* Prose in the readable body font, not pixel lettering. */
.note-page__body {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 62ch;
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.note-page__link {
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  overflow-wrap: anywhere;
}

.note-page__link a {
  color: var(--win-link);
  text-decoration: underline;
}

.note-page__link a:focus-visible {
  outline: 1px dotted var(--win-ink);
  outline-offset: 2px;
}
</style>
