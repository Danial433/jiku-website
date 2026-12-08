# Design

Visual direction for Jiku Website. Product intent lives in PRODUCT.md; this file records how the site looks and feels.

## Direction: Sakura Windows 95

The site is a playful retro desktop. Every content block is a window, navigation and the music player live in a taskbar, and sakura petals drift over the desktop. It is an homage to the mid-90s OS look drawn in Jiku's own mint/forest and sakura-pink identity. It is not a replica: no Microsoft logos, Windows branding, or copied system artwork.

What changes from the previous look:

| Before (soft glass) | Now (Sakura Win95) |
|---|---|
| Translucent `bg-[#f4fff9]/85` + `backdrop-blur-xl` | Opaque or ≥95% opacity surfaces, no backdrop blur |
| `rounded-2xl` cards, soft `shadow-lg` | 0–2px corners, beveled 3D borders, hard 1–2px offset shadows at most |
| Pale mint title strip with dark text | Solid mint-teal or deep forest gradient title bar with white bitmap-style text |
| Floating music button | Taskbar / status bar |
| Mint text and mint-on-mint states | Dark forest text on light surfaces; white only on deep forest |

What stays: sakura particles (lazy-loaded), blinkies, the entrance ritual, background music, playful EN/FR copy ("Hobbies.exe"), the ChatRoom characters, and existing motion. Window entrance animations remain; they now animate a crisp window instead of a glass card.

## Palette

All text pairs below were measured against WCAG 2.x. Body and UI text must be ≥ 4.5:1. Large text (≥ 24px, or ≥ 18.66px bold) and essential glyphs (window controls, icons that carry meaning) must be ≥ 3:1.

### Tokens

| Token | Hex | Role |
|---|---|---|
| `ink` | `#1f3329` | Default text, dark bevel edge, focus outline |
| `desktop` | `#d8f5e6` | Page/desktop background (existing `background`) |
| `face` | `#e8f5ee` | Window face, buttons, taskbar ("mint silver") |
| `face-shade` | `#cfe3d8` | Pressed buttons, inactive tabs, table header rows |
| `field` | `#ffffff` | Sunken fields: inputs, tables, chat log |
| `bevel-light` | `#ffffff` | Raised top/left edge |
| `bevel-shadow` | `#6f9182` | Inner bottom/right edge |
| `bevel-dark` | `#1f3329` | Outer bottom/right edge |
| `title-from` | `#1e4d3a` | Active title bar gradient start (deep forest) |
| `title-to` | `#2a7a57` | Active title bar gradient end |
| `title-teal` | `#1f6f5c` | Solid mint-teal title bar alternative |
| `title-inactive` | `#a9c2b5` | Inactive window title bar |
| `link` | `#256b4d` | Links and accent text on light surfaces |
| `sakura` | `#ff8fab` | Pink accent fills: badges, progress, petals, highlights |
| `sakura-soft` | `#ffd6e0` | Pink tinted surfaces (notices, character tags) |
| `sakura-ink` | `#a3264f` | Pink text on light surfaces; fill behind white text |
| `mint` | `#7ed9ad` | Decorative fills only (existing `primary`) |
| `accent` | `#3f9f73` | Decorative fills, borders, icons only (existing `accent`) |

Keep the existing Tailwind names (`text`, `background`, `primary`, `secondary`, `accent`) working. New tokens extend `tailwind.config.js`; they do not replace the old ones.

### Approved text pairs

| Text | Surface | Ratio |
|---|---|---|
| `#1f3329` ink | `#ffffff` field | 13.43:1 |
| `#1f3329` ink | `#e8f5ee` face | 11.98:1 |
| `#1f3329` ink | `#d8f5e6` desktop | 11.59:1 |
| `#1f3329` ink | `#cfe3d8` face-shade | 10.00:1 |
| `#1f3329` ink | `#ffd6e0` sakura-soft | 10.20:1 |
| `#1f3329` ink | `#7ed9ad` mint | 7.94:1 |
| `#1f3329` ink | `#a9c2b5` title-inactive | 7.08:1 |
| `#1f3329` ink | `#ff8fab` sakura | 6.25:1 |
| `#ffffff` white | `#1e4d3a` title-from | 9.64:1 |
| `#ffffff` white | `#256b4d` link (as fill) | 6.39:1 |
| `#ffffff` white | `#1f6f5c` title-teal | 6.02:1 |
| `#ffffff` white | `#2a7a57` title-to | 5.22:1 |
| `#ffffff` white | `#a3264f` sakura-ink | 7.12:1 |
| `#256b4d` link | `#ffffff` field | 6.39:1 |
| `#256b4d` link | `#e8f5ee` face | 5.69:1 |
| `#a3264f` sakura-ink | `#e8f5ee` face | 6.35:1 |

