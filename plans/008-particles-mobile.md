# 008 — Reduce sakura particle count on small screens

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: HIGH (needs a performance check to confirm on a real device)
- **Category**: Performance
- **Estimated scope**: 1 file, ~5 lines

## Problem

`src/components/JikuParticles.vue:26-30` always renders 80 image particles on a full-viewport canvas (`.particles-layer`, `position: fixed; inset: 0`), whatever the screen size:

```js
fpsLimit: 60,
particles: {
  number: {
    value: 80
  },
```

The content above it uses `backdrop-filter` (`.jiku-card` in `src/assets/main.css` with `blur(16px)`, and `backdrop-blur-xl` on the navbar, cards and footer). Because the canvas behind it changes every frame, the browser has to recompute every blurred panel each frame. Phones feel this most.

tsparticles v4 (`@tsparticles/slim` 4.1.1) doesn't ship the `responsive` or `motion` plugins, so decide the count in JS before mounting.

## Target

- Viewports narrower than 768px get 30 particles. Wider viewports keep 80.
- Leave everything else in the options unchanged: same look, size, rotation and speed.

## Steps

1. In `src/components/JikuParticles.vue` `<script setup>`, above `const options = {`, add:
   ```js
   const isSmallScreen = window.matchMedia("(max-width: 767px)").matches;
   ```
2. Change `value: 80` (in `particles.number`) to:
   ```js
   value: isSmallScreen ? 30 : 80
   ```

## Boundaries

- Keep the lazy `import()` loading (lines 86-89). Don't import tsparticles in `main.js`.
- Don't install `@tsparticles/plugin-responsive` or other packages.
- Reduced-motion handling belongs to plan 009, not here.

## Verification

- **Mechanical**: `npm run build` passes. Particles are still in their own lazy chunk.
- **Performance check**: in Chrome DevTools, use the Performance panel with 4× CPU throttling and a 390px viewport. Record 5 seconds of scrolling `/` before and after the change. The "Paint"/"Composite" time per frame should drop, with fewer dropped frames. Note both numbers in the PR.
- **Feel check**: on a phone (or 390px emulation) petals still fall and the page scrolls smoothly. On desktop it looks unchanged.
- **Done when**: 30 particles below 768px, 80 above, and before/after numbers recorded.
