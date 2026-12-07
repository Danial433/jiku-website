<template>
  <!--
    Narrow screens (under 1024px): no floating layer, which would cover the
    page. The companions sit in a shelf at the end of the page instead, at
    their real pixel size, never dragged and never over content.
  -->
  <section
    v-if="!isFloating && anyVisible"
    class="mx-auto max-w-5xl px-3 pt-8 sm:px-6"
    :aria-label="labels.shelf"
  >
    <div class="flex flex-wrap items-end justify-center gap-x-4 gap-y-6">
      <KonataClock v-if="state.clock.visible" :floating="false" />
      <LuckyCalendar v-if="state.calendar.visible" :floating="false" />
      <KonaDancer v-if="state.dancer.visible" :floating="false" />
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { useCompanions } from "@/composables/useCompanions";
import { useLanguage } from "@/stores/language";
import { text } from "@/translations/portfolioText";
import KonataClock from "./KonataClock.vue";
import KonaDancer from "./KonaDancer.vue";
import LuckyCalendar from "./LuckyCalendar.vue";

const { state, isFloating } = useCompanions();
const { currentLanguage } = useLanguage();
const labels = computed(() => text[currentLanguage.value].companions);
const anyVisible = computed(() => state.clock.visible || state.dancer.visible || state.calendar.visible);
</script>
