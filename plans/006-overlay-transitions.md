# 006 — Fade and settle the EntranceOverlay and ChatRoom notice

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: LOW (missed opportunity)
- **Category**: Missed opportunities
- **Depends on**: 001 (`--ease-out`). Pairs with 005.
- **Estimated scope**: 3 files, ~30 lines

## Problem

Both overlays appear and disappear instantly through `v-if`:

```vue
<!-- src/components/EntranceOverlay.vue:2-4 — current -->
<div
  v-if="showEntrance"
  class="fixed inset-0 z-[1000] flex items-center justify-center bg-[#1f3329]/40 backdrop-blur-md px-4"
>
  <div class="relative max-w-md w-full rounded-3xl … overflow-hidden">
```
```vue
<!-- src/views/ChatroomView.vue:2-7 — current -->
<div
  v-if="showNotice"
  class="fixed inset-0 z-[999] … backdrop-blur-sm"
>
  <div class="max-w-md w-full rounded-3xl … overflow-hidden">
```

Entering the site is the visit's biggest moment, and right now it just cuts.

## Target

A shared Vue `<Transition name="jiku-overlay">`:

- **Backdrop:** opacity 0 ↔ 1 over 250ms `var(--ease-out)`.
- **Card:** transform `scale(0.97)` ↔ `scale(1)` over 250ms `var(--ease-out)`. Modals scale from the centre, which is correct here.
- **EntranceOverlay:** exit only (no `appear`), so it doesn't flash on load.
- **ChatRoom notice:** use `appear` so it also fades in when the route opens.

CSS transitions (not keyframes) are used, so they stay interruptible.

## Steps

1. `src/assets/main.css`: append:
   ```css
   .jiku-overlay-enter-active,
   .jiku-overlay-leave-active {
     transition: opacity 250ms var(--ease-out);
   }
   .jiku-overlay-enter-from,
   .jiku-overlay-leave-to {
     opacity: 0;
   }
   .jiku-overlay-enter-active .jiku-overlay-card,
   .jiku-overlay-leave-active .jiku-overlay-card {
     transition: transform 250ms var(--ease-out);
   }
   .jiku-overlay-enter-from .jiku-overlay-card,
   .jiku-overlay-leave-to .jiku-overlay-card {
     transform: scale(0.97);
   }
   ```
2. `src/components/EntranceOverlay.vue`:
   - Wrap the root `<div v-if="showEntrance" …>` (lines 2-75) in `<Transition name="jiku-overlay"> … </Transition>`.
   - Add the class `jiku-overlay-card` to the card `<div>` on line 6 (the `relative max-w-md w-full rounded-3xl …` one).
3. `src/views/ChatroomView.vue`:
   - Wrap the `<div v-if="showNotice" …>` block (lines 2 through its closing `</div>`, just before `<div class="py-24 pt-28 …">`) in `<Transition name="jiku-overlay" appear> … </Transition>`.
   - Add `jiku-overlay-card` to its card `<div>` (line 6, `max-w-md w-full rounded-3xl …`).

## Boundaries

- Don't change `showEntrance`/`showNotice` logic, the identity flow, `sessionStorage` keys or the `jiku-entered` event.
- Don't animate `backdrop-filter`, only opacity and transform.
- Don't touch the identity panel (`v-if="identityPanelOpen"`) inside the overlay.

## Verification

- **Mechanical**: `npm run build` passes.
- **Feel check**:
  - Fresh tab → `/` → click Enter. The overlay fades out over about a quarter second while the card settles slightly smaller. With plan 005 applied, the navbar and hero start animating during the fade. Music still starts.
  - Owner code entry fades out the same way.
  - Open `/chatroom`. The notice fades in, the card settles to full size, and "Enter ChatRoom" fades it out.
  - At 10% speed in the DevTools Animations panel, only `opacity` and `transform` animate.
- **Done when**: both overlays fade and settle and no entry logic changed.
