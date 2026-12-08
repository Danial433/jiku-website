# 007 — Animate the ChatRoom character dropdown from its trigger

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: LOW (missed opportunity)
- **Category**: Missed opportunities / Physicality
- **Depends on**: 001 (`ease-out-strong`)
- **Estimated scope**: 1 file, ~10 lines

## Problem

The character menu appears with no motion, so nothing shows that it came from the button above it:

```vue
<!-- src/views/ChatroomView.vue:169-172 — current -->
<div
  v-if="characterMenuOpen"
  class="absolute right-0 mt-2 z-30 w-60 rounded-2xl border border-[#7ed9ad]/50 bg-[#f4fff9] shadow-xl overflow-hidden"
>
```

The trigger is right-aligned (`right-0`), so the menu should grow from its top-right corner.

## Target

- **Enter:** 200ms, `transform` + `opacity`, `ease-out-strong`, from `opacity-0 scale-[0.97] -translate-y-1`.
- **Exit:** 150ms (exits faster than entrances), to `opacity-0 scale-[0.97]`.
- `transform-origin: top right` (`origin-top-right`).
- Uses CSS transitions, so toggling quickly reverses smoothly instead of restarting.

## Steps

1. Wrap that `<div v-if="characterMenuOpen" …> … </div>` (lines 169 to its closing tag, just before the `</div>` that closes `relative shrink-0`) in:
   ```vue
   <Transition
     enter-active-class="transition-[transform,opacity] duration-200 ease-out-strong"
     enter-from-class="opacity-0 scale-[0.97] -translate-y-1"
     leave-active-class="transition-[transform,opacity] duration-150 ease-out-strong"
     leave-to-class="opacity-0 scale-[0.97]"
   >
     …existing div…
   </Transition>
   ```
2. Add `origin-top-right` to that div's class list.

## Boundaries

- Don't change `toggleCharacterMenu`, `selectCharacter` or the menu content.
- Don't touch the chevron (plan 002 covers it).

## Verification

- **Mechanical**: `npm run build` passes.
- **Feel check**:
  - On `/chatroom`, open the menu. It grows from under the button's right edge, never from its own centre.
  - Click the toggle quickly 5 times. The menu reverses mid-animation and never snaps or restarts.
  - Selecting a character closes the menu with a quicker fade.
  - At 10% speed, the scale origin is the top-right corner.
- **Done when**: open, close and interruption all behave as above.
