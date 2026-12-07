<template>
  <!--
    Floating desktop layer (1024px and wider). It covers the viewport but lets
    clicks through; only the companions themselves take the pointer. By default
    it sits UNDER the page windows, like objects on a real desktop, so it never
    covers content. "Keep on top" (tray menu) raises it above the windows.
  -->
  <div
    v-if="isFloating && anyVisible"
    class="companion-layer"
    :class="state.onTop ? 'z-[40]' : 'z-[5]'"
  >
    <KonataClock v-if="state.clock.visible" />
    <KonaDancer v-if="state.dancer.visible" />
    <LuckyCalendar v-if="state.calendar.visible" />
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useCompanions } from "@/composables/useCompanions";
import KonataClock from "./KonataClock.vue";
import KonaDancer from "./KonaDancer.vue";
import LuckyCalendar from "./LuckyCalendar.vue";

const { state, isFloating } = useCompanions();
const anyVisible = computed(() => state.clock.visible || state.dancer.visible || state.calendar.visible);
</script>

<style scoped>
.companion-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
</style>
