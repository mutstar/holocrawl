#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Finalized 15-Species 32x32 Paper-Doll Asset Exporter (C-v2 · 2.0-Head Golden Ratio).

Self-contained generator & quality-gate verifier:
- Exports 15 Pure-1x 32x32 RGBA player species base sprites -> preview/player-species01/assets/base/*.png
- Exports 13 Pure-1x 32x32 RGBA shared MVP equipment layers -> preview/player-species01/assets/equip/*.png
- Enforces automated gates:
    1. Exact 32x32 RGBA dimensions
    2. semi=0 (zero semi-transparent fringe pixels on all opaque sprites; shadow.png intentionally translucent)
    3. colors <= 32 per sprite
    4. Exact cx=15.5 pixel-for-pixel mirror symmetry (0 mismatches) across all symmetric bases & equipment
       (35P verifies its full base prior to forehead `6` swirl; Boros verifies upper y=0..21 above its S-curve snake tail)
- Renders reference sheets (roster-sheet.png, floor-lineup.png, qa-6x-sheet.png) and manifest.json.
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "preview" / "player-species01"
BASE_DIR = OUT_DIR / "assets" / "base"
EQUIP_DIR = OUT_DIR / "assets" / "equip"
DCSS_P = ROOT / "engine" / "upstream" / "crawl-ref" / "source" / "rltiles" / "player"

# ==============================================================================
# HELPERS
# ==============================================================================
def _t(pal_raw: dict[str, list[int] | tuple[int, int, int, int]]) -> dict[str, tuple[int, int, int, int]]:
    return {k: tuple(v) for k, v in pal_raw.items()}


def parse_grid(rows: list[str], pal: dict[str, tuple[int, int, int, int]]) -> Image.Image:
    assert len(rows) == 32, f"Expected 32 rows, got {len(rows)}"
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    px = im.load()
    for y, row in enumerate(rows):
        assert len(row) == 32, f"Row {y} len={len(row)} != 32: {row}"
        for x, ch in enumerate(row):
            if ch != "." and ch != " ":
                px[x, y] = pal[ch]
    return im


def parse_sym16(rows16: list[str], pal: dict[str, tuple[int, int, int, int]]) -> Image.Image:
    assert len(rows16) == 32, f"Expected 32 rows, got {len(rows16)}"
    full = []
    for y, r16 in enumerate(rows16):
        assert len(r16) == 16, f"Half-row {y} len={len(r16)} != 16: {r16}"
        full.append(r16 + r16[::-1])
    return parse_grid(full, pal)


def mirror_x(im: Image.Image) -> Image.Image:
    return im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)


def stack(*layers: Image.Image | None) -> Image.Image:
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    for layer in layers:
        if layer is not None:
            out.alpha_composite(layer)
    return out


def cut_bottom(im: Image.Image, ymax: int = 22) -> Image.Image:
    """Simulate DCSS TILEP_FLAG_CUT_BOTTOM for Naga / Djinni lower body."""
    out = im.copy()
    px = out.load()
    for y in range(ymax, 32):
        for x in range(32):
            px[x, y] = (0, 0, 0, 0)
    return out


def up(im: Image.Image, scale: int) -> Image.Image:
    return im.resize((im.width * scale, im.height * scale), Image.Resampling.NEAREST)


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


# ==============================================================================
# PALETTES (LOCKED C-v2 / v8)
# ==============================================================================
PAL_EQ = _t({
    "o": [22, 18, 32, 255],
    "r": [110, 20, 36, 255], "R": [176, 34, 50, 255], "h": [228, 72, 80, 255],
    "g": [244, 200, 78, 255], "G": [170, 118, 32, 255],
    "d": [70, 80, 108, 255], "m": [130, 144, 178, 255], "l": [196, 210, 238, 255], "w": [244, 248, 255, 255],
    "b": [34, 38, 56, 255], "B": [54, 102, 188, 255], "c": [114, 186, 248, 255],
    "p": [60, 32, 106, 255], "P": [110, 60, 176, 255], "v": [166, 110, 232, 255],
    "y": [248, 214, 92, 255], "Y": [182, 130, 36, 255],
    "k": [96, 56, 28, 255], "K": [154, 96, 50, 255],
    "e": [46, 172, 224, 255], "E": [152, 244, 255, 255],
})

PAL_CLUB = _t({
    "o": [24, 18, 34, 255], "d": [64, 70, 90, 255], "m": [118, 128, 156, 255],
    "l": [196, 208, 232, 255], "w": [244, 248, 255, 255], "k": [116, 68, 38, 255],
    "g": [244, 200, 78, 255],
})

PAL_HUMAN = _t({
    "o": [26, 22, 38, 255], "h": [56, 66, 102, 255], "H": [88, 102, 148, 255],
    "f": [254, 224, 198, 255], "F": [232, 186, 156, 255], "e": [32, 34, 54, 255],
    "E": [255, 255, 255, 255], "p": [248, 156, 168, 255], "c": [76, 212, 248, 255],
    "C": [44, 152, 214, 255], "t": [66, 86, 134, 255], "T": [44, 58, 96, 255],
    "w": [244, 246, 252, 255], "b": [106, 74, 52, 255], "B": [74, 48, 34, 255],
})

PAL_WATA = _t({
    "o": [46, 36, 44, 255], "w": [254, 252, 246, 255], "W": [232, 228, 220, 255],
    "s": [196, 190, 184, 255], "y": [254, 236, 152, 255], "Y": [232, 198, 102, 255],
    "k": [182, 146, 68, 255], "f": [244, 212, 166, 255], "F": [222, 184, 134, 255],
    "e": [42, 34, 38, 255], "E": [236, 236, 240, 255], "p": [236, 148, 156, 255],
    "h": [168, 128, 92, 255], "H": [122, 88, 60, 255],
})

PAL_DANIN = _t({
    "o": [34, 24, 28, 255], "f": [244, 224, 184, 255], "F": [222, 194, 146, 255],
    "d": [186, 152, 108, 255], "w": [252, 252, 254, 255], "W": [226, 232, 242, 255],
    "b": [104, 188, 242, 255], "B": [66, 146, 210, 255], "r": [88, 52, 34, 255],
    "g": [132, 212, 76, 255], "p": [246, 178, 188, 255], "P": [226, 128, 144, 255],
})

PAL_PEBBLE = _t({
    "o": [22, 18, 32, 255], "l": [226, 222, 238, 255], "r": [196, 190, 212, 255],
    "R": [156, 150, 174, 255], "d": [116, 110, 136, 255], "c": [162, 234, 254, 255],
    "v": [152, 114, 246, 255], "m": [244, 96, 206, 255], "w": [254, 254, 255, 255],
    "e": [22, 18, 30, 255], "k": [250, 206, 208, 255],
})

PAL_SUKONBU = _t({
    "o": [26, 24, 38, 255], "w": [252, 252, 255, 255], "W": [222, 228, 242, 255],
    "s": [184, 194, 214, 255], "k": [44, 46, 62, 255], "g": [248, 210, 86, 255],
    "c": [88, 212, 248, 255], "C": [46, 162, 216, 255], "e": [32, 30, 44, 255],
    "m": [236, 118, 126, 255],
})

PAL_35P = _t({
    "o": [28, 20, 36, 255], "w": [252, 252, 254, 255], "W": [226, 228, 240, 255],
    "s": [190, 194, 212, 255], "p": [248, 152, 168, 255], "P": [224, 108, 128, 255],
    "c": [82, 192, 236, 255], "e": [24, 20, 32, 255], "r": [236, 68, 52, 255],
    "R": [178, 38, 32, 255], "y": [255, 234, 118, 255], "f": [255, 146, 44, 255],
    "F": [224, 62, 34, 255],
})

PAL_DUCK = _t({
    "o": [26, 22, 34, 255], "w": [252, 252, 255, 255], "W": [224, 232, 244, 255],
    "s": [188, 198, 218, 255], "r": [236, 86, 52, 255], "R": [186, 54, 34, 255],
    "c": [92, 196, 216, 255], "C": [54, 146, 174, 255], "y": [254, 214, 62, 255],
    "Y": [236, 168, 28, 255], "a": [244, 144, 38, 255], "A": [196, 98, 20, 255],
    "e": [24, 22, 32, 255],
})

PAL_NOUSAGI = _t({
    "o": [26, 20, 36, 255], "w": [250, 250, 254, 255], "W": [228, 232, 242, 255],
    "s": [196, 202, 218, 255], "e": [26, 22, 34, 255], "p": [250, 178, 192, 255],
    "c": [255, 162, 34, 255], "C": [236, 114, 18, 255], "d": [184, 72, 12, 255],
    "g": [62, 194, 72, 255], "G": [32, 134, 48, 255],
})

PAL_POYOYO = _t({
    "o": [26, 20, 32, 255], "w": [254, 254, 255, 255], "W": [228, 232, 244, 255],
    "s": [188, 194, 214, 255], "b": [42, 34, 46, 255], "y": [255, 232, 92, 255],
    "Y": [236, 178, 36, 255], "k": [168, 114, 22, 255], "r": [234, 62, 54, 255],
    "R": [168, 30, 34, 255], "p": [252, 168, 186, 255], "P": [238, 116, 144, 255],
})

PAL_BOROS = _t({
    "o": [22, 26, 40, 255], "w": [252, 253, 255, 255], "W": [218, 230, 246, 255],
    "s": [166, 186, 214, 255], "d": [112, 134, 168, 255], "b": [76, 174, 236, 255],
    "B": [42, 118, 186, 255], "g": [248, 210, 76, 255], "G": [188, 142, 38, 255],
    "e": [28, 32, 46, 255], "p": [246, 152, 168, 255],
})

PAL_OTOMO = _t({
    "o": [20, 26, 24, 255], "y": [255, 224, 126, 255], "Y": [248, 178, 86, 255],
    "k": [206, 124, 48, 255], "h": [118, 204, 146, 255], "g": [84, 172, 114, 255],
    "G": [56, 134, 86, 255], "d": [38, 96, 62, 255], "j": [52, 38, 34, 255],
    "w": [252, 252, 255, 255], "W": [214, 232, 242, 255], "e": [18, 18, 24, 255],
    "m": [232, 108, 104, 255], "M": [188, 72, 74, 255], "r": [246, 68, 68, 255],
    "R": [196, 42, 46, 255],
})

PAL_TAKO = _t({
    "o": [30, 20, 44, 255], "y": [255, 232, 114, 255], "Y": [236, 178, 48, 255],
    "k": [176, 118, 26, 255], "h": [218, 194, 246, 255], "t": [182, 150, 224, 255],
    "T": [146, 112, 194, 255], "u": [110, 78, 158, 255], "e": [38, 24, 54, 255],
    "p": [234, 146, 186, 255],
})

PAL_CHATTINI = _t({
    "o": [22, 26, 44, 255], "n": [42, 62, 104, 255], "N": [64, 92, 144, 255],
    "b": [122, 210, 248, 255], "B": [78, 168, 222, 255], "d": [52, 126, 184, 255],
    "w": [252, 252, 255, 255], "W": [222, 232, 246, 255], "e": [24, 22, 38, 255],
    "E": [255, 255, 255, 255], "p": [242, 108, 148, 255],
})

PAL_YORICK = _t({
    "o": [22, 18, 34, 255], "k": [46, 42, 66, 255], "K": [78, 72, 108, 255],
    "h": [146, 138, 184, 255], "g": [236, 234, 246, 255], "G": [182, 176, 208, 255],
    "v": [176, 136, 246, 255],
})

PAL_NEKKO = _t({
    "o": [28, 22, 20, 255], "l": [136, 232, 108, 255], "g": [92, 206, 82, 255],
    "G": [56, 154, 54, 255], "h": [255, 178, 74, 255], "c": [246, 132, 34, 255],
    "C": [214, 94, 20, 255], "d": [166, 64, 14, 255], "e": [58, 32, 22, 255],
    "m": [94, 52, 36, 255],
})


# ==============================================================================
# SHARED C-v2 MVP EQUIPMENT KIT (13 PNGs · Grip (6,21) <-> (25,21))
# ==============================================================================
def build_equipment() -> dict[str, Image.Image]:
    c_shadow = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    ImageDraw.Draw(c_shadow).ellipse([8, 28, 23, 31], fill=(10, 8, 20, 160))

    c_cloak = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........ooooooo",
        "........oRhRRRRR", ".......oRhRRRRrr", "......oRhRRRrrrr", "......oRhRRrrrrr",
        ".....oRhRRrRrrrr", ".....oRhRRrRrrrr", ".....oRRrRrRrrrr", "....oRhRrRrRrRrr",
        "....oRRrRrRrRrRr", "....oRrRrRrRrRrr", "....oRrrRrRrRrrr", ".....oooorRroooo",
        ".........ooo....", "................", "................", "................",
    ], PAL_EQ)

    c_plate = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........ooogggg",
        "........owlmlwwl", ".......owdmllwll", ".......od.odlwcc", "..........odmlBB",
        "..........odmlll", "..........oogggg", ".........odmllml", ".........oddoomm",
        "..........oo..oo", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_EQ)

    c_robe = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........ooooyyy",
        "........opvPPPyY", ".......opvPPvPyY", "......opvPooPPyY", "......opPo.ovPyY",
        ".......oo..ooyyy", "..........opvPYy", ".........opvPPyY", ".........opPPPyY",
        "........opvPPPyY", "........opPPPPyY", "........opppyyyy", ".........ooooooo",
        "................", "................", "................", "................",
    ], PAL_EQ)

    c_boots = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "...........oooo.", "...........olmo.", "..........owlmo.",
        "..........ollmo.", "..........ooooo.", "................", "................",
    ], PAL_EQ)

    c_helm = parse_sym16([
        "................", "..............oo", ".............oRh", "............oRhR",
        "..........ooooog", ".........oomllww", "........omllwwww", "........odmlwlgg",
        "........odmllwgg", "........odmlllll", "........odmooooo", "........odmoobbo",
        "........odmooooo", ".........odmllmg", "..........oodmmg", "...........ooooo",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_EQ)

    c_hat = parse_sym16([
        "...............o", "..............op", ".............opv", "............opvP",
        "............opPP", "...........ooyyy", ".........oopvPPy", "..........oooooo",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_EQ)

    c_hat_tako = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    c_hat_tako.paste(c_hat, (0, 3))

    c_sword = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "....oo..........................", "...owlo.........................",
        "...owlmo........................", "...owlmo........................",
        "....owlmo.......................", "....owlmo.......................",
        "....owlmo.......................", "....owlmo.......................",
        ".....owlmo......................", ".....owlmo......................",
        ".....owlmo......................", ".....owlmo......................",
        ".....owlmo......................", "...ooggggoo.....................",
        "...oGggggGo.....................", "....ooKooo......................",
        ".....oKo........................", ".....oKo........................",
        ".....ogo........................", "......o.........................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_EQ)

    c_dagger = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "..oo............................", ".owlo...........................",
        ".owlmo..........................", "..owlmo.........................",
        "..owlmo.........................", "...owlmo........................",
        "...owlmo........................", "..oogggoo.......................",
        "...oGggGo.......................", "....oKo.........................",
        ".....oKo........................", ".....oGo........................",
        "......o.........................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_EQ)

    c_staff = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "....oooo........................", "...oEeeEo.......................",
        "..oEEwEEeo......................", "..oEeEEeeo......................",
        "...oGggGo.......................", "....oKko........................",
        "....oKko........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oKo........................", ".....oKo........................",
        ".....oGo........................", "......o.........................",
        "................................", "................................",
    ], PAL_EQ)

    c_giant_club = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "..oooo..........................", ".omlmlo.........................",
        "owdmlmwo........................", ".odmlmmo........................",
        ".omlmlwo........................", "..odmlmmo.......................",
        "..owdmlmwo......................", "...odmlmmo......................",
        "...omlmlwo......................", "....odmlmo......................",
        "....owdmdo......................", ".....odmdo......................",
        ".....odmo.......................", ".....oggo.......................",
        "......oko.......................", "......oko.......................",
        "......oko.......................", "......oko.......................",
        "......ogo.......................", ".......o........................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_CLUB)

    c_shield = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        ".......................oooooo...", "......................oggggggo..",
        ".....................ogBccBggo..", ".....................ogBcwBBgo..",
        ".....................ogBccBBgo..", ".....................ogBBBBggo..",
        ".....................ogBggBBgo..", ".....................ogBBBBggo..",
        "......................ogBBBgo...", ".......................ogBgo....",
        "........................ogo.....", ".........................o......",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_EQ)

    return {
        "shadow": c_shadow,
        "cloak_red": c_cloak,
        "body_plate": c_plate,
        "body_robe": c_robe,
        "boots_iron": c_boots,
        "head_helm": c_helm,
        "head_hat": c_hat,
        "head_hat_tako": c_hat_tako,
        "hand1_sword": c_sword,
        "hand1_dagger": c_dagger,
        "hand1_staff": c_staff,
        "hand1_giant_club": c_giant_club,
        "hand2_shield": c_shield,
    }


# ==============================================================================
# ALL 15 APPROVED SPECIES BASES (C-v2 2.0-Head Golden Ratio · v8)
# ==============================================================================
def build_species_bases() -> tuple[dict[str, Image.Image], Image.Image]:
    c_human = parse_sym16([
        "................", "................", "................", "................",
        "...........ooooo", ".........oohHHhh", "........ohHhhhhh", "........ohhhHhhh",
        "........ohhhfffh", "........oFffffff", "........oFffEeff", "........oFffeeff",
        "........oFfpffff", ".........oFFffff", "..........oooooo", ".........oowwccc",
        "........ottwttCc", ".......ottottttt", "......ottotttttt", "......otFootTTtt",
        ".....offF.ottttt", ".....ofFo.otTTtt", "......oo..ottttt", "..........oTTTto",
        "...........oTTo.", "...........oTTo.", "...........obbo.", "..........obBbo.",
        "..........oBBbo.", "..........ooooo.", "................", "................",
    ], PAL_HUMAN)

    c_watamate = parse_sym16([
        "................", "................", "................", "...........ooooo",
        ".........oowwwww", ".......oooyywwww", "......oyyyYowwww", ".....oyyYkYowWww",
        ".....oYYkYooWWff", "......ooowwfffff", ".....oyYowffEeff", ".....oWwowffeeff",
        "......oWwpfffffe", "......oWWwfffeff", ".......oWWwfffff", "........ooWwwwww",
        "........oowwwwww", ".......owWowwwww", "......owWowwwwww", "......oWWowWWwww",
        ".....oWwo.owwwww", ".....oWwo.oWWwww", "......oo..owwwww", "..........oWWWwo",
        "...........oWWo.", "...........oWwo.", "...........ohho.", "..........ohHho.",
        "..........oHHHo.", "..........ooooo.", "................", "................",
    ], PAL_WATA)

    c_danin = parse_sym16([
        "................", "................", "................", ".............ooo",
        ".........oo.owww", "........offoobbb", "........oFowwbbb", ".......oBBbwwbbb",
        ".......owwwwwwww", ".......oFffrrfff", ".......oFffgwfff", ".......oFffggfff",
        ".......oFwwwwfpp", "........oWWwwoPP", ".........ooowwoo", ".........oFFfwww",
        "........oFFffwww", ".......oFFofwwww", "......oFFofwwwww", "......oFFofwwwww",
        ".....oppF.ofwwww", ".....oPpF.oFwwww", "......oo..oFwwww", "..........oFFFwo",
        "...........oFFo.", "...........oFdo.", "...........oppo.", "..........opPpo.",
        "..........oPPpo.", "..........ooooo.", "................", "................",
    ], PAL_DANIN)

    c_pebble = parse_sym16([
        "................", "................", "................", "...........ooooo",
        ".........oolllll", "........olllrrro", ".......ollrrrroc", ".......olrrrrocv",
        "......oRrrrrrovm", "......oRrrrrroom", "......oRrooorrro", "......oRowwwoorr",
        "......oRowweoorr", "......oRkweeorer", ".......oRkkoRrre", "........ooRrrrrr",
        "........oRrrrrrr", ".......oRRorrrrr", "......oRrrorrrrr", "......oRRorRRrrr",
        ".....oRro.orrrrr", ".....oRro.oRRrrr", "......oo..orrrrr", "..........oRRRro",
        "...........oRRo.", "...........oRdo.", "...........oRdo.", "..........oRddo.",
        "..........odddo.", "..........ooooo.", "................", "................",
    ], PAL_PEBBLE)

    c_sukonbu = parse_sym16([
        "........oo......", ".......oggo.....", ".......owwo.....", "......owkkwo....",
        "......owkkwo....", "......owkkwooooo", "......owwwwwcwwc", ".......owwwwcwwc",
        ".......owwwwcwwc", ".......oWwwwwwww", ".......oWwweewww", ".......oWccwwwww",
        ".......oWWwwwwew", "........oWWwwwem", "........oWWwwwem", ".........ooCCCCC",
        ".........oWWccgg", ".......owWowccCc", "......owWowwcCCc", "......oWWowwccww",
        ".....owWo.owwwww", ".....owWo.oWWwww", "......oo..owwwww", "..........oWWWwo",
        "...........oWWo.", "...........oWWo.", "...........oWwo.", "..........owWwo.",
        "..........oWWwo.", "..........ooooo.", "................", "................",
    ], PAL_SUKONBU)

    c_35p_base = parse_sym16([
        "................", "................", ".......ooo......", "......owwwo.....",
        "......owpwoooooo", "......owppwwwwww", "......owwwwwwwww", ".......owwwwwwww",
        ".......owwwwwwww", ".......oWwwwwwww", ".......oWwwwewww", ".......oWwpwWWww",
        ".......oWWwwwWew", "........oWWwwwPp", ".........ooRrrrr", ".........oWwrRRR",
        "........oWWwwwww", ".......owWowwwww", "......owWowwwwww", "......oWWowWWwww",
        ".....owWo.owwwww", ".....owWo.oWWwww", "......oo..oFFfyy", "..........oFFfyy",
        "...........oFFfy", "...........oFFfy", "............oFFf", ".............oFF",
        "..............oF", "...............o", "................", "................",
    ], PAL_35P)
    c_35p = c_35p_base.copy()
    p35 = c_35p.load()
    for sx, sy in [(16, 5), (15, 6), (14, 7), (16, 7), (17, 7), (15, 8), (16, 8)]:
        p35[sx, sy] = PAL_35P["c"]
    for mx in (15, 16):
        p35[mx, 12] = PAL_35P["P"]
        p35[mx, 13] = PAL_35P["p"]
    p35[14, 12] = PAL_35P["W"]
    p35[17, 12] = PAL_35P["W"]
    p35[14, 13] = PAL_35P["w"]
    p35[17, 13] = PAL_35P["w"]

    c_duck = parse_sym16([
        "................", "................", "................", "...........ooooo",
        ".........oorrwww", "........orrrrwww", ".......oRrrroooo", "......ocCCCCCCCC",
        ".......ooowwwwww", "........oWwwewww", "........oWwwewoy", "........oWwwwoyy",
        ".........oWWwoYY", ".........oWWwooo", "..........oooooo", ".........oowwwww",
        "........oWWwwwww", ".......oWWowwwww", "......owWowwwwww", "......oWWowWWwww",
        ".....owWo.owwwww", ".....owWo.oWWwww", "......oo..owwwww", "..........oWWWwo",
        "...........oAAo.", "...........oaao.", "...........oaao.", ".........oaaaao.",
        ".........oAAAao.", ".........oooooo.", "................", "................",
    ], PAL_DUCK)

    c_nousagi = parse_sym16([
        ".......oooo.....", "......owwwwo....", "......owWswo....", ".......owWswo...",
        ".....oooowww....", "....ogGooocccoo.", "....ogGocCccCCoo", ".....ooooddCCwww",
        "........owwwwwww", "........owwwewww", "........oWwwewww", "........oWwpweww",
        ".........oWWwwee", ".........oWWwwww", "..........oooooo", ".........oowwwww",
        "........owWwwwww", ".......owWowwwww", "......owWowwwwww", "......oWWowWWwww",
        ".....owWo.owwwww", ".....owWo.oWWwww", "......oo..owwwww", "..........oWWWwo",
        "...........oWWo.", "...........oWWo.", "...........oWwo.", "..........owWwo.",
        "..........oWWwo.", "..........ooooo.", "................", "................",
    ], PAL_NOUSAGI)

    c_poyoyo = parse_sym16([
        "................", "..........oo....", ".........owwo...", ".........owwo...",
        "........oowbwo..", ".......oooyobboo", "......oyyyYowwww", "......oyYkkowwww",
        "......oYYkYowwww", ".......orRwowwww", ".......oRRwbbwww", ".......owwwbbwww",
        ".......owWpwwbwb", ".......owWppwbPP", "........oWWwwwbP", "........oWWwwwwr",
        "........oWWwwrrw", ".......owWwwwwrr", "......owWwwwrrRR", ".....owWo.owwwww",
        ".....owWo.oWWwww", "......oo..owwwww", ".........oWWswww", ".........oWWssww",
        ".........oWWssso", "..........oWWwo.", "..........oWWwo.", "..........oWswo.",
        "..........oWswo.", "..........ooooo.", "................", "................",
    ], PAL_POYOYO)

    boros_upper_16 = [
        "................", "................", "...........ooooo", "..........oggbbg",
        "..........oBBbbB", "...........ooBbo", "........oowwwwww", ".......owwwwwwww",
        "......owwwwwwwww", "......oWwwwewwww", "......oWwwewweww", "......oWwwwwwwww",
        "......oWwwwwwwep", ".......oWWwwwwwp", "........ooWwwwww", ".........oWwwwww",
        "........oWWwwwww", ".......owWowwwww", "......owWowwwwww", "......oWWowWWwww",
        ".....owWo.owwwww", ".....owWo.owwwww",
    ]
    boros_tail_10 = [
        "......oo..oWwwwwwwwwWo..oo......",
        "........ooWwwwwwwwwwWo......o...",
        "......ooWwwwwwwwwwwwsWo....owo..",
        ".....ogWwwwwwwwwwwWWssWo...owgo.",
        ".....ogWwwWwwwwwwWWsssWwo.owWgo.",
        ".....oWWwwWWwwwwWWssssWwwswWggo.",
        "......oWWssWWWWWWssssssWwwwsso..",
        ".......ooWWssssssssssssWWWssso..",
        ".........oooooooooooooooooooo...",
        "................................",
    ]
    c_boros = parse_grid([r + r[::-1] for r in boros_upper_16] + boros_tail_10, PAL_BOROS)

    c_otomo = parse_sym16([
        "..........oooo..", ".........oyyyYo.", ".........oYyyYYo", ".........oYYYYYo",
        "..........ooYYkY", "............oook", "...........oohhh", ".........oohhggg",
        "........ohggwwww", ".......ogggwwwww", "......ogggwwwwww", "......oggwwewwww",
        "......oggwwwwmmm", ".....oGGgwwwwmmm", ".....oGGggwwwwMM", ".....oGGggwwwwww",
        ".....oGGgggwwwww", ".....oGGgggggggg", ".....ojGGggggggr", "...oowjGGgggggrr",
        "..owWwjGGggggrRR", "..owWWoGGggggggG", "...ooo.oGGGggggG", "........oGGddddG",
        ".........ooGGddo", "...........ojjo.", "..........oGggo.", "..........oGGdo.",
        "..........odddo.", "..........ooooo.", "................", "................",
    ], PAL_OTOMO)

    c_takodachi = parse_sym16([
        "................", "................", "................", "...........ooooo",
        ".........ooyyyyy", "........oyYkoooo", ".........ooYYYYY", "..........oooooo",
        ".......oooohhhhh", "......ohthhttttt", "......oThttttttt", "......oTTttttttt",
        ".......oottttttt", ".......otttttttt", ".......otteeettt", ".......ottppttte",
        ".......oTttteett", ".......oTttttttt", "......ooTttttttt", ".....ohtTttttttt",
        "....ohtTtttttttt", "....oTTtTttttttt", ".....oooTTtTTTTt", "......ooTTttTTtt",
        ".....ohtTtootTto", "....ohtTTo.otTto", "....oTTuo..otTto", ".....ooo...oTTuo",
        "............ooo.", "................", "................", "................",
    ], PAL_TAKO)

    c_chattini = parse_sym16([
        "................", "................", ".......ooooo....", "......onnnnno...",
        ".....onNbbNnno..", ".....onNbbNnnooo", ".....onNbbbNbBbb", "......oBbbbbbbbb",
        "......oBbbbbbbbb", ".....oBBbbEebbbb", ".....oBBbbeeBbbb", "....oBBbbwwwwbbb",
        ".....oBBwwwwwwpp", "......oWwwwwwwep", ".......oWWwwwwww", "........ooBBwwww",
        ".......oBBbbwwww", "......oBBbbbwwww", ".....oBBbbbbwwww", ".....oBdbbbbwwww",
        "......oBdbbbwwww", ".......oBdbbwwww", ".......oBddwwwww", ".......oBddWwwww",
        "........oBddbooo", ".........oBddo..", ".........oNddo..", ".........onndo..",
        ".........ooooo..", "................", "................", "................",
    ], PAL_CHATTINI)

    c_yorick = parse_sym16([
        "................", "............oo..", "...........ohko.", "........oo..oko.",
        ".......ohko..oko", "........oko.ookk", ".........ooKKkkk", "........oohKkkkk",
        ".......oKKkkkkkk", ".......oKkkkkkkk", "......oKkkgggkkk", "......oKkkgggkkk",
        "......oKkkkGkkkk", "......oKkkkGkkkk", "......oKkkkkkkkk", ".......oKkkgkkgk",
        ".......oKkkkgkkg", "........okkkkkkk", "........oKkkkkkk", ".......okKkkkkkk",
        "......okKkkkkkkk", "......okkoookkko", ".......oo.oko..o", ".........oko...o",
        ".........okv...o", "..........o....o", ".........o......", ".........o......",
        "................", "................", "................", "................",
    ], PAL_YORICK)

    c_nekko = parse_sym16([
        "................", "..............oo", ".............olg", ".......oooo.olgg",
        "......olllgoolgg", ".......ogggGoGGg", "........ooGGoGGg", ".........ooohchc",
        "........oohccccc", "........ohccceec", "........oCccmccc", "........oCccceec",
        "........oCccemmm", ".........oCcceme", ".........oCccccc", ".........oCccccc",
        "........oCCccccc", ".......oCCoccccc", "......oCcocccccc", "......oCCocCCccc",
        ".....oCco.occccc", ".....oCco.oCCccc", "......oo..occccc", "..........oCCCco",
        "...........oCCo.", "...........oCdo.", "...........oCdo.", "..........oCddo.",
        "..........odddo.", "..........ooooo.", "................", "................",
    ], PAL_NEKKO)

    bases = {
        "human": c_human,
        "watamate": c_watamate,
        "danin": c_danin,
        "pebble": c_pebble,
        "sukonbu": c_sukonbu,
        "35p": c_35p,
        "duck": c_duck,
        "nousagi": c_nousagi,
        "poyoyo": c_poyoyo,
        "boros": c_boros,
        "otomo": c_otomo,
        "takodachi": c_takodachi,
        "chattini": c_chattini,
        "yorick": c_yorick,
        "nekko": c_nekko,
    }
    return bases, c_35p_base


# ==============================================================================
# QUALITY GATES
# ==============================================================================
def audit_sprite(name: str, im: Image.Image, allow_semi: bool = False, mirror_ymax: int | None = None) -> dict:
    assert im.size == (32, 32), f"{name}: expected 32x32, got {im.size}"
    px = im.load()
    semi = 0
    colors = set()
    for y in range(32):
        for x in range(32):
            r, g, b, a = px[x, y]
            if 0 < a < 255:
                semi += 1
            if a > 0:
                colors.add((r, g, b, a))
    if not allow_semi:
        assert semi == 0, f"{name}: semi-transparent pixels found: {semi}"
    assert len(colors) <= 32, f"{name}: too many colors: {len(colors)} > 32"

    mirror_mismatches = 0
    if mirror_ymax is not None:
        for y in range(mirror_ymax):
            for x in range(16):
                if px[x, y] != px[31 - x, y]:
                    mirror_mismatches += 1
        assert mirror_mismatches == 0, f"{name}: mirror mismatch count={mirror_mismatches} (y < {mirror_ymax})"

    return {
        "size": [im.width, im.height],
        "semi": semi,
        "colors": len(colors),
        "mirror_ymax": mirror_ymax,
        "mirror_mismatches": mirror_mismatches,
    }


# ==============================================================================
# EXPORT & PREVIEW SHEET RENDERING
# ==============================================================================
def main() -> None:
    BASE_DIR.mkdir(parents=True, exist_ok=True)
    EQUIP_DIR.mkdir(parents=True, exist_ok=True)

    bases, base_35p_sym = build_species_bases()
    equips = build_equipment()

    manifest = {
        "standard": "C-v2 2.0-Head Golden Ratio (32x32 Pure-1x RGBA)",
        "version": "1.1.0",
        "center_x": 15.5,
        "hand1_grip": [6, 21],
        "hand2_grip": [25, 21],
        "base_count": len(bases),
        "equip_count": len(equips),
        "bases": {},
        "equips": {},
        "passed": True,
    }

    # Audit & save all 15 base sprites
    audit_sprite("35p_sym_pre_swirl", base_35p_sym, allow_semi=False, mirror_ymax=32)
    for key, im in bases.items():
        if key == "35p":
            m_ymax = None  # full pre-swirl symmetry verified above
        elif key == "boros":
            m_ymax = 22    # upper y=0..21 100% symmetric; lower y=22..30 asymmetric S-curve snake tail
        else:
            m_ymax = 32
        info = audit_sprite(f"base/{key}", im, allow_semi=False, mirror_ymax=m_ymax)
        out_p = BASE_DIR / f"{key}.png"
        im.save(out_p, "PNG")
        info["path"] = f"assets/base/{key}.png"
        manifest["bases"][key] = info

    # Audit & save all 13 shared MVP equipment overlays
    sym_equips = {"cloak_red", "body_plate", "body_robe", "boots_iron", "head_helm", "head_hat", "head_hat_tako"}
    for key, im in equips.items():
        allow_semi = key == "shadow"
        m_ymax = 32 if key in sym_equips else None
        info = audit_sprite(f"equip/{key}", im, allow_semi=allow_semi, mirror_ymax=m_ymax)
        out_p = EQUIP_DIR / f"{key}.png"
        im.save(out_p, "PNG")
        info["path"] = f"assets/equip/{key}.png"
        manifest["equips"][key] = info

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Render summary reference sheets inside preview/player-species01/
    f_h1 = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 22)
    f_h2 = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 15)
    f_md = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 13)
    f_sm = load_font(r"C:\Windows\Fonts\malgun.ttf", 11)
    f_xs = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 10)

    S = equips["shadow"]
    CL = equips["cloak_red"]
    PL = equips["body_plate"]
    RB = equips["body_robe"]
    BT = equips["boots_iron"]
    HM = equips["head_helm"]
    HT = equips["head_hat"]
    HT_T = equips["head_hat_tako"]
    SW = equips["hand1_sword"]
    DG = equips["hand1_dagger"]
    ST = equips["hand1_staff"]
    GC = equips["hand1_giant_club"]
    SH = equips["hand2_shield"]

    tiers = [
        ("초급 · 입문 (Simple · 5종) — 정통 플레이 · 2.0등신 공용 장비 1세트 공유", (96, 224, 158), [
            ("1. 인간 (Hu)", "일반 리스너 · 탐험 회복", "풀슬롯 만능",
             stack(S, bases["human"]), stack(S, CL, bases["human"], BT, PL, HM, SW, SH), "장비 합성"),
            ("2. 와타메이트 (Mi)", "와타메 · 반사 뿔 박치기", "투구X·양뿔 보존",
             stack(S, bases["watamate"]), stack(S, CL, bases["watamate"], BT, PL, SW, SH), "장비 합성"),
            ("3. 백은 기사단원 (MD)", "노엘 · 유물 인챈트·중갑마법", "규동그릇→풀슬롯",
             stack(S, bases["danin"]), stack(S, CL, bases["danin"], BT, PL, SW, SH), "장비 합성"),
            ("4. 페블 (Gr)", "비쥬 · 돌몸 AC·독/석화 면역", "이마 보석+14Lv비행",
             stack(S, bases["pebble"]), stack(S, CL, bases["pebble"], BT, PL, SW, SH), "장비 합성"),
            ("5. 스콘부 (DE)", "후부키 · 마나재생·순수마법", "로브+지팡이 특화",
             stack(S, bases["sukonbu"]), stack(S, CL, bases["sukonbu"], RB, HT, ST), "장비 합성"),
        ]),
        ("중급 (Intermediate · 5종) — 동물 신체 특성 = 원작 장비 제한", (250, 208, 92), [
            ("6. 35P (Dj)", "미코 · 불저항++·랜덤HP마법", "신발X·화염부유",
             stack(S, bases["35p"]), stack(S, bases["35p"], cut_bottom(RB, 23), ST), "장비 합성"),
            ("7. 스바루도 오리 (Te)", "스바루 · 부리/발톱·7Lv비행", "투구X·신발X",
             stack(S, bases["duck"]), stack(S, bases["duck"], PL, SW, SH), "장비 합성"),
            ("8. 노우사기 (Sp)", "페코라 · 이속1.6배·투명감지", "소형: 로브·단검만",
             stack(S, bases["nousagi"]), stack(S, CL, bases["nousagi"], RB, HT, DG), "장비 합성"),
            ("9. 포요요 (On)", "아야메 · 포션2배·취권난투", "대형: 거대곤봉",
             stack(S, bases["poyoyo"]), stack(S, CL, bases["poyoyo"], RB, GC), "장비 합성"),
            ("10. 보로스 (Na)", "크로니 · 독뱉기·꼬리조르기", "신발X·S커브 뱀꼬리",
             stack(S, bases["boros"]), stack(S, bases["boros"], cut_bottom(PL, 22), SW, SH), "장비 합성"),
        ]),
        ("상급 · 변칙 (Advanced · 5종) — 원작 돌죽 핵심 변칙 기믹", (246, 126, 168), [
            ("11. 오토모 (Co)", "세실리아 · 쌍수+태엽기즈모", "장신구X·자동반전",
             stack(S, bases["otomo"]), stack(S, CL, bases["otomo"], BT, PL, DG, mirror_x(DG)), "쌍수 합성"),
            ("12. 타코다치 (Op)", "이나 · 반지 8개·촉수조르기", "방어구 0장·촉수팔+4다리",
             stack(S, bases["takodachi"]), stack(S, bases["takodachi"], HT_T, ST, SH), "모자+무기"),
            ("13. 챠티니 (Fe)", "라오라 · 발톱·다중목숨 부활", "장비 완전 0장",
             stack(S, bases["chattini"]), stack(S, bases["chattini"]), "풀템 (0장)"),
            ("14. 요릭 (Po)", "시오리 · 보조방어구 6칸 빙의", "방어구 자동HIDE",
             stack(S, bases["yorick"]), stack(S, bases["yorick"], DG, SH), "무기+방패"),
            ("15. 넥코 (VS)", "네네 · 마나실드·마력흡수", "당근주황·포션X",
             stack(S, bases["nekko"]), stack(S, CL, bases["nekko"], BT, PL, SW, SH), "장비 합성"),
        ]),
    ]

    card_w, card_h, pad_x, pad_y = 264, 212, 14, 14
    header_h, tier_lbl_h = 60, 28
    w = pad_x * 6 + card_w * 5
    h = header_h + 3 * (tier_lbl_h + card_h + pad_y) + 18
    canvas = Image.new("RGB", (w, h), (14, 16, 26))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle([0, 0, w, header_h], fill=(26, 30, 50))
    draw.text((18, 10), "HoloCrawl 최종 15종족 (5×3) — C-v2 [2.0등신 황금비율] 정식 32×32 페이퍼돌 에셋", fill=(248, 250, 255), font=f_h1)
    draw.text((18, 38), "15 Base PNG + 13 공용 장비 PNG · Pure-1× (semi=0, cols<=32, 대칭 오차 0) · 50px SD 석상과 2.0등신 비례 통일", fill=(156, 232, 215), font=f_sm)

    all_equipped: list[Image.Image] = []
    cur_y = header_h + 10
    for tier_title, col, items in tiers:
        draw.ellipse([pad_x, cur_y + 5, pad_x + 12, cur_y + 17], fill=col)
        draw.text((pad_x + 18, cur_y + 1), tier_title, fill=col, font=f_h2)
        cur_y += tier_lbl_h
        for idx, (title, sub, rule, base_im, eq_im, eq_lbl) in enumerate(items):
            all_equipped.append(eq_im)
            x0, y0 = pad_x + idx * (card_w + pad_x), cur_y
            draw.rounded_rectangle([x0, y0, x0 + card_w, y0 + card_h], radius=10, fill=(24, 27, 42), outline=col, width=2)
            draw.text((x0 + 10, y0 + 8), title, fill=(255, 244, 196), font=f_md)
            draw.text((x0 + 10, y0 + 27), sub, fill=(182, 204, 236), font=f_sm)
            box_y = y0 + 50
            for bi, (blbl, spr) in enumerate([("Base", base_im), (eq_lbl, eq_im)]):
                bx = x0 + 10 + bi * 124
                draw.rounded_rectangle([bx, box_y, bx + 118, box_y + 126], radius=7, fill=(32, 36, 54), outline=(66, 76, 108))
                s3 = up(spr, 3)
                canvas.paste(s3, (bx + 11, box_y + 6), s3)
                tw = draw.textlength(blbl, font=f_xs)
                draw.text((bx + (118 - tw) // 2, box_y + 106), blbl, fill=(216, 228, 248), font=f_xs)
            draw.rounded_rectangle([x0 + 10, y0 + 182, x0 + card_w - 10, y0 + 203], radius=5, fill=(18, 22, 34))
            draw.text((x0 + 16, y0 + 186), f"▶ {rule}", fill=(146, 234, 198), font=f_xs)
        cur_y += card_h + pad_y

    canvas.save(OUT_DIR / "roster-sheet.png", "PNG")

    # Floor lineup (2x)
    wall_p = ROOT / "preview" / "portal-bailey01" / "assets" / "forge" / "wall_castle_0.png"
    noel_p = ROOT / "preview" / "portal-bailey01" / "assets" / "forge" / "bai_noel_statue.png"
    wall_im = Image.open(wall_p).convert("RGBA") if wall_p.exists() else None
    noel_im = Image.open(noel_p).convert("RGBA") if noel_p.exists() else None
    dcss_knight = None
    if (DCSS_P / "base" / "human_m.png").exists():
        dcss_knight = stack(
            Image.open(DCSS_P / "cloak/red.png").convert("RGBA"),
            Image.open(DCSS_P / "base/human_m.png").convert("RGBA"),
            Image.open(DCSS_P / "body/bplate_metal1.png").convert("RGBA"),
            Image.open(DCSS_P / "head/fhelm_gray3.png").convert("RGBA"),
            Image.open(DCSS_P / "hand1/broadsword.png").convert("RGBA"),
            Image.open(DCSS_P / "hand2/kite_shield_kite1.png").convert("RGBA"),
        )

    room_cols, room_rows = 19, 3
    room = Image.new("RGBA", (room_cols * 32, room_rows * 32 - 8), (26, 24, 36, 255))
    rd = ImageDraw.Draw(room)
    for r in range(room_rows):
        for c in range(room_cols):
            x, y = c * 32, r * 32 - 8
            if r == 0 and wall_im is not None:
                room.alpha_composite(wall_im.resize((32, 32), Image.Resampling.NEAREST), (x, y))
            else:
                base_c = (46, 48, 66, 255) if (r + c) % 2 == 0 else (40, 42, 58, 255)
                rd.rectangle([x, y, x + 31, y + 31], fill=base_c)
                rd.rectangle([x, y, x + 31, y + 31], outline=(30, 32, 46, 255))
                rd.point((x + 15, y + 15), fill=(72, 78, 106, 255))
    py = room.height - 32 - 8
    if dcss_knight is not None:
        room.alpha_composite(dcss_knight, (6, py))
    for i, eq_im in enumerate(all_equipped):
        room.alpha_composite(eq_im, ((2 + i) * 32 - 4, py))
    if noel_im is not None:
        nx = 17 * 32 + 12 + (32 - noel_im.width) // 2
        ny = room.height - noel_im.height - 4
        room.alpha_composite(noel_im, (nx, ny))

    fw, fh = 1280, 300
    fl = Image.new("RGB", (fw, fh), (14, 16, 26))
    fd = ImageDraw.Draw(fl)
    fd.rectangle([0, 0, fw, 48], fill=(26, 30, 50))
    fd.text((18, 12), "실제 홀로크롤 던전 바닥 위 15종족 전체 도열 (2× 확대) — 원작 돌죽 ↔ 홀로크롤 15종(C-v2) ↔ 50px 노엘 석상", fill=(248, 250, 255), font=f_h2)
    room2x = up(room, 2)
    rx, ry = (fw - room2x.width) // 2, 62
    fl.paste(room2x.convert("RGB"), (rx, ry))
    fd.text((rx + 8, ry + room2x.height + 8), "원작돌죽", fill=(180, 194, 224), font=f_xs)
    short_lbls = ["인간", "와타메", "단원", "페블", "스콘부", "35P", "오리", "노우사기", "포요요", "보로스", "오토모", "타코", "챠티니", "요릭", "넥코"]
    for i, sl in enumerate(short_lbls):
        lx = rx + (2 + i) * 64 - 8 + (64 - int(fd.textlength(sl, font=f_xs))) // 2
        col_t = (110, 232, 175) if i < 5 else ((250, 212, 102) if i < 10 else (246, 146, 186))
        fd.text((lx, ry + room2x.height + 8), sl, fill=col_t, font=f_xs)
    fd.text((rx + 17 * 64 + 14, ry + room2x.height + 8), "50px석상", fill=(180, 194, 224), font=f_xs)
    fl.save(OUT_DIR / "floor-lineup.png", "PNG")

    # 6x QA Sheet
    qw, qh = 5 * 224 + 20, 3 * 240 + 46
    qa = Image.new("RGB", (qw, qh), (18, 20, 32))
    qd = ImageDraw.Draw(qa)
    qd.rectangle([0, 0, qw, 38], fill=(28, 32, 52))
    qd.text((14, 9), "전 종족 15종 6× 픽셀 정밀 QA 시트 (C-v2 확정본 · semi=0 · 대칭 오차 0)", fill=(248, 250, 255), font=f_h2)
    for i, (name, im) in enumerate(bases.items()):
        r, c = divmod(i, 5)
        x0, y0 = 10 + c * 224, 46 + r * 240
        qd.rectangle([x0, y0, x0 + 214, y0 + 230], fill=(30, 34, 52), outline=(92, 108, 152))
        qd.text((x0 + 8, y0 + 5), f"{i + 1}. {name}", fill=(255, 242, 188), font=f_md)
        big = up(im, 6)
        qa.paste(big, (x0 + 11, y0 + 30), big)
    qa.save(OUT_DIR / "qa-6x-sheet.png", "PNG")

    print(f"EXPORT COMPLETE: {len(bases)} bases + {len(equips)} equips -> {OUT_DIR}")
    print("ALL QUALITY GATES PASSED (32x32, semi=0, cols<=32, mirror=0)!")


if __name__ == "__main__":
    main()
