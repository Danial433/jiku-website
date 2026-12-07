"""Blocks the project icons on a grid, then writes pixel-art-studio sources.
Fills first, then a plum outline around each silhouette (4-neighbour), then
details drawn on top. Hand fixes go in the FIX tables at the end."""
import json

PALETTE = {
  "o": "#3d1838",  # plum outline (Home's mug and interest icons)
  "W": "#ffffff",  # white / highlight
  "P": "#f2b3cf",  # blush
  "s": "#e0569a",  # rose
  "h": "#d23a7e",  # deep rose
  "L": "#f7e6f0",  # pale blush (glass, window content)
  "d": "#2c1530",  # dark screen / lens
  "g": "#b2db7a",  # moss light
  "G": "#7cb257",  # moss base (PCB)
  "M": "#4f8547",  # moss shade
  "Y": "#ffd36e",  # flame light
  "A": "#f29a38",  # amber
  "R": "#d9503a",  # ember
  "c": "#7a4330",  # brown (cable)
  "K": "#ecc9da",  # blush shade
}

class Canvas:
    def __init__(self, n):
        self.n = n
        self.px = [["."] * n for _ in range(n)]
    def set(self, x, y, c):
        if 0 <= x < self.n and 0 <= y < self.n: self.px[y][x] = c
    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): self.set(x, y, c)
    def disc(self, cx, cy, r, c):
        for y in range(self.n):
            for x in range(self.n):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r: self.set(x, y, c)
    def stamp(self, x0, y0, rows):
        for dy, row in enumerate(rows):
            for dx, ch in enumerate(row):
                if ch != " ": self.set(x0 + dx, y0 + dy, ch)
    def outline(self):
        filled = {(x, y) for y in range(self.n) for x in range(self.n) if self.px[y][x] != "."}
        for x, y in list(filled): pass
        edge = set()
        for y in range(self.n):
            for x in range(self.n):
                if self.px[y][x] == "." and any((x + dx, y + dy) in filled for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                    edge.add((x, y))
        for x, y in edge: self.px[y][x] = "o"
    def rows(self):
        return ["".join(r) for r in self.px]

STAR_11 = [
  "     s     ",
  "    sPs    ",
  "    sss    ",
  "sssssssssss",
  " sPsssssss ",
  "  sssssss  ",
  "  sssssss  ",
  " ssss ssss ",
  " sss   sss ",
  " s       s ",
]
STAR_5 = [
  "  s  ",
  " sPs ",
  "sssss",
  " sss ",
  "  s  ",
]
FLAME_32 = [
  "     A    ",
  "    AA    ",
  "    AAA   ",
  "   AAAA   ",
  "   AAAAA  ",
  "  AAAYAA  ",
  "  AAYYAAA ",
  " AAAYYYAA ",
  " AAYYYYAA ",
  "RAAYYWYYAA",
  "RAAYYYYYAA",
  "RRAAYYYAAA",
  " RRAAAAAR ",
  "  RRRRRR  ",
]
FLAME_16 = [
  "  A  ",
  " AA  ",
  " AYA ",
  "AYYAA",
  "RAYAR",
  " RRR ",
]

def jiku32():
    c = Canvas(32)
    c.rect(2, 4, 29, 27, "L")            # window body
    c.rect(2, 4, 29, 8, "h")             # title bar
    c.rect(3, 5, 28, 5, "s")             # title highlight
    c.outline()
    c.rect(2, 9, 29, 9, "o")             # title separator
    for x in (4, 7, 10): c.rect(x, 6, x + 1, 7, "W" if x == 4 else "P")   # window dots
    c.rect(5, 11, 26, 12, "W"); c.rect(5, 13, 26, 13, "K")                # address field
    c.stamp(10, 15, STAR_11)
    c.rect(3, 10, 3, 26, "W")            # top-left light on the content
    return c

def jiku16():
    c = Canvas(16)
    c.rect(1, 2, 14, 13, "L")
    c.rect(1, 2, 14, 4, "h")
    c.outline()
    c.rect(1, 5, 14, 5, "o")
    c.set(2, 3, "W"); c.set(4, 3, "P")
    c.stamp(5, 7, STAR_5)
    return c

def thales32():
    c = Canvas(32)
    c.rect(3, 2, 28, 23, "G")            # PCB
    c.rect(11, 24, 20, 29, "c")          # ribbon cable
    c.outline()
    c.rect(4, 3, 27, 3, "g"); c.rect(4, 3, 4, 22, "g")      # board light edge
    c.rect(27, 4, 27, 22, "M"); c.rect(5, 22, 27, 22, "M")  # board shade edge
    for (x, y) in ((5, 5), (25, 5), (5, 19), (25, 19)):     # mounting holes
        c.rect(x, y, x + 1, y + 1, "o")
    c.rect(11, 26, 20, 26, "K"); c.rect(11, 28, 20, 28, "K")  # cable stripes
    c.disc(15.5, 12.5, 8.2, "o")         # lens housing ring
    c.disc(15.5, 12.5, 7.0, "d")
    c.disc(15.5, 12.5, 5.0, "h")         # coated glass
    c.disc(15.5, 12.5, 3.2, "d")         # aperture
    c.rect(12, 9, 13, 10, "W"); c.set(14, 9, "P")           # lens glint (top-left)
    return c

def thales16():
    c = Canvas(16)
    c.rect(1, 1, 14, 11, "G")
    c.rect(5, 12, 10, 14, "c")
    c.outline()
    c.disc(7.5, 6, 4.3, "o")
    c.disc(7.5, 6, 3.2, "d")
    c.disc(7.5, 6, 1.6, "h")
    c.set(6, 4, "W")
    c.set(2, 2, "o"); c.set(13, 2, "o"); c.set(2, 10, "o"); c.set(13, 10, "o")
    return c

def lora32():
    c = Canvas(32)
    c.rect(9, 9, 10, 25, "K")            # mast
    c.disc(9.5, 7, 2.2, "s")             # tip
    c.rect(4, 25, 15, 28, "P")           # base box
    c.stamp(19, 15, FLAME_32)
    c.outline()
    c.rect(9, 9, 9, 24, "W")             # mast light side
    c.rect(5, 26, 14, 26, "W")           # base highlight
    c.rect(6, 27, 7, 27, "s"); c.rect(9, 27, 10, 27, "g")   # status LEDs
    # radio waves either side of the tip (rose arcs)
    for (x, y) in ((5, 4), (4, 5), (4, 6), (4, 7), (4, 8), (5, 9),
                   (14, 4), (15, 5), (15, 6), (15, 7), (15, 8), (14, 9),
                   (2, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9), (1, 10), (2, 11),
                   (17, 2), (18, 3), (18, 4), (18, 5), (18, 6), (18, 7), (18, 8), (18, 9), (18, 10), (17, 11)):
        c.set(x, y, "h")
    return c

def lora16():
    c = Canvas(16)
    c.rect(4, 5, 4, 12, "K")
    c.rect(4, 3, 5, 4, "s")
    c.rect(2, 12, 7, 13, "P")
    c.stamp(9, 8, FLAME_16)
    c.outline()
    for (x, y) in ((1, 2), (1, 3), (1, 4), (1, 5), (8, 2), (8, 3), (8, 4), (8, 5)):
        c.set(x, y, "h")
    return c

def sante32():
    c = Canvas(32)
    c.rect(7, 2, 24, 29, "P")            # body
    for (x, y) in ((7, 2), (24, 2), (7, 29), (24, 29)): c.set(x, y, ".")   # rounded corners
    c.outline()
    c.rect(8, 3, 8, 28, "W"); c.rect(8, 3, 23, 3, "W")      # body light
    c.rect(23, 4, 23, 28, "s"); c.rect(9, 28, 23, 28, "s")  # body shade
    c.rect(10, 6, 21, 17, "o")           # screen bezel
    c.rect(11, 7, 20, 16, "d")           # screen
    # ECG trace: flat, sharp spike up, dip below, flat
    pulse = [(11, 12), (12, 12), (13, 12), (14, 11), (15, 10), (15, 9), (16, 9), (16, 10),
             (16, 11), (16, 12), (16, 13), (17, 14), (17, 13), (18, 12), (19, 12), (20, 12)]
    for x, y in pulse: c.set(x, y, "g")
    c.disc(15.5, 23, 3.0, "o")           # round button
    c.disc(15.5, 23, 2.0, "h")
    c.set(14, 22, "P")
    return c

def sante16():
    c = Canvas(16)
    c.rect(3, 1, 12, 14, "P")
    for (x, y) in ((3, 1), (12, 1), (3, 14), (12, 14)): c.set(x, y, ".")
    c.outline()
    c.rect(4, 2, 11, 9, "o")
    c.rect(5, 3, 10, 8, "d")
    # ECG trace: baseline, tall spike up, short dip, baseline
    for x, y in ((5, 6), (6, 5), (7, 3), (7, 4), (8, 5), (8, 6), (9, 7), (10, 6)): c.set(x, y, "g")
    c.rect(6, 11, 9, 13, "o"); c.rect(7, 12, 8, 12, "h")
    return c

ICONS = {
  "jiku-labs": (jiku32, jiku16),
  "thales": (thales32, thales16),
  "lorafireguard": (lora32, lora16),
  "mini-assistant-sante": (sante32, sante16),
}

for size, idx in ((32, 0), (16, 1)):
    frames = [{"name": name, "duration_ms": 100, "rows": fns[idx]().rows()} for name, fns in ICONS.items()]
    for f in frames:
        assert len(f["rows"]) == size and all(len(r) == size for r in f["rows"]), f["name"]
    json.dump({"version": 1, "name": f"project-icons-{size}", "canvas": [size, size],
               "pivot": [size // 2, size], "palette": PALETTE, "frames": frames},
              open(f"source-{size}.json", "w"), indent=1)
print("ok")
