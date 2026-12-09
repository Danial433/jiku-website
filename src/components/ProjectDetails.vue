<template>
  <!--
    A project folder's contents in My Computer (C:\My Projects\<project>):
    the project's details. Moved here from the old Projects window.
  -->
  <article
    class="explorer__details"
    v-motion
    :initial="{ opacity: 0, y: 8 }"
    :enter="{ opacity: 1, y: 0, transition: { type: 'keyframes', duration: 160, ease: 'easeOut' } }"
  >
    <header class="flex items-center gap-3">
      <span class="explorer__details-icon bevel-raised">
        <img :src="node.iconLg" width="32" height="32" alt="" aria-hidden="true" class="explorer__icon-lg" />
      </span>
      <div class="min-w-0">
        <h3 ref="detailsHeadingRef" tabindex="-1" class="explorer__details-title">
          {{ project.title }}
        </h3>
        <p class="explorer__meta">{{ project.type }}</p>
      </div>
    </header>

    <p class="mt-3 max-w-prose">{{ project.description }}</p>

    <dl class="explorer__props">
      <dt>{{ ex.log }}</dt>
      <dd>{{ project.log }}</dd>
      <dt>{{ ex.status }}</dt>
      <dd>{{ project.status }}</dd>
      <dt>{{ ex.type }}</dt>
      <dd>{{ project.type }}</dd>
      <dt>{{ ex.progress }}</dt>
      <dd class="flex items-center gap-2">
        <span
          class="explorer__progress bevel-sunken"
          role="progressbar"
          :aria-valuenow="project.progress"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="ex.progress"
        >
          <span class="explorer__progress-fill" :style="{ width: `${project.progress}%` }"></span>
        </span>
        <span class="explorer__meta">{{ project.progress }}%</span>
      </dd>
      <dt>{{ ex.learned }}</dt>
      <dd>
        <ul class="flex flex-wrap gap-1">
          <li v-for="tech in project.technologies" :key="tech" class="explorer__tag bevel-pane">
            {{ tech }}
          </li>
        </ul>
      </dd>
    </dl>

    <a
      v-if="project.github"
      :href="project.github"
      target="_blank"
      rel="noopener noreferrer"
      class="win-btn mt-4"
    >
      <Icon icon="mingcute:github-fill" class="h-4 w-4 shrink-0" aria-hidden="true" />
      GitHub
    </a>
  </article>
</template>

<script setup>
import { computed, ref } from "vue";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";

const props = defineProps({
  // A project node of the Explorer tree (useExplorer.js).
  node: { type: Object, required: true }
});

const { currentLanguage } = useLanguage();
const ex = computed(() => text[currentLanguage.value].explorer);
const project = computed(() => props.node.project);

const detailsHeadingRef = ref(null);

defineExpose({ focus: () => detailsHeadingRef.value?.focus() });
</script>

<style scoped>
.explorer__icon-lg {
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  image-rendering: pixelated;
  -webkit-user-drag: none;
}

/* ---------- Details ---------- */

.explorer__details {
  padding: 0.5rem 0.75rem 0.75rem;
}

.explorer__details-icon {
  display: grid;
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
  place-items: center;
  color: var(--win-link);
}

.explorer__details-title {
  font-family: var(--win-font-pixel);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.2;
  outline: none;
}

.explorer__meta {
  font-family: var(--win-font-mono);
  font-size: 0.75rem;
  color: var(--win-muted);
}

.explorer__props {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.375rem 1rem;
  align-items: center;
  margin-top: 1rem;
}

.explorer__props dt {
  font-family: var(--win-font-pixel);
  font-size: 0.875rem;
}

.explorer__props dd {
  font-family: var(--win-font-mono);
  font-size: 0.8125rem;
}

.explorer__progress {
  display: block;
  width: 10rem;
  max-width: 100%;
  height: 1rem;
  padding: 3px;
}

.explorer__progress-fill {
  display: block;
  height: 100%;
  background: repeating-linear-gradient(90deg, var(--win-sakura-ink) 0 6px, transparent 6px 8px);
}

.explorer__tag {
  padding: 0.0625rem 0.375rem;
  background-color: var(--win-face);
}
</style>