### Forbidden pairs

- Mint on mint: `#7ed9ad` on `#d8f5e6` is 1.46:1. Never use mint (`primary`) or `secondary` as text on light surfaces.
- White on `#3f9f73` accent is 3.27:1. Do not use `accent` as a button or title bar fill behind text; use `title-to` or `link` instead.
- Secondary text on `title-inactive` must stay `ink`. Mid-greens such as `#3d5a4b` on it drop to 4.01:1.
- Muted helper text uses `ink` at full opacity in a smaller size, or `#4f6b5d` on `face` (5.21:1). Never lower text opacity to make it "muted".

## Surfaces and bevels

Surfaces are crisp and opaque. No `backdrop-blur`. A window may sit at ≥ 95% opacity over the desktop so petals don't show through text.

Corners are 0px by default. 2px is allowed on outer window frames and the taskbar only.

### Raised (windows, buttons, taskbar)

A 2px two-tone bevel: light on top/left, dark on bottom/right. It is built from inset box-shadows (outer and inner line on each side), so it takes no layout space. The implementation lives in `src/assets/main.css` as `.bevel-raised`, `.bevel-sunken`, `.bevel-pressed`, `.bevel-pane`, `.win-btn`, `.win-field`, `.win-window`, `.win-titlebar`, `.win-control`, `.win-statusbar` and `.win-pane`.

```css
.bevel-raised {
  background-color: #e8f5ee;
  box-shadow:
    inset -1px -1px 0 #1f3329, /* outer shadow */
    inset 1px 1px 0 #f6fbf8,   /* outer highlight */
    inset -2px -2px 0 #6f9182, /* inner shadow */
    inset 2px 2px 0 #ffffff;   /* inner highlight */
}
```

### Sunken (inputs, tables, chat logs, the AniList table, textareas)

The bevel is inverted: dark on top/left, light on bottom/right, with a white field.

```css
.bevel-sunken {
  background-color: #ffffff;
  box-shadow:
    inset -1px -1px 0 #ffffff,
    inset 1px 1px 0 #6f9182,
    inset -2px -2px 0 #f6fbf8,
    inset 2px 2px 0 #1f3329;
}
```

### Pressed

A button being pressed swaps to the sunken bevel, takes `face-shade`, and nudges its label 1px down and right. That nudge is the press feedback; no scale animation.

### Shadows

Classic windows have no blurred shadow. A window may carry one hard offset shadow (`2px 2px 0 #1f3329` at most) to lift it from the desktop. No `shadow-lg` or soft glows.

## Window chrome

Every app window (`AppWindow.vue`) uses one window anatomy; sections inside it are group boxes. This also resolves the critique finding that Home, ChatRoom, and Hobbies use three different visual systems.

```
┌──────────────────────────────────────────────┐
│[🍃] Hobbies.exe                    [_][□][X] │  title bar
├──────────────────────────────────────────────┤
│ File  View  Help                             │  optional menu bar
├──────────────────────────────────────────────┤
│                                              │
│  window body (face, ink text)                │
│                                              │
├──────────────────────────────────────────────┤
│ 20 of 143 entries          Updated 14:02     │  optional status bar
└──────────────────────────────────────────────┘
```

### Title bar

