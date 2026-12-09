# Jiku OS: a desktop that remembers, and a place to write

Claude handoff · Planning only. Deliver in independently testable phases. Start with the personal desktop; do not make a visitor sign in to use it.

## 1. Remember the visitor’s desktop

- Inventory existing saves before changing formats. `src/composables/useCompanions.js` already remembers clock/calendar/dancer visibility, positions and settings. `useDesktopIcons.js`, `useAccessoryWindow.js`, `useMusicPlayer.js` and `useTheme.js` also use local storage. Check individual accessories for their own keys and for launch state that is not restored.
- Keep working saves. Fill gaps so adding, moving, configuring or removing a widget survives reload and browser restart. Distinguish closing an ordinary app from removing a persistent widget. Save on meaningful changes (e.g. drag end), not every pointer move. Treat an intentionally empty layout as valid.
- Use browser `localStorage`, not cookies or a visitor account. Validate saved data, migrate existing keys if needed, clamp positions on smaller screens and stay usable if storage is blocked. Add **Reset desktop layout…** with confirmation; reset layout keys only, never sticky-note text, popup preferences, login or published posts.
- Done when: configure a widget, restart, verify; remove every widget, restart, verify none return. Cancel and confirm reset. Check an existing user's layout and a narrower screen.

## 2. Establish the publishing boundary

- Keep GitHub Pages for the Vue site. Proposed backend: a Cloudflare Worker plus D1 for shared posts and facts. Locate/confirm ownership of the existing Worker before changing it; isolate publishing from chat. Review deployment and auth configuration with Danial before provisioning anything.
- **Entrance becomes the logon dialog.** Restyle the existing `EntranceOverlay.vue` as a Windows 95-style logon dialog. Do not add a second screen. Keep its compact layout, pixel icon (`PixelMug`), beveled controls and dotted keyboard focus, using the current Jiku OS theme tokens (`--win-*`), not Win95 grey.
  - Two buttons: **Enter as Guest** and **Owner Logon…**. Guest is the default button (ink outline, autofocus): one click or Enter goes straight to the desktop with no account.
  - **Owner Logon…** closes the entrance the same way, then starts the real authentication flow below (the Desk Editor sign-in). Choosing it grants nothing by itself: no editing or publishing until the Worker verifies the owner. It stays separate from the ChatRoom persona in `useIdentity.js` for now.
  - Both buttons run the existing entry path: set `jiku-entered`, dispatch `jiku-entered`, start the media player's current BGM (`useMusicPlayer.js`) on entry, and leave saved desktop layout untouched. Add EN/FR labels under `entrance` in `portfolioText.js`. Esc still never skips the dialog.
  - Remove **Start → Admin Login** once Owner Logon works; the entrance is the only owner entry point.
- Owner Logon launches real owner sign-in. Prefer managed identity (e.g. Cloudflare Access on a protected admin origin) over building passwords. The Worker must verify the identity token and allowlisted owner on **every** private read/write. Use a provider-managed secure session, not a localStorage admin flag. The entrance's `useIdentity.js` owner persona is not authorization. Include sign-out, expiry, CSRF/origin protection and tests for unauthorized requests.
- Separate public read endpoints (published material only) from protected draft/editor endpoints. Model a note with a stable ID, body, optional title/link, status and publication timestamp; a fact with text and a scheduled calendar date. Use text or safely rendered Markdown, not arbitrary HTML or executable site edits. Only allow safe links and explicitly supported internal app targets.
- Done when: a visitor cannot read drafts or change anything, even by calling the API directly; an authenticated owner can publish; a second browser sees the publication without a rebuild. Entrance: Enter on open enters as Guest; Owner Logon… without completing sign-in leaves the visitor with guest access only; music starts after either button; a saved layout survives both paths; labels switch EN/FR.

## 3. Build Desk Notes (`Bulletin.exe`)

**Purpose:** whatever Danial feels like writing. Not a changelog, not a second Hobbies shelf. A single sentence counts. Example: “spent more time picking a wallpaper than actually doing anything on my desktop today.” That should look finished with no title, image, tags or link.

- **Start → Desk Notes**. Reuse `src/components/AppWindow.vue`, current theme tokens and the tab pattern in `src/views/DiaryView.vue`. Folded-note icon with one sakura petal; mint bevel and forest title bar in the default theme. No extra floating card inside the window.
- **Latest note:** a single inset white page. “A note from Danial” and a localized date above the body. Pixel lettering for chrome, readable body font for prose. Optional link at the end: visit a find or open the exact Jiku OS app mentioned. Keep an untitled one-liner compact; wrap long links and let multi-paragraph entries scroll.
- **Past notes:** newest first, grouped by month; title or first line as the selectable label. On a phone, use the whole window for the selected note and provide Back to list. Translate controls EN/FR; keep personal writing in the language it was written in. Empty archive: “Nothing on the desk yet.” Network failure: retry, not a false empty state.
- Prototype with a one-liner, a long diary entry and an untitled link post before wiring live data. Verify keyboard navigation, focus, small screens and alternate themes.

## 4. Write and publish directly on the site

- After verified sign-in, open **Desk Editor** with Notes and Daily facts sections. Notes: New → write → Preview in the actual reader layout → Save draft or Publish. Edit or unpublish later. Facts: enter text, choose date, preview, publish; flag a date already in use instead of silently replacing it.
- Avoid a generic CMS: the body is the only required writing field for a note. No required category, cover image or French translation. Keep unfinished text when a save fails or login expires. Confirm unpublishing. Never show a success message before the server confirms the change.

## 5. Let the desktop deliver both popups politely

- After the entrance closes, auto-open **only the latest unseen published note** in a normal, non-blocking window. Remember its stable ID when actually shown, even if the visitor refreshes without closing. Editing a typo must not announce it again. Offer “Show me new notes when I visit.” Manual access via Start always works.
- **Fun Fact of the Day** is a separate small accessory, not a tab in Desk Notes. Show one owner-published fact for the day, with a Close button and its own auto-show preference. Pick a publishing timezone with Danial; use that day consistently for scheduling and deduplication. No scheduled fact → no popup.
- One startup popup per visit. If both qualify, Desk Notes wins; leave the fact available from Start and eligible next visit that day. Never interrupt login or writing. Store shown IDs/dates and opt-outs per browser; no global read receipts.
- Done when: test both due, refresh, dismissal, both opt-outs, next fact date, missing fact, and manual reopening. Verify focus returns sensibly and background errors never block the desktop.

## Rollout

1. Ship and test layout persistence on its own.
2. Review Desk Notes visually with fixture posts while testing auth/storage in a private preview.
3. Convert the entrance into the logon dialog and point Owner Logon… at the sign-in flow. Connect the reader and editor; publish a test note and fact from the site and verify in a separate visitor browser.
4. Enable auto-show last. Run the production build and check EN/FR, mobile, keyboard use and anonymous/owner flows before deploying.

**Scope for v1:** edit notes and facts, not arbitrary page layouts or source code. No visitor accounts, cloud layout sync, comments, likes or analytics required.