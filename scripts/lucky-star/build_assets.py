"""
Build the Lucky Star desktop-companion assets for the website.

Reads ONLY the extracted inspection copies (never the installed accessories):
    python -I scripts/lucky-star/build_assets.py <inspection-dir> <output-dir>

    <inspection-dir>  e.g. %LOCALAPPDATA%/LuckyStarWebInspection
    <output-dir>      public/lucky-star

Needs Pillow 10+ (with WebP support).

What it does, per asset:
  * wallpaper      : re-encode the 1280x1024 JPEG as WebP (full size + a 640px copy). No resizing
                     beyond the half-size copy, so the 5:4 aspect ratio is untouched.
  * clock face     : magenta (207,0,205) colour key -> alpha (exact, or within 30 RGB units).
                     Anti-aliased edge pixels are un-mixed against nearby solid colours or the
                     outline ink instead of being deleted (prevents a pink halo).
  * clock hands    : pure black (0,0,0) key -> alpha. Pivots were fitted against a screenshot of
                     the running accessory (see PIVOTS below).
  * clock digits   : white glyphs on black -> white with alpha = luminance.
  * calendar skins : six 300x300 skins cut from the 600x900 sheet. Only the white area OUTSIDE the
                     blue frame (flood-filled from the image border) becomes transparent; white
                     artwork inside the frame is never matched. Edge pixels are un-mixed.
  * calendar digits: numbers.gif gray (161,159,159) key, black glyphs un-mixed to black+alpha;
                     day_numbers.gif exact (201,201,201) key, white halos kept with partial alpha.
  * dancer         : the main SWF holds 160 DefineBitsJPEG3 frames (JPEG + zlib alpha), shown by
                     one 178-frame sprite at 15 fps. Frames are decoded exactly (real alpha, no
                     colour keying), trimmed, scaled and packed into one atlas + JSON timeline.

Excluded on purpose: ls_calender-cng_pic.jpg (unrelated Fate/stay night screenshots),
dancer-0.png (mProjector "unregistered version" banner), the helper SWFs, every EXE.
"""

import io
import json
import struct
import sys
import zlib
from collections import deque
from pathlib import Path

from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)


# ---------------------------------------------------------------------------
# Colour-key helpers
# ---------------------------------------------------------------------------

def unmix_edges(img, transparent, ring=2):
    """Soften the edge of a keyed region without eating the artwork.

    `transparent` is a set of (x, y) already removed. For opaque pixels within `ring`
    pixels of it, estimate how much key colour leaked in: project the pixel onto the
    line between the key colour and its nearest solid (non-edge) neighbour.
    """
    w, h = img.size
    px = img.load()
    key = img.info["key"]

    # Distance (in pixels) from the transparent region, up to `ring`.
    dist = {}
    frontier = deque((x, y) for (x, y) in transparent)
    seen = set(transparent)
    for p in transparent:
        dist[p] = 0
    while frontier:
        x, y = frontier.popleft()
        d = dist[(x, y)]
        if d >= ring:
            continue
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen:
                seen.add((nx, ny))
                dist[(nx, ny)] = d + 1
                frontier.append((nx, ny))

    edge = [p for p, d in dist.items() if d > 0]
    edge_set = set(edge)

    def candidates(x, y):
        """Solid colours near the pixel, plus the artwork's dark outline ink.

        Edge pixels are often key blended with an outline that is cut off at the
        sprite border, so the nearest solid neighbour alone is not always right.
        """
        found = [(30, 30, 30), (80, 80, 80), (128, 128, 128)]
        for r in range(1, 5):
            for dx in range(-r, r + 1):
                for dy in range(-r, r + 1):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in edge_set and (nx, ny) not in transparent:
                        found.append(px[nx, ny][:3])
            if len(found) > 6:
                break
        return found

    for x, y in edge:
        c = px[x, y][:3]
        ck = [c[i] - key[i] for i in range(3)]
        best = None
        for f in candidates(x, y):
            fk = [f[i] - key[i] for i in range(3)]
            denom = sum(v * v for v in fk)
            if denom == 0:
                continue
            a = max(0.0, min(1.0, sum(ck[i] * fk[i] for i in range(3)) / denom))
            resid = sum((ck[i] - a * fk[i]) ** 2 for i in range(3)) ** 0.5
            if best is None or resid < best[0]:
                best = (resid, a)
        if best is None:
            continue
        resid, a = best
        # Only treat it as contaminated if it really sits on a key-to-colour line.
        if resid > 45 or a > 0.97:
            continue
        if a < 0.04:
            px[x, y] = (0, 0, 0, 0)
            continue
        fg = tuple(max(0, min(255, round((c[i] - (1 - a) * key[i]) / a))) for i in range(3))
        px[x, y] = fg + (round(a * 255),)