- Height 24–28px, 3px inner padding, flush with the frame.
- Active fill: `linear-gradient(90deg, #1e4d3a, #2a7a57)` (chosen; set once as `--win-title`). The solid `#1f6f5c` mint-teal stays available as `title-teal` but is not used for title bars.
- Inactive fill: solid `#a9c2b5` with `ink` text.
- Left: a 16×16 window icon (Iconify, pixel-ish set preferred), then the title.
- Title text: white, bold, bitmap/pixel style (see Typography), left aligned. Titles keep the playful `.exe` naming where copy already uses it.
- Right: three controls, `[_]` `[□]` `[X]`, each 16×14px with the raised bevel on `face` and an `ink` glyph. 2px gap between minimize and maximize, 4px before close.
- Controls must either do something (close dismisses a notice, minimize collapses a section to its title bar) or be marked decorative with `aria-hidden="true"` and no pointer cursor. Never make a fake button look clickable.
- Clickable controls are real `<button>` elements with an `aria-label` and a hit area of at least 24×24px. Pad the hit area invisibly around the 16px glyph.

### Menu bar and status bar (optional)

- Menu bar: `face`, `ink` text, 13–14px, the first letter of each item may be underlined as decoration.
- Status bar: a row of small sunken panes at the window's bottom. Good homes for AniList "visible / total" counts and "last updated", or ChatRoom character status.

## Taskbar

A fixed bottom bar, full width, raised bevel on `face`, 36–40px tall (44px on touch). It holds:

- **Start-style button** on the left: a sakura icon plus "Jiku". It opens the navigation menu. Name it something original, not "Start".
- **Window buttons** for the main routes (Home, Hobbies.exe, ChatRoom). The current route shows the pressed (sunken) state. This gives the site the active navigation state the critique asked for.
- **Tray** on the right in a sunken pane: desktop companions menu, the music player shortcut (a note icon; a small sakura dot while music plays), language toggle (EN/FR), and the clock (hidden under 420px).

Music lives in `useMusicPlayer.js`: one audio element for the whole site, created on the first Play press, following the original Lucky Star music player's rules (Play restarts the track, Stop keeps the time, fixed track lengths then the next track). The tray shortcut and Lucky Star BOX (D:) open or bring forward its faithful recreation, `components/accessories/KonataPlayer.vue`. Nothing plays until the visitor presses Play; entering the desktop is silent. Closing the window keeps the music playing; reopening shows the same track and time. Volume stays at 5% (`0.05`). Its art and the ten tracks are in `public/lucky-star-box/player/` (published with permission). Reference: `plans/lucky-star-box-typing-player.md`.

Under 640px the window buttons keep their 44px touch size and the strip between the Jiku button and the tray scrolls sideways (no scrollbar); the active window's button is scrolled into view.

Page content gets bottom padding equal to the taskbar height so nothing hides behind it. On mobile, the taskbar keeps the Start button and tray; route buttons move into the Start menu.

## Desktop: Jiku OS

The whole site is one personal desktop. Pages are "apps"; their sections are windows.

### Wallpaper and themes

- The desktop background comes from the active theme: `--win-desktop` (solid colour) under `--win-wallpaper` (pattern), with `background-attachment: fixed` on `body`.
- Text that sits straight on the wallpaper (Home section headings, the Projects intro, desktop icon labels) uses `.on-desktop` / `--win-desktop-ink`, plus `--win-desktop-shadow` on dark or saturated wallpapers. Never put reduced-opacity text on the wallpaper: on Classic Teal, 70% white dropped to 3.14:1.
- Window faces, fields, the taskbar, menus and dialogs stay light in **every** theme, so text inside windows keeps `ink` at 11:1 or more. Themes change only the wallpaper, the desktop ink, the title bar (`--win-title`) and the selection fill (`--win-select`: menu highlight, selected desktop icon label, selected list row, `::selection`).
- Themes are `[data-theme="…"]` blocks in `src/assets/main.css`. They also work on any element, which is how the Display Properties preview shows a theme without applying it.
- The active theme is saved in `localStorage` as `jiku-theme` (`src/composables/useTheme.js`). It is applied when `main.js` imports the module, before mount, so the saved wallpaper loads without a flash. `<meta name="theme-color">` follows the theme.

