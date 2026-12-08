# 009 — Honour `prefers-reduced-motion` across the site

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Depends on**: 001 (`prefersReducedMotion`), and runs after 002, 004, 006, 007 and 008 because it touches the same code
- **Estimated scope**: 7 files, ~50 lines

## Problem

There is no reduced-motion handling anywhere in `src` (the only hits are in unused `src/views/Fun/**`). Moving content ignores the user's setting:

- Sakura particles: `src/components/JikuParticles.vue`
- Endless avatar float: `src/assets/main.css:41-55` `.jiku-float`
- Endless cloud rotation: `src/components/NavigationComponent.vue:52-64`
- Tech marquee: `src/views/HomeView.vue:86` `<Vue3Marquee … :duration="25">`
- v-motion entrances that slide, spin or scale: navbar (`NavigationComponent.vue`), hero (`HeroComp.vue`), windows (`WindowContainer.vue`)
- Per-character typing that animates `top` (`HeroComp.vue` `@keyframes in-typing`)
- Smooth scrolling: `src/assets/main.css` `html { scroll-behavior: smooth; }` and `src/router/index.js` `behavior: "smooth"` (two places)

## Target

Reduced motion means **gentler, not none**:

- Drop movement (translate, scale, rotate, loops).
- Keep opacity fades and colour feedback.
- Keep loading spinners (`animate-spin` in `DiaryView.vue`) and the `animate-pulse` dot, since they communicate state.

Only the per-element variant objects are switched at mount (via `prefersReducedMotion` from `src/utils/motion.js`).

## Steps

1. **Global CSS.** Append to `src/assets/main.css`:
   ```css
   @media (prefers-reduced-motion: reduce) {
     html {
       scroll-behavior: auto;
     }
     .jiku-float {
       animation: none;
     }
     *,
     *::before,
     *::after {
       transition-property: opacity, color, background-color, border-color !important;
     }
   }
   ```
   The last rule makes hover transforms and overlay/dropdown scales snap while their fades stay smooth.
2. **Typing effect.** In `src/components/HeroComp.vue`'s unscoped `<style>`, append:
   ```css
   @media (prefers-reduced-motion: reduce) {
     .vue-typer .char,
     .vue-typer .char.typed {
       animation-name: jiku-fade-in;
     }
   }
   @keyframes jiku-fade-in {
     from {
       opacity: 0;
     }
   }
   ```
3. **Router.** In `src/router/index.js`, add `import { prefersReducedMotion } from "@/utils/motion";`. Replace both `behavior: "smooth"` with `behavior: prefersReducedMotion ? "auto" : "smooth"`.
4. **Particles.** In `src/components/JikuParticles.vue`:
   - Import `prefersReducedMotion` from `@/utils/motion`.
   - Change the number value to `value: prefersReducedMotion ? 12 : isSmallScreen ? 30 : 80`.
   - Set `rotate.animation.enable` to `!prefersReducedMotion`.
   - Set `move.speed` to `prefersReducedMotion ? 0.3 : 1`.
   - This keeps a calm hint of sakura rather than removing it.
5. **Marquee.** In `src/views/HomeView.vue`:
   - Import `prefersReducedMotion` from `@/utils/motion` and expose it to the template (`<script setup>` does this automatically).
   - Change `<Vue3Marquee class="rounded overflow-hidden" :duration="25">` to `<Vue3Marquee class="rounded overflow-hidden" :duration="25" :pause="prefersReducedMotion">`.
6. **v-motion entrances.** In each file, import `prefersReducedMotion` from `@/utils/motion` and wrap each existing `:initial` / `:enter` / `:visibleOnce` value in a ternary. The reduced branch comes first, and the full branch is the **current object, unchanged**:
   - `NavigationComponent.vue`, navbar container (lines 3-15): reduced `:initial="{ opacity: 0 }"`, `:enter="{ opacity: 1, transition: { duration: 200 } }"`.
   - `NavigationComponent.vue`, nav `Icon`s (lines 26-45): reduced `:initial="{ opacity: 0 }"`, `:enter="{ opacity: 1, transition: { duration: 200, delay: i * 50 } }"`.
   - `NavigationComponent.vue`, cloud `Icon` (lines 52-64): reduced `:initial="{ rotate: 0 }"`, `:enter="{ rotate: 0 }"` (static, no `repeat`).
   - `NavigationComponent.vue`, "Jiku Labs" logo (lines 76-91): reduced `:initial="{ opacity: 0 }"`, `:enter="{ opacity: 1, transition: { duration: 200 } }"`.
   - `HeroComp.vue`, avatar, `h1` and social links: reduced `:initial="{ opacity: 0 }"`, `:enter="{ opacity: 1, transition: { duration: 200, delay: <the existing delay expression> } }"`.
   - `WindowContainer.vue`, section (lines 3-14): reduced `:initial="{ opacity: 0 }"`, `:visibleOnce="{ opacity: 1, transition: { duration: 200 } }"`.
   - `WindowContainer.vue`, both `Icon`s: reduced `:initial="{ opacity: 0 }"` and `:visibleOnce="{ opacity: 1 }"`. For the background icon, use `opacity: 0.1` as the target (matching plan 004).

   Example (navbar container):
   ```vue
   :initial="prefersReducedMotion ? { opacity: 0 } : { y: -100, opacity: 0, rotate: -10 }"
   ```

## Boundaries

- With reduced motion **off**, every animation must look exactly as it does after plans 001-008. Don't edit the full branches.
- Don't remove `animate-spin` or `animate-pulse`.
- Don't touch `BackgroundMusic` (music isn't motion).
- No new dependencies.

## Verification

- **Mechanical**: `npm run build` passes.
- **Feel check** (DevTools → Rendering → Emulate `prefers-reduced-motion: reduce`, then reload):
  - Fresh tab → Enter. The overlay fades with no card scale, and the navbar, icons, hero and socials fade in with no sliding, spinning or bouncing.
  - The avatar doesn't float and the cloud doesn't rotate. The marquee is still and readable.
  - A few sakura drift slowly without spinning.
  - Hovering cards and buttons changes colour instantly or smoothly but doesn't animate the lift or scale.
  - The manga refresh spinner still spins.
  - Clicking `#skills` style hash links jumps instead of scrolling smoothly.
  - Turn emulation off and reload. Everything is back to the full motion.
- **Done when**: all reduced-motion checks pass, and the full-motion experience is unchanged.
