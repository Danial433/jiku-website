# My Computer and the Lucky Star BOX

Session: 2026-12-08. Proposed roadmap, not shipped. Goal: make the portfolio feel like exploring Danial’s own PC, while keeping direct routes for visitors looking for his work.

## First playable slice

1. Open **My Computer** to two virtual drives. These are curated site content, never the visitor’s filesystem.
2. **JIKU (C:)** contains `START HERE.TXT` (opens Home), `My Projects` (reuse the existing projects window), and `My Pictures`. Give My Computer a small “Start here” cue. Keep Home in Start and Projects accessible directly.
3. **Lucky Star BOX (D:)** opens a disc directory. Start with **Konata Sticky Notes**: launch it from the disc, type a note, close it, reopen it after reload and recover the text locally. Don’t automatically launch every accessory.
4. Check the route on desktop and phone, in EN/FR, with touch and keyboard. A first-time visitor should find Home without instructions and get back from a folder without losing their place.

## Collection checklist

Local reference (not a deployment source): `C:\Program Files (x86)\らき☆すた おきらくBOX\こなた編\デスクトップアクセサリ`. Parent install includes the Konata edition ISO. Inventory from installed filenames, not a behavior test. Confirm labels, controls and rules before recreating each accessory.

| State | Original | Browser counterpart |
|---|---|---|
| Existing | `konataclock.exe`, `ls_calender.exe` | Analog clock and six-skin calendar; expose existing controls from the disc |
| First | `ls-fusenkn.exe` | Sticky notes |
| Next | `ls-15.exe` | 15-puzzle |
| Later | `ls-dclockkn.exe`, `ls_timerkn.exe`, `ls-calcak.exe` | Digital clock, timer, calculator |
| Later | `ls-launcher.exe`, `ls-photokn.exe`, `ls-musicplayerkn.exe` | Launcher, photo viewer, music player |
| Later | `ls-block.exe`, `ls-numbers.exe`, `ls-renda.exe` | Block, numbers and rapid-tap games (rules to verify) |
| Later | `らき☆すたタイピング１.exe`, `らき☆すたタイピング３.exe` | Two typing games |

Additional media: 15 wallpaper designs in two sizes, two screensaver files and ten MP3s. Try a wallpaper picker alongside the puzzle; music should be opt-in. The existing dancer is separate from the 15 programs. Do not ship the ISO, native programs or uncleared art/audio; use local inspection copies for reference and confirm redistribution rights or substitute original assets before public deployment.

## Optional portfolio extras

- **Shareware Sampler (`SHOWCASE.EXE`)**: a separate Jiku project showcase, not an original Lucky Star accessory. Open it deliberately, show one real project screenshot and a period-style headline, with Launch project / Next demo / Eject. No automatic ad on arrival.
- **Start → Accessories → Pixel Paint**: 16 colors, pencil, eraser, portrait stamp and PNG export. Keep general OS toys separate from the disc collection.

Next implementation handoff: build the Explorer-to-Sticky-Notes route before expanding the catalog. Don’t display dead executable icons as if they were playable.
