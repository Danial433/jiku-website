# 005 — Play navbar and hero entrances after the entrance overlay closes

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: HIGH
- **Category**: Purpose & frequency
- **Estimated scope**: 3 files (1 new), ~20 lines

## Problem

On a first visit `EntranceOverlay` covers the page (`src/components/EntranceOverlay.vue:86`, `showEntrance` is true until `jiku-entered` is stored in `sessionStorage`). Meanwhile the navbar spring entrance (`src/components/NavigationComponent.vue:3-15`, icons `:26-45`, logo `:76-91`) and the hero entrance (`src/components/HeroComp.vue:33-111`, plus the VueTyper typing) all run on mount behind the blurred overlay. The visitor never sees the site's main entrance moment.

`v-motion` reads its variants once, when it is created (`node_modules/@vueuse/motion/dist/index.mjs:1081-1095`), so passing reactive variants won't delay it. The animated content has to be **mounted** after entry.

## Target

- A shared `hasEntered` ref: true immediately if `sessionStorage["jiku-entered"] === "true"`, otherwise true once the `jiku-entered` window event fires. (`EntranceOverlay.vue:97` and `:139` already dispatch that event.)
- The `<nav>` and the hero's animated content block render only when `hasEntered` is true. Each mounts **once** and is never unmounted afterwards, so navbar icons stay stable.

## Repo conventions to follow

Shared module-level state in a composable, as in `src/composables/useIdentity.js`.

## Steps

1. Create `src/composables/useSiteEntered.js`:
   ```js
   import { ref } from "vue";

   // True once the visitor has passed the EntranceOverlay (this tab session).
   const hasEntered = ref(sessionStorage.getItem("jiku-entered") === "true");

   if (!hasEntered.value) {
     window.addEventListener(
       "jiku-entered",
       () => {
         hasEntered.value = true;
       },
       { once: true }
     );
   }

   export function useSiteEntered() {
     return { hasEntered };
   }
   ```
2. `src/components/NavigationComponent.vue`:
   - Line 2: change `<nav class="fixed top-0 left-0 right-0 p-2 z-50">` to `<nav v-if="hasEntered" class="fixed top-0 left-0 right-0 p-2 z-50">`.
   - In `<script setup>`, add `import { useSiteEntered } from "@/composables/useSiteEntered";` and `const { hasEntered } = useSiteEntered();`.
3. `src/components/HeroComp.vue`:
   - Find the `<div class="p-6 sm:p-8">` that wraps the avatar, `h1`, VueTyper and socials (just above line 26). Add `v-if="hasEntered"` to it.
   - In `<script setup>`, add the same import and `const { hasEntered } = useSiteEntered();`.

## Boundaries

- Don't change any `v-motion` values or spring configs here.
- Don't change `EntranceOverlay.vue` (plan 006 adds its exit transition).
- Don't gate `WindowContainer`, `JikuParticles`, `BackgroundMusic` or `FooterComp`.
- Don't use `:key` remounting. Mount once only.

## Verification

- **Mechanical**: `npm run build` passes.
- **Feel check**:
  - In a fresh tab (or after clearing session storage), open `/`. Behind the overlay there's no navbar and the hero card shows only its banner.
  - Click Enter. The navbar drops in with its spring, the icons spin in one after another, and the avatar, name, typing text and socials play in sequence, all visible.
  - Reload the same tab (the overlay is skipped). Everything animates immediately on load as before.
  - Owner entry (identity code) behaves the same as visitor entry.
  - Navigate Home → Hobbies → ChatRoom → Home. The navbar never re-animates or flickers.
- **Done when**: the entrance animations are visible after entry, and navbar icons are stable across route changes.
