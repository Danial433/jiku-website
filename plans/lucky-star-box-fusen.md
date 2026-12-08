# Lucky Star BOX: Sticky Notes (ls-fusenkn.exe) — reference and recreation

Session 2026-12-08. Source of truth: the installed original,
`C:\Program Files (x86)\らき☆すた おきらくBOX\こなた編\デスクトップアクセサリ\ls-fusenkn.exe`.
All extraction and captures stay local in `%LOCALAPPDATA%\LuckyStarWebInspection\fusen*`.
Browser recreation: `src/components/accessories/KonataFusen.vue` (art in `public/lucky-star-box/fusen/`, published with permission).

## How the original was inspected

- HSP 3.01 runtime with a `DPMX` archive appended at 0x25000: `konatabase.jpg` (300×100, plain) and
  `start.ax` (encrypted, key 263916812). Decrypted by known plaintext (`HSP3` magic):
  `p[i] = ((c[i] − 22) ^ 74) + p[i−1]`. Header checks out (version 0x0301, size 3098).
- Bytecode dumped to tokens (local `fusen/script.txt`, 143 lines); strings decoded as cp932.
- A copy was run from `fusen-run\` with a seeded `fusen.ini`, captured at 100% DPI with
  `CopyFromScreen`, driven with real mouse input, and closed with its own ×.

## Original behaviour (verified)

| Area | Original |
|---|---|
| Window | `bgscr` popup, 300×100, style `0x96000000`, no tool-window flag: it has a taskbar button titled らき☆すた 簡易付箋紙こなた |
| Region | `CreateRoundRectRgn(0,0,300,100,1,1)`: visible x 0–298, y 0–98, minus (298,0) and (298,98); the rest shows the desktop |
| Position | first run centred (`screen/2 − 150`, `screen/2 − 50`); then `fusen.ini` x, y if x < screenW, y < screenH, x > −300, y > −100 |
| Mouse-down | × at x 281–299, y 1–19: save, exit. 書込む at x 187–229, y 1–19: edit window. Elsewhere: drag (`WM_NCLBUTTONDOWN`/`HTCAPTION`), save on release. Right button ignored |
| Text | MS Gothic 12px bitmap, black, no antialiasing; lines at (10, 20 + 15n); `strmid` 30 **bytes** per line, max 5 lines. A double-byte character split at byte 30 loses its lead byte; its trail byte starts the next line as a one-byte character (あ…そ → line 2 starts with ｻ) |
| Edit window | `screen 5`, 300×150 client, caption with icon and **empty title**, minimize, greyed maximize, close. Opens at the note's position. White client. Bold MS Gothic 10px "70文字を超えた分は入力されません" at (10,5); single-line input 200×80 at (10,20), 200-byte limit, caret at start; buttons 64×24 キャンセル (10,100), 書込む (10,124) |
| 書込む (edit) | keep first 140 bytes, hide window, redraw text. **Not saved** until drag or close |
| キャンセル | hide window, redraw old text |
| Edit window × | **crashes**: "Microsoft Visual C++ Runtime Library — Runtime Error!"; exits without saving |
| fusen.ini | three lines: x, y, text (cp932) |

## Recreation: matches

Pixel-identical inside the region for normal text and the byte-split case (0 differing pixels);
same line breaks, 140-byte truncation, 200-byte input limit, hotspots, drag, save points, centring
rule, taskbar title and icon.

## Deliberate deviations

1. 書込む also saves (owner's choice), so a reload keeps the text.
2. Edit window × cancels instead of crashing.
3. Edit window frame, buttons and input bevel use Jiku OS's window chrome, as the original takes the
   system's (captured here: Windows 11 with a pink theme). Its minimize/maximize are shown only.
4. The edit window has no taskbar button of its own (the original's has one, with an empty title).
5. Hot buttons are keyboard-focusable (invisible until focused); the original has no keyboard access.
6. Storage: `localStorage` `jiku-fusen` `{ x, y, text }` instead of `fusen.ini`.

## Open question

- Input/button font: on Japanese Windows (the original's target) HSP objects use MS UI Gothic; on
  this PC they fall back to a proportional system font (see capture). Recreation uses MS UI Gothic.

Comparison sheet (local, contains original art):
`%LOCALAPPDATA%\LuckyStarWebInspection\fusen-run\comparison-fusen.png`.
