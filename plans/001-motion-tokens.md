# 001 — Add shared motion tokens (CSS, Tailwind, JS)

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: LOW (foundation; plans 002, 006, 007, 009 depend on it)
- **Category**: Cohesion & tokens
- **Estimated scope**: 3 files (1 new), ~30 lines

## Problem

The site has no shared easing or duration values. Durations of 200, 300, 500, 750 and 1000ms and three easing styles are hand-typed across components:

- Tailwind classes use the browser's default `ease` (e.g. `src/views/HomeView.vue:70` `hover:-translate-y-1 duration-300`).
- v-motion uses named easings: `src/components/HeroComp.vue:69` `ease: 'easeInOut'`, `src/components/WindowContainer.vue:12` `ease: 'easeOut'`.
- `tailwind.config.js` has colour tokens but no motion tokens.

## Target

A single source for curves:

- CSS custom properties in `src/assets/main.css` `:root`
- Tailwind utilities that point at those properties
- A JS module for v-motion (which needs numeric arrays, not CSS strings)

Values (copy exactly):

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | entrances, exits, hover/press transforms |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | elements moving on screen |
| hover / press | 200ms | |
| dropdown | 200ms enter, 150ms exit | |
| overlay / modal | 250ms | |
| one-time entrance | 500ms | |

## Repo conventions to follow

- Theme colours live in `tailwind.config.js` under `theme.extend` and as `--jiku-*` vars in `src/assets/main.css:7-14`. Extend these places; don't create a new CSS file.
- Composables and utils use named exports (`src/composables/useIdentity.js`).

## Steps

1. `src/assets/main.css`: inside the existing `:root { … }` block, after `--jiku-muted: #6c8077;`, add:
   ```css
     --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
     --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
   ```
2. `tailwind.config.js`: inside `theme.extend`, next to `colors`, add:
   ```js
   transitionTimingFunction: {
     "out-strong": "var(--ease-out)",
     "in-out-strong": "var(--ease-in-out)"
   },
   transitionProperty: {
     ui: "transform, opacity, color, background-color, border-color"
   }
   ```
   This creates the classes `ease-out-strong`, `ease-in-out-strong` and `transition-ui`.
3. Create `src/utils/motion.js`:
   ```js
   // Shared motion tokens. Keep in sync with --ease-* in src/assets/main.css.
   export const EASE_OUT = [0.23, 1, 0.32, 1];
   export const EASE_IN_OUT = [0.77, 0, 0.175, 1];

   export const DURATION = {
     hover: 200,
     dropdownIn: 200,
     dropdownOut: 150,
     overlay: 250,
     entrance: 500
   };

   export const prefersReducedMotion =
     typeof window !== "undefined" &&
     window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   ```
   (`@vueuse/motion` 2.2.6 accepts a 4-number `ease` array and turns it into `cubicBezier`. See `node_modules/@vueuse/motion/dist/index.mjs:420`.)

## Boundaries

- Don't change any component in this plan. Tokens only.
- Don't remove existing colour tokens or `--jiku-*` vars.
- No new dependencies.

## Verification

- **Mechanical**: `npm run build` passes. In the output CSS (`dist/assets/*.css`), search for `--ease-out`: it should appear once.
- **Feel check**: none, since nothing visible changes yet.
- **Done when**: the three files contain the values above exactly, and the build passes.
