<template>
  <!--
    One desktop companion. On the floating desktop layer it is positioned with
    transform and can be dragged (pointer) or moved (arrow keys). In the mobile
    shelf it is a plain block in the page flow.
  -->
  <div
    ref="rootRef"
    class="companion"
    :class="{
      'is-floating': floating,
      'is-dragging': dragging,
      'is-settling': settling
    }"
    role="group"
    :tabindex="floating ? 0 : -1"
    :aria-label="label"
    :aria-describedby="floating ? hintId : undefined"
    :style="frameStyle"
    @pointerdown="onPointerDown"
    @keydown="onKeydown"
    @transitionend="settling = false"
  >
    <slot :was-dragged="wasDragged" />

    <span v-if="floating" :id="hintId" class="sr-only">{{ hint }}</span>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { COMPANIONS, clampPosition, useCompanions } from "@/composables/useCompanions";

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  hint: { type: String, default: "" },
  floating: { type: Boolean, default: true }
});

const { positionOf, moveTo } = useCompanions();

const rootRef = ref(null);
const dragging = ref(false);
const settling = ref(false);
const hintId = `companion-hint-${props.id}`;

// Set when a pointer press turned into a drag, so the click that follows the
// release does not also press a button inside the art.
let dragged = false;
const wasDragged = () => dragged;

const frameStyle = computed(() => {
  const { width, height } = COMPANIONS[props.id];
  if (!props.floating) return { width: `${width}px`, height: `${height}px` };

  const { x, y } = positionOf(props.id);
  return {
    width: `${width}px`,
    height: `${height}px`,
    transform: `translate3d(${x}px, ${y}px, 0)`
  };
});

// ---------- Pointer drag ----------
// Track phase: the element follows the pointer 1:1 by writing transform
// directly (no Vue state per move). Release: commit once, clamped.

const DRAG_THRESHOLD = 4;
let start = null;

function onPointerDown(event) {
  if (!props.floating || event.button !== 0) return;

  const origin = positionOf(props.id);
  start = {
    pointerX: event.clientX,
    pointerY: event.clientY,
    x: origin.x,
    y: origin.y,
    pointerId: event.pointerId,
    moved: false
  };
  dragged = false;

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
}

function onPointerMove(event) {
  if (!start || event.pointerId !== start.pointerId) return;

  const dx = event.clientX - start.pointerX;
  const dy = event.clientY - start.pointerY;

  if (!start.moved) {
    if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    start.moved = true;
    dragged = true;
    dragging.value = true;
    rootRef.value?.setPointerCapture?.(event.pointerId);
  }

  // While dragging, the companion may go up to its edge; it is clamped on release.
  rootRef.value.style.transform = `translate3d(${start.x + dx}px, ${start.y + dy}px, 0)`;
}

function onPointerUp(event) {
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerUp);
  if (!start) return;

  if (start.moved) {
    const x = start.x + (event.clientX - start.pointerX);
    const y = start.y + (event.clientY - start.pointerY);
    const clamped = clampPosition(props.id, x, y);

    // Dropped partly off screen: glide back in quickly (no bounce, no keyframes).
    settling.value = clamped.x !== Math.round(x) || clamped.y !== Math.round(y);
    dragging.value = false;
    moveTo(props.id, x, y);
    // Re-apply the bound style now that the drag has ended.
    rootRef.value.style.transform = frameStyle.value.transform;
  }

  start = null;
  // Clear after the click event that follows pointerup.
  setTimeout(() => {
    dragged = false;
  }, 0);
}

// ---------- Keyboard: the non-drag alternative ----------

const KEY_STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function onKeydown(event) {
  if (!props.floating || event.target !== rootRef.value) return;
  const step = KEY_STEPS[event.key];
  if (!step) return;

  event.preventDefault();
  const amount = event.shiftKey ? 40 : 10;
  const { x, y } = positionOf(props.id);
  moveTo(props.id, x + step[0] * amount, y + step[1] * amount);
}
</script>

<style scoped>
.companion {
  position: relative;
  flex: none;
  outline: none;
  -webkit-tap-highlight-color: transparent;
}

.companion.is-floating {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: auto;
  touch-action: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.companion.is-dragging {
  cursor: grabbing;
  z-index: 1;
  /* A lifted object: a soft shadow that follows the art's own alpha. */
  filter: drop-shadow(0 6px 8px rgba(31, 51, 41, 0.35));
}

/* Only the release back inside the screen animates; dragging is 1:1. */
.companion.is-settling {
  transition: transform 180ms cubic-bezier(0.165, 0.84, 0.44, 1);
}

/* Keyboard focus: a dotted marquee, like a selected desktop object. */
.companion:focus-visible::after {
  content: "";
  position: absolute;
  inset: -3px;
  outline: 1px dotted var(--win-ink);
  box-shadow: 0 0 0 1px #ffffff;
  pointer-events: none;
}

.companion :deep(img) {
  -webkit-user-drag: none;
  user-select: none;
}

@media (prefers-reduced-motion: reduce) {
  .companion.is-settling {
    transition: none;
  }
}
</style>
