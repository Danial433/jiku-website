# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: people from online communities (manga, visual novel, retro and personal web fans) who come across the site and look around. They aren't trying to get a task done. They're exploring someone's corner of the internet: reading about the owner's hobbies, trying the experiments, and talking to the ChatRoom characters.

Secondary (not the design target): the owner, Danial, uses the site as a learning sandbox and enters through the owner identity. Recruiters and classmates may visit, but the site isn't built around them.

## Product Purpose

Jiku Website is Danial's personal space on the internet. It combines a light portfolio, hobbies and diary content, live manga tracking, an AI character ChatRoom, and small web experiments. A visit succeeds when the visitor leaves with a real sense of who Danial is. The projects are one part of that picture, not the headline.

## Positioning

The site is a person, not a résumé. Neighbouring developer portfolios can't truthfully copy what's here: original roleplay characters (Shizuku, Rinka, Archivist, Terminal) who notice whether you're a visitor or the site's owner, a live AniList manga shelf, an entrance ritual with music, and retro-web artifacts like blinkies.

## Operating Context

- Visitors first pass through a site-wide entrance overlay (visitor or owner). Entering starts background music at 5% volume (`0.05`), and the visitor can switch it off; that choice is remembered.
- Main routes: Home (`/`), Hobbies/Diary (`/hobbies`), ChatRoom (`/chatroom`), all inside a persistent `DefaultLayout`.
- Bilingual: English and French throughout.
- Visitors arrive on both desktop and mobile.

## Capabilities and Constraints

- Stack: Vue 3, Vite, Tailwind CSS, Vue Router, Iconify. Hosted on GitHub Pages behind Cloudflare DNS. The backend is a Cloudflare Worker (`api.jikulabs.xyz`) calling the OpenAI Responses API.
- ChatRoom: four characters with IDs that must stay in sync with the Worker, AI-generated opening scenes, short-term history, and Markdown rendering of untrusted AI output (it must stay XSS-safe).
- Identity: the visitor and owner roles change how characters behave. This is roleplay flavour, not secure authorization.
- Diary page: hobby cards, a "Currently Into" section, a blinkies gallery (88×31, pixelated), and an AniList collection with stats computed from the full fetched list, refresh, and Show More.
- Sakura particles are lazy-loaded; don't reintroduce global particle imports.
- Preserve existing animations, translations, and theme classes (`bg-background`, `bg-secondary`, `text-primary`, `border-secondary`).
- Undecided or planned, not built yet: hobby-inspiration section, favourites shelf, diary notes, ChatRoom memory stages, a Hugging Face provider, rate limiting, and stronger owner authentication.

## Brand Commitments

- Name: Jiku Website / Jiku Labs.
- Personal, cozy, slightly experimental, retro-internet spirit. It must never become a generic corporate portfolio.
- Visual direction: a playful "Sakura Windows 95" retro-OS. The site reads like a cozy desktop: crisp beveled windows, real title bars, sunken fields, and a taskbar. It is drawn in the existing mint/forest and sakura-pink identity, not Microsoft grey. This replaces the earlier soft frosted-glass look. (Visual specifics are recorded by DESIGN.md, not here.)
- Sakura particles, blinkies, playful copy, background music, and the interactive ChatRoom characters stay part of the identity. The retro-OS frame is a stage for them, not a replacement.
- The theme is an homage to the era, not a copy: no Microsoft logos, Windows branding, or copied system artwork.
- Character names are final: Shizuku (never Murasame) and Rinka (never Mako).
- Bilingual voice (EN/FR) with playful labels such as "Hobbies.exe".

## Evidence on Hand

- Real projects in `src/translations/portfolioText.js`: Jiku Labs, Thales_WEB / SAE_Thales17, LoRaFireGuard, Mini Assistant Santé.
- Live AniList data for user `Jikue` (https://anilist.co/user/Jikue).
- Assets: `public/blinkies/` (9), `public/avatar.png`, `public/danial.jpg`, `public/sakura.svg`, `public/audio/site-theme.mp3`.
- Don't invent favourite titles, personal opinions, hobby-to-project links, or testimonials. Confirm them with Danial before publishing.

## Product Principles

1. **Personality over pitch.** Every addition should tell visitors something true about Danial. Skills show through the work instead of being sold.
2. **Invite play.** The site rewards curiosity: experiments, characters, and small interactive details are the point, not extras.
3. **Grow, don't rebuild.** Extend what works incrementally and keep existing features, animations, and translations.
4. **Honest content.** Real data and confirmed facts only. Planned features are never shown as finished.
5. **Safe by default.** Keep secrets server-side and treat AI output and client-supplied context as untrusted.

## Accessibility & Inclusion

Reasonable baseline, with one hard rule: all text meets at least 4.5:1 contrast against its surface (3:1 for large text and essential UI glyphs such as window controls). Dark forest text on light mint/silver surfaces, white text only on deep forest title bars, and never mint-on-mint. Beyond that: usable keyboard navigation with visible focus, honouring `prefers-reduced-motion` for decorative animation (particles, hover motion) without removing the animations, music that never starts without user interaction and is easy to turn off, and full EN/FR parity.
