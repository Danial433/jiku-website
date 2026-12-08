# 002 — Replace bare `duration-*` with scoped transitions

- **Status**: TODO
- **Commit**: 5a72dc6
- **Severity**: HIGH
- **Category**: Performance + Easing
- **Depends on**: 001
- **Estimated scope**: 9 files, 29 class edits

## Problem

Tailwind's `duration-200`/`duration-300` only set `transition-duration`. With no `transition-*` class, CSS falls back to its initial `transition-property: all` and the weak default `ease`. Every property change on these elements is animated, including layout and shadow changes, and the elements also carry `backdrop-blur`. Example:

```html
<!-- src/views/HomeView.vue:70 — current -->
class="… shadow-sm hover:-translate-y-1 duration-300"
```

## Target

Every hovered or pressed element animates only the properties it changes:

- **Moves (scale, translate, rotate) and maybe changes colour:** `transition-ui duration-200 ease-out-strong`
- **Only rotates or translates:** `transition-transform duration-200 ease-out-strong`
- **Only changes colour:** `transition-colors duration-200` (keeps Tailwind's default colour curve, which is correct for colour changes)
- **Only changes opacity:** `transition-opacity duration-200`

## Steps

In each location below, replace the `duration-NNN` class with the replacement shown. Leave every other class exactly as it is. Some class strings span several lines; the line number points at the line holding `duration-`.

| File:line | Current token | Replace with |
|---|---|---|
| `src/views/HomeView.vue:70` | `duration-300` | `transition-ui duration-200 ease-out-strong` |
| `src/views/HomeView.vue:89` | `duration-300` | `transition-ui duration-200 ease-out-strong` |
| `src/views/HomeView.vue:98` | `duration-300` | `transition-ui duration-200 ease-out-strong` |
| `src/views/DiaryView.vue:233` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/views/DiaryView.vue:309` | `duration-200` | `transition-colors duration-200` |
| `src/views/DiaryView.vue:383` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/views/DiaryView.vue:406` | `duration-200` | `transition-colors duration-200` |
| `src/views/DiaryView.vue:413` | `duration-200` | `transition-colors duration-200` |
| `src/views/DiaryView.vue:466` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/views/DiaryView.vue:493` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/views/ChatroomView.vue:31` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/views/ChatroomView.vue:78` | `duration-200` | `transition-colors duration-200` |
| `src/views/ChatroomView.vue:116` | `duration-200` | `transition-colors duration-200` |
| `src/views/ChatroomView.vue:131` | `duration-200` | `transition-colors duration-200` |
| `src/views/ChatroomView.vue:158` | `duration-200` | `transition-colors duration-200` |
| `src/views/ChatroomView.vue:164` (chevron `Icon`, `class="duration-200"`) | `duration-200` | `transition-transform duration-200 ease-out-strong` |
| `src/views/ChatroomView.vue:178` | `duration-200` | `transition-colors duration-200` |
| `src/views/ChatroomView.vue:226` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/views/ChatroomView.vue:255` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/components/NavigationComponent.vue:24` | `duration-300` | `transition-colors duration-200` |
| `src/components/EntranceOverlay.vue:12` | `duration-200` | `transition-opacity duration-200` |
| `src/components/EntranceOverlay.vue:29` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/components/EntranceOverlay.vue:59` | `duration-200` | `transition-colors duration-200` |
| `src/components/BackgroundMusic.vue:8` | `duration-200` | `transition-colors duration-200` |
| `src/components/HeroComp.vue:100` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/components/ProjectCardComp.vue:4` | `duration-300` | `transition-transform duration-200 ease-out-strong` |
| `src/components/ProjectCardComp.vue:8` | `duration-300` | `transition-transform duration-200 ease-out-strong` |
| `src/components/ProjectCardComp.vue:78` | `duration-200` | `transition-ui duration-200 ease-out-strong` |
| `src/components/ProjectCardComp.vue:88` | `duration-200` | `transition-colors duration-200` |

After editing, run `grep -rnE "(^|[\" ])duration-[0-9]+" src/views/HomeView.vue src/views/DiaryView.vue src/views/ChatroomView.vue src/components`. Every remaining `duration-` hit outside `src/views/Fun` and `src/views/legal` must sit next to a `transition-*` class.

## Boundaries

- Don't change hover targets (`hover:scale-110`, `hover:-translate-y-1`, etc.). Only the transition classes change.
- Don't touch `src/views/Fun/**`, `src/views/legal/**`, or unused layouts.
- Don't touch `v-motion` attributes (other plans cover them).
- If a line no longer matches the table (code changed since commit 5a72dc6), STOP and report.

## Verification

- **Mechanical**: `npm run build` passes.
- **Feel check** (`npm run dev`):
  - Hover a project card on Home. It lifts quickly and settles softly, with no sluggish start. The shadow doesn't animate.
  - Hover the tech marquee items and blinkies. They scale, and the background colour changes with them.
  - Open and close the ChatRoom character menu. The chevron rotates smoothly.
  - In the DevTools Animations panel at 10% speed, hover a card. Only `transform` (plus colour where listed) appears in the animated properties, never `box-shadow` or `backdrop-filter`.
- **Done when**: all 29 rows are edited and the grep check is clean.
