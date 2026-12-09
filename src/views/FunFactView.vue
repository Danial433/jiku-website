<template>
  <!--
    Fun Fact of the Day: a small accessory, separate from Desk Notes. Shows
    the one fact Danial published for today (the visitor's local date), with
    its own "show when I visit" choice and a Close button.
  -->
  <div class="fact">
    <article class="fact__card" :aria-label="ui.title" aria-live="polite">
      <time class="fact__date" :datetime="today">{{ todayLabel }}</time>

      <p v-if="loading && !fact" class="fact__status">{{ ui.loading }}</p>
      <div v-else-if="failed && !fact" class="fact__status" role="alert">
        <p>{{ ui.failed }}</p>
        <button type="button" class="win-btn" @click="retry">{{ ui.retry }}</button>
      </div>
      <p v-else-if="!fact" class="fact__status">{{ ui.empty }}</p>
      <p v-else class="fact__text">{{ fact.text }}</p>
    </article>

    <div class="fact__footer">
      <label class="fact__check">
        <input type="checkbox" :checked="factPopup" @change="setFactPopup($event.target.checked)" />
        <span>{{ ui.autoShow }}</span>
      </label>
      <button type="button" class="win-btn" @click="closeFact">{{ ui.close }}</button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, watch } from "vue";
import { localDate, useFunFact } from "@/composables/useFunFact";
import { markFactShown, usePopupPreferences } from "@/composables/useStartupPopups";
import { useWindowManager } from "@/composables/useWindowManager";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const { currentLanguage } = useLanguage();
const ui = computed(() => text[currentLanguage.value].funFact);

const { fact, loading, failed, retry } = useFunFact();
const { factPopup, setFactPopup } = usePopupPreferences();
const manager = useWindowManager();

const today = localDate();
const todayLabel = computed(() => {
  const [y, m, d] = today.split("-").map(Number);
  return new Intl.DateTimeFormat(currentLanguage.value === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(y, m - 1, d));
});

// Seen from Start counts too: don't pop the same fact up again today.
watch(
  fact,
  (value) => {
    if (value) markFactShown(value.date);
  },
  { immediate: true }
);

// Same focus rule as the title bar's close button (AppWindow.vue).
function closeFact() {
  manager.close("fact");
  nextTick(() => {
    const next = manager.activeId.value;
    const target = next
      ? document.querySelector(`[data-app-window="${next}"]`)
      : document.getElementById("jiku-launcher-button");
    target?.focus({ preventScroll: true });
  });
}
</script>

<style scoped>
.fact {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem;
  color: var(--win-ink);
}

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

.fact__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
}

.fact__check input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--win-select);
}

.fact__check {
  display: inline-flex;
  min-height: 2rem;
  align-items: center;
  gap: 0.375rem;
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}
</style>