| Theme (`data-theme`) | Wallpaper | Desktop ink | Title bar | Selection |
|---|---|---|---|---|
| My desktop `lucky-star` (default) | the owner's real 1280×1024 wallpaper, `cover`, anchored right (WebP; 640px copy under 700px) | `#1f3329` on a `#fdf0f7` label plate: 12.14:1 (bare plaid fails: white 2.8:1, ink 3.3:1) | `#5e2157` to `#b8287a`, white: 11.47 to 5.80:1 | `#a3264f`: 7.12:1 |
| Sakura Mint `sakura-mint` | `#d8f5e6` + 1px dither | `#1f3329`: 11.59:1 | `#1e4d3a` to `#2a7a57`, white text: 9.64 to 5.22:1 | `#256b4d`, white: 6.39:1 |
| Classic Teal `classic-teal` | flat `#008080` | `#ffffff` + 1px shadow: 4.77:1 | navy `#000080`, white: 16.01:1 | `#000080`: 16.01:1 |
| Twilight Shrine `twilight-shrine` | `#1c2340` to `#4a2f55` gradient + star dots | `#fdf3f7` + shadow: 14.18 to 10.57:1 | `#3a1d3f` to `#a3264f`, white: 14.71 to 7.12:1 | `#a3264f`: 7.12:1 |
| Blossom Cream `blossom-cream` | `#fbf1e6` + `#ffd6e0` petal dots | `#1f3329`: 12.04:1 (10.20:1 on a petal) | `#7a1c3c` to `#a3264f`, white: 10.20 to 7.12:1 | `#a3264f`: 7.12:1 |

A new theme must list its measured ratios here before it ships. Classic Teal is the floor (4.77:1); nothing goes below 4.5:1.

**Label plates.** A picture wallpaper is too busy for bare text, so a theme can set `--win-desktop-plate`. Text placed straight on the desktop carries `.desk-plate` (Home section headings, the Projects intro). Desktop icon labels stay transparent: on a picture wallpaper the theme sets `--win-icon-ink` and `--win-icon-shadow` (My desktop: white with a 1px dark outline). Other themes leave the plate transparent.

### Desktop icons (`DesktopIcons.vue`)

- Five shortcuts: My Computer (the My Computer window; Home itself is in the Start menu and at `C:\START HERE.TXT`), Hobbies.exe (every `/hobbies` window), ChatRoom.exe (`/chatroom`), Projects (the Projects window), Display Properties (opens the dialog).
- Original Jiku OS pixel icons at their native 32×32, drawn pixel-sharp (`public/jiku-icons/computer.png`, `games.png`, `chat.png`, `folder.png`, `display.png`; editable grid source in `art/desktop-icons/v1/icons.json`): a mint CRT with a sakura on screen (My Computer), a pink gamepad (Hobbies.exe), mint and pink speech bubbles (ChatRoom.exe), a pink folder (Projects), a monitor with pastel colour bars and a paintbrush (Display Properties). Site palette: `#1f3329` outline, mint ramp `#ffffff`/`#e8f5ee`/`#cfe3d8`/`#a9c2b5`/`#6f9182`, sakura `#ffd6e0`/`#ff8fab`/`#d9577f`/`#a3264f`; light from the top left. Also used in the Start menu, My Computer and Projects. Route shortcuts carry the shortcut-arrow badge.
- Label: Pixelify Sans 13px in desktop ink. On hover, keyboard focus and when selected it takes the `--win-select` fill with white text and a dotted focus line, like a selected Win95 icon.
- Opening works like a real shortcut: a mouse click selects, a **double-click** opens. Enter opens from the keyboard. A tap opens on touch screens, where a double-tap would zoom. Opening an app that is already open only brings its window into view.
- Placement from 1024px up: free on the wallpaper, in a layer under the windows (z 6, above the companions). Icons start on a diagonal along the wallpaper's film strip: the line `y = 784 − 0.56x` in wallpaper pixels, mapped through the same `cover` transform as the wallpaper. Mouse and pen drag them 1:1 (4px threshold); arrow keys move a focused icon (Shift: 40px). Moved positions are saved in `localStorage` `jiku-desktop-icons` and clamped to the viewport when drawn. Tray menu → "Reset layout" puts icons back on the film. The selected icon sits above the others.
- Below 1024px: a wrapping row at the top of the page, so icons never cover a window.
- The sakura particles still drift over the desktop behind controls and respect `prefers-reduced-motion`.

### Window manager (`useWindowManager.js`, `AppWindow.vue`, `AppDesktop.vue`)