def key_connected(img, is_key, seeds):
    """Flood fill from `seeds` through pixels where is_key(rgb) is true. Returns the set."""
    w, h = img.size
    px = img.load()
    out = set()
    q = deque(s for s in seeds if is_key(px[s][:3]))
    out.update(q)
    while q:
        x, y = q.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in out and is_key(px[nx, ny][:3]):
                out.add((nx, ny))
                q.append((nx, ny))
    return out


def border(w, h):
    return [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + \
           [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]


# ---------------------------------------------------------------------------
# Wallpaper
# ---------------------------------------------------------------------------

wall = Image.open(SRC / "desktop-wallpaper.jpg").convert("RGB")
assert wall.size == (1280, 1024)
wall.save(OUT / "wallpaper-1280.webp", quality=84, method=6)
wall.resize((640, 512), Image.LANCZOS).save(OUT / "wallpaper-640.webp", quality=84, method=6)

# ---------------------------------------------------------------------------
# Clock
# ---------------------------------------------------------------------------

MAGENTA = (207, 0, 205)
face = Image.open(SRC / "konataclock-konataclock.bmp").convert("RGBA")
face.info["key"] = MAGENTA
fpx = face.load()
# Exact key, plus pixels within 30 RGB units of it: those are key colour left inside
# hair gaps by the original anti-aliasing (the artwork itself has no colour that close).
near_key = lambda c: sum((c[i] - MAGENTA[i]) ** 2 for i in range(3)) <= 30 ** 2
keyed = {(x, y) for x in range(face.width) for y in range(face.height) if near_key(fpx[x, y][:3])}
for p in keyed:
    fpx[p] = (0, 0, 0, 0)
unmix_edges(face, keyed, ring=3)
face.save(OUT / "clock-face.png", optimize=True)

hands = Image.open(SRC / "konataclock-hands.gif").convert("RGBA")
hpx = hands.load()
for y in range(hands.height):
    for x in range(hands.width):
        if hpx[x, y][:3] == (0, 0, 0):
            hpx[x, y] = (0, 0, 0, 0)
# Columns of 10px: hour, hour shadow, minute, minute shadow, second, second shadow.
# Only rows 20-120 contain pixels; keep the sheet offset so pivots stay in sheet coordinates.
hands.crop((0, 20, 60, 120)).save(OUT / "clock-hands.png", optimize=True)

ct2 = Image.open(SRC / "konataclock-clockct2.gif").convert("L")
glyphs = ct2.crop((0, 215, 200, 260))
white = Image.new("RGBA", glyphs.size, (255, 255, 255, 0))
white.putalpha(glyphs)
white.save(OUT / "clock-digits.png", optimize=True)

# ---------------------------------------------------------------------------
# Calendar
# ---------------------------------------------------------------------------

sheet = Image.open(SRC / "ls_calender-clockbase.jpg").convert("RGB")
near_white = lambda c: min(c) >= 222
for i in range(6):
    col, row = i % 2, i // 2
    skin = sheet.crop((col * 300, row * 300, col * 300 + 300, row * 300 + 300)).convert("RGBA")
    skin.info["key"] = (255, 255, 255)
    outside = key_connected(skin, near_white, border(300, 300))
    spx = skin.load()
    for p in outside:
        spx[p] = (0, 0, 0, 0)
    unmix_edges(skin, outside, ring=2)
    skin.save(OUT / f"calendar-skin-{i + 1}.webp", quality=88, method=6)

# Month/year digits: black glyphs anti-aliased onto gray 161.
nums = Image.open(SRC / "ls_calender-numbers.gif").convert("RGBA")
npx = nums.load()
for y in range(nums.height):
    for x in range(nums.width):
        r, g, b, _ = npx[x, y]
        if (r, g, b) == (161, 159, 159):
            npx[x, y] = (0, 0, 0, 0)
        elif max(r, g, b) - min(r, g, b) < 6:
            a = max(0, min(255, round(255 * (1 - r / 161))))
            npx[x, y] = (0, 0, 0, a)
nums.crop((0, 0, 300, 60)).save(OUT / "calendar-numbers.png", optimize=True)

# Day digits: 15x22 cells; rows = weekday (black), Saturday (blue), Sunday (red).
# The last 2 columns and 2 rows of every cell are solid white separators in the sheet,
# not part of the glyph halo, so they are cleared too.
days = Image.open(SRC / "ls_calender-day_numbers.gif").convert("RGBA")
dpx = days.load()
for y in range(days.height):
    for x in range(days.width):
        r, g, b, _ = dpx[x, y]
        if x % 15 in (13, 14) or y % 22 in (20, 21):
            dpx[x, y] = (0, 0, 0, 0)
        elif (r, g, b) == (201, 201, 201):
            dpx[x, y] = (0, 0, 0, 0)
        elif max(r, g, b) - min(r, g, b) < 6 and r > 201:
            dpx[x, y] = (255, 255, 255, round(255 * (r - 201) / 54))
days.save(OUT / "calendar-days.png", optimize=True)

# ---------------------------------------------------------------------------
# Dancer: decode DefineBitsJPEG3 frames from the main SWF
# ---------------------------------------------------------------------------

raw = (SRC / "kona_dancer.swf").read_bytes()
assert raw[:3] == b"CWS"
data = raw[:8] + zlib.decompress(raw[8:])
nbits = data[8] >> 3
pos = 8 + (5 + nbits * 4 + 7) // 8 + 4


def tags(buf, p, end):
    while p < end:
        cl = struct.unpack_from("<H", buf, p)[0]
        p += 2
        code, ln = cl >> 6, cl & 0x3F
        if ln == 0x3F:
            ln = struct.unpack_from("<I", buf, p)[0]
            p += 4
        yield code, buf[p:p + ln]
        p += ln
        if code == 0:
            break


bitmaps, shape_to_bitmap, sprite = {}, {}, None
for code, body in tags(data, pos, len(data)):
    if code == 35:  # DefineBitsJPEG3
        cid, off = struct.unpack_from("<HI", body, 0)
        jpg = body[6:6 + off]
        if jpg[:4] == b"\xff\xd9\xff\xd8":
            jpg = jpg[4:]
        im = Image.open(io.BytesIO(jpg)).convert("RGB")
        im.putalpha(Image.frombytes("L", im.size, zlib.decompress(body[6 + off:])))
        bitmaps[cid] = im
    elif code == 2:  # DefineShape: each is a full-stage rectangle filled with one bitmap
        cid = struct.unpack_from("<H", body, 0)[0]
        shape_to_bitmap[cid] = cid - 1
    elif code == 39:
        sprite = body

# Timeline: one PlaceObject2 per frame at depth 1, identity matrix (verified during inspection).
order = []
current = None
for code, body in tags(sprite, 4, len(sprite)):
    if code == 26:
        flags = body[0]
        if flags & 0x02:
            current = struct.unpack_from("<H", body, 3)[0]
    elif code == 1:
        order.append(shape_to_bitmap[current])

SCALE = 0.6
STAGE = (500, 300)
unique = sorted(set(order))
union = None
boxes = {}
for cid in unique:
    bb = bitmaps[cid].getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox()
    boxes[cid] = bb
    union = bb if union is None else (min(union[0], bb[0]), min(union[1], bb[1]), max(union[2], bb[2]), max(union[3], bb[3]))

# Pack trimmed frames into a fixed-width atlas, shelf by shelf.
ATLAS_W = 2048
frames_meta, placed = {}, []
x = y = shelf = 0
scaled = {}
for cid in unique:
    l, t, r, b = boxes[cid]
    im = bitmaps[cid].crop(boxes[cid])
    sw, sh = max(1, round((r - l) * SCALE)), max(1, round((b - t) * SCALE))
    im = im.resize((sw, sh), Image.LANCZOS)
    if x + sw > ATLAS_W:
        x, y, shelf = 0, y + shelf + 1, 0
    placed.append((im, x, y))
    frames_meta[cid] = [x, y, sw, sh, round((l - union[0]) * SCALE), round((t - union[1]) * SCALE)]
    x += sw + 1
    shelf = max(shelf, sh)
atlas = Image.new("RGBA", (ATLAS_W, y + shelf), (0, 0, 0, 0))
for im, ax, ay in placed:
    atlas.alpha_composite(im, (ax, ay))
atlas.save(OUT / "dancer-atlas.webp", quality=82, method=6)

index_of = {cid: i for i, cid in enumerate(unique)}
meta = {
    "fps": 15,
    "width": round((union[2] - union[0]) * SCALE),
    "height": round((union[3] - union[1]) * SCALE),
    "frames": [frames_meta[cid] for cid in unique],  # [x, y, w, h, offsetX, offsetY]
    "sequence": [index_of[cid] for cid in order],
}
(OUT / "dancer.json").write_text(json.dumps(meta, separators=(",", ":")))

for f in sorted(OUT.iterdir()):
    print(f"{f.name:28s} {f.stat().st_size / 1024:8.1f} KB")
print("dancer", meta["width"], "x", meta["height"], "frames", len(unique), "sequence", len(order), "atlas", atlas.size)
