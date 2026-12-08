# 004 — Remove `scale: 0` from WindowContainer icon entrances

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: HIGH
- **Category**: Physicality & origin
- **Estimated scope**: 1 file, 2 edits

## Problem

Both header icons in every window card start at `scale: 0`, so they appear from nothing:

```vue
<!-- src/components/WindowContainer.vue:24-27 — current -->
<Icon
  v-motion
  :initial="{ scale: 0, rotate: 180 }"
```
```vue
<!-- src/components/WindowContainer.vue:46-49 — current -->
<Icon
  v-motion
  :initial="{ scale: 0, rotate: 10 }"
```

## Target

Start slightly smaller and invisible, then let the existing spring finish the motion:

```vue
:initial="{ scale: 0.9, rotate: 180, opacity: 0 }"
```
```vue
:initial="{ scale: 0.9, rotate: 10, opacity: 0 }"
```

Add `opacity: 1` to each matching `:visibleOnce` target. For the background icon (second one), the visible target needs no opacity, because its `opacity-10` class sets the final look. Instead use `opacity: 0.1` and remove the `opacity-10` class from that element (see step 2).

## Steps

1. Lines 24-41 (small header icon):
   - Set `:initial` to `{ scale: 0.9, rotate: 180, opacity: 0 }`.
   - In `:visibleOnce`, add `opacity: 1,` after `rotate: 0,`.
   - Keep the spring config.
2. Lines 46-63 (large background icon):
   - Set `:initial` to `{ scale: 0.9, rotate: 10, opacity: 0 }`.
   - In `:visibleOnce`, add `opacity: 0.1,` after `rotate: 0,`.
   - In its `class`, remove `opacity-10`. The class becomes `"absolute -right-8 -bottom-12 text-[#3f9f73]"`.
   - Keep the spring config.

## Boundaries

- Only these two `Icon` elements in `WindowContainer.vue`.
- Don't change spring stiffness, damping, mass or delays.
- Don't touch the section-level `v-motion` (lines 3-14).

## Verification

- **Mechanical**: `npm run build` passes. `grep -rn "scale: 0[,} ]" src/components src/views/HomeView.vue src/views/DiaryView.vue src/views/ChatroomView.vue` returns nothing.
- **Feel check**: scroll Home slowly. Each window's icons fade and settle from slightly small with a spin. Nothing pops out of a single point. The background leaf ends at the same faint opacity as before.
- **Done when**: both icons start at scale 0.9 and the background icon's final opacity matches before and after.