Layout and window behaviour follow the Windows 95 Web Designer skill (`.claude/skills/windows-95-web-designer`); colours, fonts and widgets stay this document's.

- **One window per app:** Home (hero, About sections, footer), Projects, Hobbies.exe, ChatRoom.exe. Sections inside an app are group boxes (`GroupBox.vue`), not windows. App content mounts on open, keeps its state while minimized, and unmounts on close.
- **Empty desktop first:** every app starts closed. Apps open from a desktop icon (double-click), the Start menu or a direct link (`/hobbies`, `/chatroom`). Routes only keep addresses (`meta.app`); the address bar follows the active window.
- **1024px and up (desktop):** windows float over the wallpaper and overlap. Drag by the title bar (1:1, 3px threshold), resize from the bottom-right size grip (min 320×220). Clicking anywhere in a window brings it to the front. A new window cascades 28px down-right from the top window; the first opens centred. Windows always stay fully on screen above the taskbar, clamped again whenever the browser resizes.
- **640–1023px (laptop):** the same, with windows shrunk to fit.
- **Under 640px (Pocket PC):** every window fills the screen above the taskbar; the taskbar switches between them. No maximize button or size grip.
- **Active vs inactive:** the top window has the theme's `--win-title` gradient and a pressed taskbar button (`aria-pressed`); the others take `--win-title-inactive` with ink text. Becoming active moves keyboard focus into the window.
- **Frame:** raised 4-line bevel plus one hard `2px 2px 0` shadow (none when filled). The body scrolls on its own.
- **[_] Minimize:** hides the window; its taskbar button stays. Focus moves to that button. **[□] Maximize** (or double-click the title bar): fills the screen above the taskbar. **[X] Close:** focus moves to the next window, or to the Jiku button.
- **Taskbar buttons:** one per running app in opening order. Pressing the active one minimizes it; pressing another brings it forward (restoring it if minimized).
- Geometry lives in memory for the visit. Opening plays a 160ms scale-up (0.96 to 1), off under reduced motion.

### Group box (`GroupBox.vue`)

Etched 1px frame (`shadow` line with `light` inside and out), label set into the top edge on `face` in the pixel face, optional status bar of `.win-pane` cells. Keeps the spring-in label icon and the faded corner watermark; fades in 12px on first view.

### Desktop companions (Lucky Star accessories)

The owner's real desktop accessories, rebuilt for the browser from their original art. They are small desktop objects, not sections or cards.

| Companion | Built from | Behaviour |
|---|---|---|
| Konata clock (220×200) | original face BMP (magenta key removed, edge pixels un-mixed), hands sprite, `clockct2` digits | Live analog time. Hands rotate around pivots fitted to a screenshot of the running original. Ticks once a second. Click toggles an `HH:MM` readout in the original glyphs (placement reconstructed). The art's own X hides it. |
| Lucky Star calendar (300×300) | six original skins (outside-frame white removed by edge flood fill only), `numbers.gif`, `day_numbers.gif` | Year over the logo, month in the circle, day grid under SAN–SAT (Sunday red, Saturday blue), today marked with the sheet's red diamond. ▲ next month, ▼ previous, circle returns to today. Picture chosen from the tray menu. |
| Dancing Konata (215×156) | the 160 alpha bitmaps inside the original SWF, on its own 178-frame / 15 fps timeline | Canvas animation from one atlas. Loads at browser idle. Pauses off-screen, when hidden, and by default under reduced motion. Pause / play: hover control, click, or tray menu. No sound. |

