<template>
  <!--
    Win95 group box (etched frame with its label set into the top edge).
    Sections inside an app window use this instead of being windows themselves.
    Optional status bar: put .win-pane cells in the "status" slot.
  -->
  <section
    class="group-box"
    :aria-labelledby="titleId"
    v-motion
    :initial="{ opacity: 0, y: -12 }"
    :visibleOnce="{ opacity: 1, y: 0, transition: { type: 'keyframes', duration: 300, ease: 'easeOut' } }"
  >
    <component :is="headingLevel ? `h${headingLevel}` : 'span'" :id="titleId" class="group-box__label">
      <Icon
        v-if="icon"
        v-motion
        :initial="{ scale: 0, rotate: 180 }"
        :visibleOnce="{ scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 250, damping: 10, mass: 0.5, delay: 200 } }"
        :icon="icon"
        class="h-4 w-4 shrink-0"
        aria-hidden="true"
      />
      <span class="truncate">{{ title }}</span>
    </component>

    <div class="relative overflow-hidden">
      <!-- Faded watermark of the section icon (decorative). -->
      <Icon
        v-if="icon"
        v-motion
        :initial="{ scale: 0, rotate: 10 }"
        :visibleOnce="{ scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 50, damping: 10, mass: 0.5, delay: 300 } }"
        :icon="icon"
        style="font-size: 12em"
        class="pointer-events-none absolute -bottom-12 -right-8 text-accent opacity-10"
        aria-hidden="true"
      />
      <div class="relative z-10">
        <slot />
      </div>
    </div>

    <div v-if="$slots.status" class="win-statusbar">
      <slot name="status" />
    </div>
  </section>
</template>

<script>
let groupCount = 0;
</script>

<script setup>
defineProps({
  title: { type: String, default: "" },
  icon: { type: String, default: "" },
  // 1-6: render the label as <h1>-<h6>.
  headingLevel: { type: Number, default: null }
});

const titleId = `group-title-${++groupCount}`;
</script>
