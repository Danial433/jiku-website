# Lucky Star BOX: typing games and music player — reference and recreation

Session 2026-12-08. Sources: the installed originals in
`C:\Program Files (x86)\らき☆すた おきらくBOX\こなた編\デスクトップアクセサリ`:
`らき☆すたタイピング１.exe`, `らき☆すたタイピング３.exe`, `ls-musicplayerkn.exe`.
Extraction, decompiled scripts and captures stay local in `%LOCALAPPDATA%\LuckyStarWebInspection\`
(`typing1`, `typing3`, `musicplayer`, `*-run`). Comparison sheet (contains original art):
`%LOCALAPPDATA%\LuckyStarWebInspection\comparison-typing-player.png`.

Recreations: `src/components/accessories/LuckyTyping.vue` (both games),
`src/components/accessories/KonataPlayer.vue`, music state in `src/composables/useMusicPlayer.js`,
shared window behaviour in `src/composables/useAccessoryWindow.js`. Art, sounds and music are in
`public/lucky-star-box/`, published with the owner's permission (`src/data/luckyStarBox.js`).

## How they were inspected

HSP 3 programs with a DPMX archive at 0x25000; `start.ax` decrypted by known plaintext and dumped
to tokens. Copies were then run from the local folders (owner approved), captured at 100% DPI,
driven with real mouse and keyboard input, and closed through their own ×.

## Typing game (タイピング１ and ３)

The two programs are byte-identical apart from the art: Konata (`konatabase.jpg`/`konatamask.bmp`)
in 1, Minami (`minamibase.jpg`/`minamimask.bmp`) in 3. Both sit in one folder, so they share
`typing.ini`.

| Area | Original (verified) |
|---|---|
| Window | `bgscr` 400×220, title らき☆すた　ミニタイピングゲーム; region = every non-black mask pixel. First run at screen centre −(160, 100); `typing.ini` x, y used if x < W, y < H, x > −320, y > −200 |
| Mouse | every left press starts a window drag (WM_NCLBUTTONDOWN/HTCAPTION); on release, the button under the pointer (as sampled by the 30 ms loop) acts; `push56.wav` |
| Title | three white bold 10px lines; best time in (255,200,100) if any; START (239,194), × (375,0) with hover sprites from `item.gif` |
| Input choice | left (30,90) カナ入力, right (170,90) ローマ字; START here also starts, in ローマ字 |
| Keyboard | 140 ms pause, 7-step slide; picture rows 73–146 shown at (7,132); the key last pressed shows lit until the question ends |
| Questions | 7 in a row from a random entry of `dwords.txt` (40 × Japanese / romaji / kana-for-kana-keys); `cursor07.wav` each |
| Keys | read as the plain character the key gives on the active layout: letters upper case, Shift/Caps ignored. Romaji: must equal the next romaji byte. Kana: the key's kana (JIS kana layout) must equal the next 2 bytes; `\` counts for ロ or ー. Right: typed part redrawn red, `on03.wav`. Wrong: `pi41.wav`, nothing else |
| On a US layout (tested) | `, - ; \ [` work as their characters; `'` (JIS `:` position) ignored; ゛ ケ ヘ unreachable in kana mode |
| Time | one budget of 2000 loop turns for all 7 questions; measured 64 s idle. Bar 70–220 × 95–100, red part 150·budget/2000 |
| Score | whole-second boundaries passed while typing (first turn counts 1); lower is better |
| Results | clear: " N 秒でゲームクリアです。", ハイスコアです！ when best; game over: ゲームオーバー！ text set |
| Quirk | "残り問題数：あと N問" is redrawn each question without clearing: the digits pile up (captured) |
| Save | x, y, best only when closed with × |

### Deviations

1. Keys are read by **position on a JIS keyboard** (`KeyboardEvent.code`), not by the active layout's
   character: on Japanese keyboards that is what the original gets; on US keyboards ゛ ケ ヘ become
   reachable (the original cannot type them there). ー and ロ need the ¥ or ろ key, which only JIS
   keyboards have, so kana prompts with ー cannot be finished on a US keyboard.
2. Position and best time also save on drag end and on a new best (a closed tab never "closes").
3. `words.txt` override is not offered (no local folder in a browser).
4. Text is drawn by the browser canvas: same font, size, weight and positions, smoother glyph edges
   than GDI.
5. Invisible keyboard-focusable buttons over START, × and the input buttons; a screen-reader line
   carries the prompt and results.
6. Phones: needs a hardware keyboard (there is no input field to raise the on-screen keyboard). The
   400 px window is wider than a 390 px screen and opens 45 px over the edge, as the original's
   centring rule places it; it can be dragged.

## Music player (ls-musicplayerkn.exe)

| Area | Original (verified) |
|---|---|
| Window | `bgscr` 300×136, CreateRoundRectRgn(0,0,300,136,15,15); title らき☆すた ミュージックプレイヤーこなた; first run centre −(150, 65); `mplayer.ini` x, y |
| Display | らき☆すた　萌えドリル bold 10px (250,50,0) at (140,24); track title 10px at (140,40); track number teal digits at 155/175; time m ss orange at 210/235/255 |
| Buttons | mouse-down: ⏮ 149–175, ▶ 180–206, ■ 211–237, ⏭ 242–268 (y 97–123); pressed art for one frame; anywhere else drags and saves |
| Play | restarts the current track from 0 |
| Stop | stops; the time stays |
| ⏮/⏭ | change track; restart only if playing; time not reset when stopped (captured: 01, 0:01) |
| Tracks | 10 bundled mp3s, 萌えドリルBGM01–10, fixed lengths 100 61 27 96 112 82 101 99 94 95 s (+5); then next track; after 10 it stops |
| × | saves position, exits (music stops) |

### Deviations

1. × closes the window but the music keeps playing (owner's requirement); reopen from D: or the
   taskbar tray to see the same track and time.
2. One site-wide audio element (`useMusicPlayer.js`); no autoplay. Volume stays at the site's quiet
   0.05 (the original has no volume control and plays at full system volume).
3. A missing or unplayable track stops playback and shows "Can't play track" / "Lecture impossible"
   in the title line (the original has no error display).
4. Track and time are not remembered between visits (as the original).
5. Invisible keyboard-focusable buttons and a screen-reader status line.