- **Floating layer (1024px and up):** fixed, under the page windows by default so it never covers content; the content wrapper (`.desktop-content`) lets clicks through its empty margins. Tray menu → "Keep on top" raises it (z 40, still under the taskbar and maximized windows).
- **Moving:** pointer drag tracks 1:1 (transform writes, no state per move, 4px threshold so clicks still reach the art's buttons). Release clamps inside the viewport with a 180ms ease-out glide only when needed. Keyboard: focus a companion, arrows move 10px, Shift + arrows 40px.
- **Saved layout:** `localStorage` `jiku-companions` (visibility, saved position, dancer pause, calendar picture, keep on top). The rendered position is the saved one clamped to the current viewport, so shrinking the window never loses a companion and growing it brings it back.
- **Under 1024px:** no floating layer. The companions sit in a centred shelf at the end of the page at their real pixel size, never over content.
- **Tray menu** (smiley button in the taskbar tray): show/hide each companion, pause the dance, keep on top, change the calendar picture, reset layout. `role=menu` with checkbox items, arrow keys, Esc returns focus.
- **Assets:** `public/lucky-star/`, produced by `scripts/lucky-star/build_assets.py` from the extracted inspection copies (never the installed originals). About 1.4 MB in total; 900 KB of it is the dancer atlas.
- **Permission:** these are copyrighted Lucky Star accessory assets that have **not** been cleared for public redistribution. The owner chose to commit them; confirm permission before deploying publicly, or remove `public/lucky-star/` and the `lucky-star` theme (the site works without them, falling back to Sakura Mint).

### My Computer and the Lucky Star BOX (`MyComputerView.vue`)

- An Explorer window over two **virtual drives of site content** (never the visitor's files). Toolbar: Back, Up, address bar; large-icon listbox; status bar. Same interaction as the Projects explorer: click selects, double-click / Enter / tap opens, Backspace or Alt+Left goes back, Alt+Up goes up. A sakura-soft "New here?" cue sits at the top of My Computer.
- **JIKU (C:)**: `START HERE.TXT` (opens Home), My Projects (opens the Projects window), My Pictures (empty for now).
- **Lucky Star BOX (D:)**: only accessories that work: Konata Sticky Notes, the music player, Lucky Star Typing 1 and 3; plus Konata Clock and Lucky Star Calendar (these two show the existing companions). Unbuilt programs are not listed.
- **Konata Sticky Notes** (`components/accessories/KonataFusen.vue`): a faithful recreation of the original `ls-fusenkn.exe`, not a Jiku OS design: borderless 300×100 note with the original art and window region, original hotspots, byte-exact text layout and edit window. Reference and deviations: `plans/lucky-star-box-fusen.md`. The art is in `public/lucky-star-box/fusen/` (published with permission).
- **Music player and typing games** (`components/accessories/KonataPlayer.vue`, `LuckyTyping.vue`): faithful canvas recreations of the originals, not Jiku OS designs: borderless windows shaped by the original regions, original art, sounds, hotspots and rules. Reference and deviations: `plans/lucky-star-box-typing-player.md`.
- Icons for drives, files and accessories are original 32px pixel SVGs in `public/jiku-icons/` (no third-party art). The Konata portrait in the player and note reuses `launcher-konata.png`.

### Start menu

The "Jiku" button opens it, Windows 95 style: the vertical banner, then cascading menus. **Programs ▶** (Home, Projects, Hobbies.exe, ChatRoom.exe) and **Settings ▶** (Display Properties…). From 640px a cascade opens to the right on hover or click; under 640px it opens inline under its item. Keyboard: Up/Down, Home/End, Right opens a cascade and enters it, Left or Esc leaves it, Esc on the top level closes the menu and returns focus to the button. ARIA `menu`/`menuitem` with `aria-haspopup` and `aria-expanded`.

### Display Properties (`DisplayProperties.vue`)

- A native `<dialog>` opened with `showModal()`, so the browser handles the top layer, Esc, focus trapping and focus return.
- Contents: a beveled preview monitor showing the selected theme (wallpaper, mini icons, a window in that theme's title bar colour, a taskbar), then a sunken radio list of themes with a swatch, name and one-line description, then OK / Cancel / Apply.
- Win95 semantics: picking a theme only changes the preview. Apply sets it and keeps the dialog open; OK sets it and closes; Cancel, [X], Esc and a backdrop click close without applying.

## Typography

- **Body:** Plus Jakarta Sans at 15–16px with 1.5 line height for long reading (diary, project text, chat messages). It replaces Lato and is the Tailwind `font-sans` default. Retro chrome does not mean small, cramped body text.
- **Chrome:** Pixelify Sans (`font-pixel`, `--win-font-pixel`) at 14–15px for title bars, menus, buttons, the taskbar, and stats, with a `"Tahoma", "Segoe UI"` fallback.
- **Metadata:** IBM Plex Mono (`font-mono`, `--win-font-mono`) at 12px for status bar panes, dates, and counts. Not for decoration.
- All three are self-hosted variable WOFF2 files in `src/assets/fonts/` (SIL Open Font License), declared in `src/assets/main.css`.
- Pixel fonts are for short labels only. Never set paragraphs, chat replies, or translated long copy in one.
- Do not go below 12px anywhere. The FR toggle at 10px was a critique finding.
- Enable `-webkit-font-smoothing: none` only on pixel-font chrome, never on body text.

## Components

| Component | Treatment |
|---|---|
| App window (`AppWindow.vue`) | Raised frame, title bar, `face` body, size grip. One per app; see Window manager. Sections inside use `GroupBox.vue` (props `title`, `icon`, `heading-level`, `status` slot). |
| Button | Raised bevel, `face`, `ink` label, 0px corners, min height 28px (44px touch). Default/primary button gets an extra 1px `ink` outer outline, as in classic dialogs. |
| Input, textarea, select | Sunken bevel, white field, `ink` text, placeholder `#4f6b5d`. |
| Tables (AniList) | Sunken frame; header row raised on `face-shade` with `ink` bold labels; zebra rows `#ffffff` / `#f2f9f5`. Score and progress cells stay right aligned. |
| Progress bar | Sunken track, segmented `sakura` or `link` blocks, as in classic copy dialogs. |
| Chat log | Sunken white field. Character messages sit on `face` blocks with a small character icon; user messages on `sakura-soft`. Markdown output stays XSS-safe. |
| Dialogs / notices (entrance overlay, under-construction notice) | A window centred on the desktop with a pixel icon, message, and raised buttons. `[X]` and Esc both close it. |
| Tabs | Raised tabs on `face-shade`; the active tab joins the panel on `face`. |
| Tooltips | `sakura-soft` fill (instead of the classic pale yellow), 1px `ink` border, `ink` text. |
| Blinkies | Unchanged: 88×31, `image-rendering: pixelated`, lazy-loaded, displayed in a sunken "gallery" field. |
| Selection highlight | `::selection` uses `link` `#256b4d` background with white text. |
| Focus | 1px dotted `ink` outline inset 2px inside buttons (classic focus rectangle), plus a 2px solid `ink` outline for keyboard focus on fields. Never remove focus styles. |

## Iconography

- Iconify stays. Prefer pixel or chunky filled sets at 16px (window icons, menus) and 32px (desktop icons).
- Icons keep stable sizes and `shrink-0`, and stay mounted (see the navbar icon fix in project history). Animate their container, not the icon.

## Motion

- Keep existing `v-motion` entrances. Windows may "open" with a short scale-from-0.95 plus fade (≤ 200ms), like a window being launched.
- UI feedback is instant and stepped, in keeping with the era: button press, menu open, and tab switch do not ease.
- Decorative motion (petals, hover wobble, corner icons) honours `prefers-reduced-motion` by reducing it, not deleting the features.

## Do / Don't

Do:

- Use opaque surfaces and two-tone bevels.
- Put white text only on `title-from`, `title-to`, `title-teal`, `link`, or `sakura-ink` fills.
- Use sunken fields for anything the user types into or scrolls through as data.
- Let sakura pink be the playful accent: badges, progress, character tags, petals.

Don't:

- Use `backdrop-blur`, glassmorphism, soft drop shadows, or large radii.
- Put mint or green-on-green text anywhere.
- Copy Microsoft logos, the Windows flag, or original system icons and sounds.
- Set long text in a pixel font.
- Add title bar controls that look clickable but do nothing.

## Migration notes

The site currently uses translucent mint glass in about eight places (`backdrop-blur`) and hardcoded hexes such as `#f4fff9`, `#7ed9ad`, and `#3f9f73`. When moving to this direction:

1. Add the new tokens to `tailwind.config.js` alongside the existing ones.
2. Add shared `.bevel-raised`, `.bevel-sunken`, and title bar styles in one place (`src/assets/main.css`) instead of per-component hexes.
3. Restyle `WindowContainer.vue` first, then align ChatRoom and Hobbies to it.
4. Move `BackgroundMusic.vue` into a taskbar tray in `DefaultLayout.vue` without changing its logic.
5. Check every text pair against the tables above, in both EN and FR, on desktop and mobile.
