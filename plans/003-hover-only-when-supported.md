# 003 — Gate hover effects to real pointer devices

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 1 file, 3 lines

## Problem

Tailwind 3 `hover:` utilities aren't wrapped in `@media (hover: hover)`. On phones a tap triggers the hover state and it stays: `hover:scale-110` blinkies (`src/views/DiaryView.vue:233`), lifted cards (`src/views/HomeView.vue:70`) and scaled buttons remain enlarged after the tap.

```js
// tailwind.config.js — current (no `future` key)
export default {
  content: [...],
  theme: { extend: { … } },
  plugins: []
};
```

## Target

```js
export default {
  future: {
    hoverOnlyWhenSupported: true
  },
  content: [...],
  …
};
```

Tailwind then generates every `hover:` and `group-hover:` utility inside `@media (hover: hover) and (pointer: fine)`.

## Steps

1. `tailwind.config.js`: add the `future` block shown above as the first key of the exported object. Change nothing else.

## Boundaries

- Config only. Don't edit components.
- Note: this also affects `src/views/Fun/**`, which is intended.

## Verification

- **Mechanical**: `npm run build` passes. In the output CSS, `hover\:scale-110` sits inside a `@media (hover: hover) and (pointer: fine)` block.
- **Feel check**: in DevTools device mode (touch emulation), tap a blinkie on `/hobbies` and a project card on `/`. Nothing stays scaled or lifted. On desktop, hover still works.
- **Done when**: both checks pass.
