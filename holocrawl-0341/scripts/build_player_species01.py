#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Finalized 15-Species 32x32 Paper-Doll Asset Exporter (6.3 Astra Pure-1x + Plan A++ 3-Tier Kit).

Self-contained verifier & equipment kit exporter:
- Audits 15 committed 6.3 Astra Pure-1x 32x32 RGBA player species bases -> preview/player-species01/assets/base/*.png
- Exports 113 Pure-1x 32x32 RGBA shared Pro v13 + Plan A++ equipment layers
  (51 base + 9 body_*_slim + 9 body_*_wide + 2 cloak_*_wide + 21 _magic + 21 _randart) -> preview/player-species01/assets/equip/*.png
- Loads per-species Plan A++ `doll_fit` rules from design/species0341.json (Single Source of Truth)
  and emits preview/player-species01/doll-fit-data.js (zero-CORS bounds & fit table for live HTML studios)
- Enforces automated gates:
    1. Exact 32x32 RGBA dimensions across all 15 bases + 113 equips (with orphan guards on both base/ & equip/)
    2. semi=0 (zero semi-transparent fringe pixels on all opaque sprites; shadow.png intentionally translucent)
    3. colors <= 32 per sprite
    4. Exact cx=15.5 pixel-for-pixel mirror symmetry (0 mismatches) across all 41 symmetric equipment overlays
       (23 original + 8 symmetric body_*_slim + 8 symmetric body_*_wide + 2 cloak_*_wide)
    5. 0.0px axis drift across all 13 straight/polearm weapons (Normal/Magic/Randart = 39 checks)
- Renders Plan A++ fitted reference sheets (roster-sheet.png, floor-lineup.png, qa-6x-sheet.png, equip-catalog.png) and manifest.json.
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DESIGN_SPECIES_JSON = ROOT / "design" / "species0341.json"
OUT_DIR = ROOT / "preview" / "player-species01"
BASE_DIR = OUT_DIR / "assets" / "base"
EQUIP_DIR = OUT_DIR / "assets" / "equip"
DCSS_P = ROOT / "engine" / "upstream" / "crawl-ref" / "source" / "rltiles" / "player"
INK_RGBA = (22, 16, 34, 255)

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


def safe_shift(im: Image.Image, dx: int, dy: int) -> Image.Image:
    """Shift a 32x32 RGBA sprite while clamping against canvas edges so zero outline pixels clip."""
    bb = im.getbbox()
    if not bb:
        return im
    cdx = max(-bb[0], min(32 - bb[2], dx))
    cdy = max(-bb[1], min(32 - bb[3], dy))
    if cdx == 0 and cdy == 0:
        return im
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    out.alpha_composite(im, (cdx, cdy))
    return out


def split_shift_lr(im: Image.Image, dx_left: int, dx_right: int, dy: int = 0) -> Image.Image:
    """Shift left half (x<16) and right half (x>=16) independently with edge clamping (for boots & gloves)."""
    left = im.crop((0, 0, 16, 32))
    right = im.crop((16, 0, 32, 32))
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    lbb = left.getbbox()
    if lbb:
        ldx = max(-lbb[0], min(16 - lbb[2], dx_left))
        ldy = max(-lbb[1], min(32 - lbb[3], dy))
        out.alpha_composite(left, (ldx, ldy))
    rbb = right.getbbox()
    if rbb:
        rdx = max(-rbb[0], min(16 - rbb[2], dx_right))
        rdy = max(-rbb[1], min(32 - rbb[3], dy))
        out.alpha_composite(right, (16 + rdx, rdy))
    return out


def make_wide_sym(im: Image.Image, expand: int = 2, fill_waist: bool = True) -> Image.Image:
    """Expand a symmetric 32x32 body armor or cloak by +2*expand px while preserving center details, outline & mirror=0."""
    spx = im.load()
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    dpx = out.load()

    for y in range(32):
        row = [spx[x, y] for x in range(16)]
        if all(c[3] == 0 for c in row):
            continue
        new_half = [(0, 0, 0, 0)] * 16
        new_half[14] = row[14]
        new_half[15] = row[15]
        for x in range(expand, 14):
            new_half[x - expand] = row[x]
        for bx in range(14 - expand, 14):
            left_c = new_half[14 - expand - 1]
            right_c = row[14]
            if left_c[3] == 255 and right_c[3] == 255:
                fill_c = row[13] if (row[13][3] == 255 and row[13] != INK_RGBA) else (right_c if right_c != INK_RGBA else left_c)
                new_half[bx] = fill_c
            elif right_c[3] == 255:
                new_half[bx] = right_c
            elif left_c[3] == 255:
                new_half[bx] = left_c

        if fill_waist and 18 <= y <= 21 and new_half[14][3] == 255:
            fill_c = next((new_half[k] for k in range(13, 8, -1) if new_half[k][3] == 255 and new_half[k] != INK_RGBA), new_half[14])
            for x in range(8, 14):
                if new_half[x][3] == 0 or (x > 8 and new_half[x] == INK_RGBA and new_half[x - 1][3] == 255):
                    new_half[x] = INK_RGBA if x == 8 else fill_c
            if new_half[7][3] == 0:
                new_half[7] = INK_RGBA

        for x in range(16):
            dpx[x, y] = new_half[x]
            dpx[31 - x, y] = new_half[x]

    to_ink = []
    for y in range(32):
        for x in range(32):
            if dpx[x, y][3] == 0:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < 32 and 0 <= ny < 32 and dpx[nx, ny][3] == 255 and dpx[nx, ny] != INK_RGBA:
                        to_ink.append((x, y))
                        break
    for x, y in to_ink:
        dpx[x, y] = INK_RGBA
    return out


def make_wide_animal_skin(im: Image.Image) -> Image.Image:
    """Asymmetric draped pelt expanded cleanly for broad torsos (Poyoyo, Watamate, etc.) with unbroken #161022 outline."""
    bbox = im.getbbox()
    assert bbox is not None
    crop = im.crop(bbox)
    cw, ch = crop.size
    nw = min(22, cw + 5)
    stretched = crop.resize((nw, ch), Image.Resampling.NEAREST)
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    ox = (32 - nw) // 2
    out.alpha_composite(stretched, (ox, bbox[1]))
    dpx = out.load()
    marks = []
    for y in range(32):
        for x in range(32):
            if dpx[x, y][3] == 0:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < 32 and 0 <= ny < 32 and dpx[nx, ny][3] == 255 and dpx[nx, ny] != INK_RGBA:
                        marks.append((x, y))
                        break
    for x, y in marks:
        dpx[x, y] = INK_RGBA
    return out


def apply_curved_collar(im: Image.Image, neck_shade_map: dict[tuple[int, int, int, int], tuple[int, int, int, int]] | None = None) -> Image.Image:
    """
    Carve a natural curved U-neckline at y=15..16 (x=13..18) and apply a subtle 1px chin-cast neck shadow
    directly under the collar rim using existing PAL_PRO darker tones (zero new colors, mirror=0 preserved).
    """
    out = im.copy()
    px = out.load()
    for x in range(13, 19):
        if px[x, 15][3] == 255:
            px[x, 15] = (0, 0, 0, 0)
    for x in range(13, 19):
        if px[x, 16][3] == 255 and px[x, 15][3] == 0:
            px[x, 16] = INK_RGBA
    if neck_shade_map:
        for x in range(13, 19):
            c = px[x, 17]
            if c in neck_shade_map:
                px[x, 17] = neck_shade_map[c]
    return out


def trim_slim_top(im: Image.Image) -> Image.Image:
    """Clear protruding y=14..15 collar spikes on slim armors so cheeks never get poked, leaving a clean y=16 #161022 rim."""
    out = im.copy()
    px = out.load()
    for x in range(32):
        for y in (14, 15):
            px[x, y] = (0, 0, 0, 0)
    for x in range(32):
        if px[x, 16][3] == 255:
            px[x, 16] = INK_RGBA
    return out


def make_slim_sym_body(im: Image.Image, neck_shade_map: dict[tuple[int, int, int, int], tuple[int, int, int, int]] | None = None) -> Image.Image:
    """
    Build a tailored SLIM body armor variant (x=8..23, w=14..16, tucked shoulders with zero floating sleeves)
    for slender/petite mascots (sukonbu, 35p, nousagi, boros, otomo). Exact 0-mismatch mirror symmetry guaranteed.
    """
    spx = im.load()
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    dpx = out.load()

    for y in range(32):
        min_x = 9 if y <= 20 else 8
        row = [(0, 0, 0, 0)] * 16
        for x in range(min_x, 16):
            c = spx[x, y]
            if c[3] == 255:
                row[x] = c
        if 17 <= y <= 20 and row[14][3] == 255:
            fill_c = next((row[k] for k in range(14, 9, -1) if row[k][3] == 255 and row[k] != INK_RGBA), row[14])
            if y >= 18:
                row[8] = (0, 0, 0, 0)
                row[9] = (0, 0, 0, 0)
            if y == 17:
                row[9] = INK_RGBA
                if row[10][3] == 0:
                    row[10] = fill_c
            elif y in (18, 19, 20):
                row[10] = INK_RGBA
                if row[11][3] == 0 or row[11] == INK_RGBA:
                    row[11] = fill_c
        for x in range(16):
            dpx[x, y] = row[x]
            dpx[31 - x, y] = row[x]

    to_ink = []
    for y in range(32):
        for x in range(32):
            if dpx[x, y][3] == 0:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < 32 and 0 <= ny < 32 and dpx[nx, ny][3] == 255 and dpx[nx, ny] != INK_RGBA:
                        to_ink.append((x, y))
                        break
    for x, y in to_ink:
        dpx[x, y] = INK_RGBA
    return trim_slim_top(apply_curved_collar(out, neck_shade_map))


def make_slim_animal_skin(im: Image.Image, neck_shade_map: dict[tuple[int, int, int, int], tuple[int, int, int, int]] | None = None) -> Image.Image:
    """Trim overhanging left shoulder on asymmetric draped pelt for slim species with unbroken #161022 outline."""
    out = im.copy()
    px = out.load()
    for y in range(16, 21):
        for x in range(0, 9):
            px[x, y] = (0, 0, 0, 0)
    marks = []
    for y in range(32):
        for x in range(32):
            if px[x, y][3] == 0:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < 32 and 0 <= ny < 32 and px[nx, ny][3] == 255 and px[nx, ny] != INK_RGBA:
                        marks.append((x, y))
                        break
    for x, y in marks:
        px[x, y] = INK_RGBA
    return trim_slim_top(apply_curved_collar(out, neck_shade_map))


def compose_doll(
    base_im: Image.Image,
    equips: dict[str, Image.Image],
    fit: dict,
    *,
    cloak: str | None = None,
    body: str | None = None,
    boots: str | None = None,
    gloves: str | None = None,
    head: str | None = None,
    hand1: str | None = None,
    hand2: str | None = None,
) -> Image.Image:
    """Compose a 32x32 paper-doll sprite using exact Plan A++ 3-tier fit rules (1:1 parity with HTML studios)."""
    bfit = fit.get("body_fit", "standard")
    bx = int(fit.get("body_x", 0))
    by = int(fit.get("body_y", 0))
    gy = min(by, 1)
    h1x = int(fit.get("hand1_x", 0))
    h2x = int(fit.get("hand2_x", 0))
    haty = int(fit.get("hat_y", 0))
    bsp = int(fit.get("boots_spread", 0))
    bty = int(fit.get("boots_y", 0))
    cuty = fit.get("cut_bottom")

    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    out.alpha_composite(equips["shadow"])
    if cloak and cloak != "scarf_cyan":
        ck = f"{cloak}_wide" if bfit == "wide" else cloak
        out.alpha_composite(safe_shift(equips[ck], bx, 0))
    out.alpha_composite(base_im)
    if boots:
        if boots.startswith("barding_"):
            out.alpha_composite(safe_shift(equips[boots], bx, 0))
        else:
            out.alpha_composite(split_shift_lr(equips[boots], -bsp + bx, bsp + bx, bty))
    if body and bfit != "none":
        bk = f"{body}_{bfit}" if bfit in ("wide", "slim") else body
        bim = equips[bk].copy()
        if cuty:
            bim = cut_bottom(bim, int(cuty))
        out.alpha_composite(safe_shift(bim, bx, by))
    if cloak == "scarf_cyan":
        out.alpha_composite(safe_shift(equips["scarf_cyan"], bx, by))
    if gloves:
        out.alpha_composite(split_shift_lr(equips[gloves], h1x, h2x, gy))
    if head:
        out.alpha_composite(safe_shift(equips[head], bx, haty))
    if hand1:
        out.alpha_composite(safe_shift(equips[hand1], h1x, 0))
    if hand2 == "mirror_hand1" and hand1:
        out.alpha_composite(safe_shift(mirror_x(equips[hand1]), h2x, 0))
    elif hand2:
        out.alpha_composite(safe_shift(equips[hand2], h2x, 0))
    return out


def up(im: Image.Image, scale: int) -> Image.Image:
    return im.resize((im.width * scale, im.height * scale), Image.Resampling.NEAREST)


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


# ==============================================================================
# PALETTES (LOCKED C-v2 SPECIES + PRO v13 HUE-SHIFTED EQUIPMENT PALETTES)
# ==============================================================================
PAL_PRO = _t({
    # Deep plum-ink exterior outline (unbroken 1px silhouettes)
    "o": [22, 16, 34, 255],
    # Heroic Icy-Cyan -> Cerulean Steel -> Deep Navy (0x72 x Anokolisa Steel & Plate)
    "X": [255, 255, 255, 255],
    "w": [236, 250, 255, 255],
    "l": [166, 214, 240, 255],
    "m": [94, 138, 186, 255],
    "d": [50, 74, 118, 255],
    "D": [30, 40, 68, 255],
    # Warm Gold / Brass (Lemon Cream -> Heroic Gold -> Burnt Orange -> Chestnut)
    "y": [255, 246, 174, 255],
    "g": [244, 184, 52, 255],
    "G": [188, 98, 30, 255],
    "u": [98, 38, 22, 255],
    # Warm Cinnamon Wood / Leather / Buckler / Pelt
    "t": [252, 224, 156, 255],
    "n": [216, 138, 66, 255],
    "N": [148, 74, 38, 255],
    "k": [78, 34, 26, 255],
    "a": [246, 162, 62, 255],
    "A": [178, 86, 32, 255],
    # Vivid Crimson / Red Dragon / Heroic Cloak / Plume
    "h": [255, 148, 130, 255],
    "R": [222, 62, 74, 255],
    "r": [142, 28, 50, 255],
    "z": [74, 14, 34, 255],
    # Arcane Violet / Wizard Robe & Hat / Whip
    "v": [228, 164, 255, 255],
    "P": [160, 82, 220, 255],
    "p": [94, 40, 148, 255],
    "V": [48, 18, 84, 255],
    # Luminous Arcane Cyan / Crystal / Orb / Scarf
    "E": [162, 246, 255, 255],
    "c": [68, 198, 242, 255],
    "C": [34, 126, 202, 255],
    "B": [42, 86, 174, 255],
    "b": [24, 44, 102, 255],
    # Dark Slate / Shadow Cloak
    "S": [122, 134, 172, 255],
    "s": [70, 78, 114, 255],
    "Z": [38, 42, 68, 255],
    # Bone / Ivory Horns & Emerald Gem
    "f": [252, 244, 218, 255],
    "F": [204, 178, 136, 255],
    "e": [88, 232, 152, 255],
})

# DCSS 0.34.1 %enchant_variation tier palettes (Normal -> _MAGIC -> _RANDART)
PAL_MAGIC = {
    **PAL_PRO,
    # Electric Arcane Cobalt-Cyan Steel Blade + Ruby Haft + Bright Gold Trim
    "X": (255, 255, 255, 255),
    "w": (162, 248, 255, 255),
    "l": (64, 194, 255, 255),
    "m": (34, 108, 236, 255),
    "d": (24, 52, 158, 255),
    "D": (18, 26, 86, 255),
    "y": (255, 254, 214, 255),
    "g": (255, 220, 74, 255),
    "G": (218, 128, 32, 255),
    "u": (122, 46, 20, 255),
    "t": (255, 168, 174, 255),
    "n": (216, 48, 80, 255),
    "N": (142, 22, 54, 255),
    "k": (72, 12, 34, 255),
    "v": (196, 252, 255, 255),
    "P": (58, 178, 255, 255),
    "p": (28, 86, 198, 255),
    "E": (210, 255, 236, 255),
    "c": (68, 242, 168, 255),
    "C": (22, 164, 118, 255),
    "B": (14, 108, 86, 255),
}

PAL_RANDART = {
    **PAL_PRO,
    # Radiant Sun-Gold Blade + Emerald Guard + Royal Amethyst Haft + Ruby Orb
    "X": (255, 255, 238, 255),
    "w": (255, 242, 142, 255),
    "l": (255, 202, 56, 255),
    "m": (232, 134, 34, 255),
    "d": (164, 66, 28, 255),
    "D": (96, 28, 28, 255),
    "y": (212, 255, 238, 255),
    "g": (62, 242, 176, 255),
    "G": (20, 162, 126, 255),
    "u": (14, 84, 78, 255),
    "t": (244, 192, 255, 255),
    "n": (184, 86, 244, 255),
    "N": (112, 38, 174, 255),
    "k": (54, 16, 94, 255),
    "v": (255, 248, 186, 255),
    "P": (252, 188, 52, 255),
    "p": (188, 88, 26, 255),
    "h": (168, 255, 224, 255),
    "R": (56, 232, 164, 255),
    "r": (20, 148, 112, 255),
    "E": (255, 214, 232, 255),
    "c": (255, 72, 124, 255),
    "C": (176, 22, 74, 255),
    "B": (118, 16, 56, 255),
}

WEAPON_KEYS = [
    "hand1_dagger", "hand1_rapier", "hand1_katana", "hand1_sword", "hand1_greatsword",
    "hand1_battleaxe", "hand1_club", "hand1_hammer", "hand1_morningstar", "hand1_giant_club",
    "hand1_spear", "hand1_trident", "hand1_halberd", "hand1_scythe", "hand1_quarterstaff",
    "hand1_staff", "hand1_bow", "hand1_arbalest", "hand1_hand_cannon", "hand1_sling", "hand1_whip",
]

STRAIGHT_AXIS_WEAPONS = [
    "hand1_dagger", "hand1_sword", "hand1_greatsword",
    "hand1_battleaxe", "hand1_club", "hand1_hammer", "hand1_morningstar", "hand1_giant_club",
    "hand1_spear", "hand1_trident", "hand1_quarterstaff", "hand1_staff", "hand1_arbalest",
]

BODY_KEYS = [
    "body_animal_skin", "body_leather", "body_scale", "body_chain",
    "body_plate", "body_crystal_plate", "body_dragon_red", "body_dragon_gold", "body_robe",
]

WIDE_CLOAK_KEYS = ["cloak_red", "cloak_dark"]

SLIM_EQUIP_KEYS = [f"{k}_slim" for k in BODY_KEYS]
WIDE_EQUIP_KEYS = [f"{k}_wide" for k in BODY_KEYS] + [f"{k}_wide" for k in WIDE_CLOAK_KEYS]

# 1-step darker tone map within PAL_PRO for chin-cast neck shadow directly beneath the curved collar (zero new colors!)
PAL_NECK_SHADE = {
    PAL_PRO["X"]: PAL_PRO["l"], PAL_PRO["w"]: PAL_PRO["m"], PAL_PRO["l"]: PAL_PRO["d"], PAL_PRO["m"]: PAL_PRO["d"],
    PAL_PRO["y"]: PAL_PRO["G"], PAL_PRO["g"]: PAL_PRO["G"], PAL_PRO["G"]: PAL_PRO["u"],
    PAL_PRO["t"]: PAL_PRO["N"], PAL_PRO["n"]: PAL_PRO["N"], PAL_PRO["N"]: PAL_PRO["k"], PAL_PRO["a"]: PAL_PRO["A"], PAL_PRO["A"]: PAL_PRO["k"],
    PAL_PRO["h"]: PAL_PRO["r"], PAL_PRO["R"]: PAL_PRO["r"], PAL_PRO["r"]: PAL_PRO["z"],
    PAL_PRO["v"]: PAL_PRO["p"], PAL_PRO["P"]: PAL_PRO["p"], PAL_PRO["p"]: PAL_PRO["V"],
    PAL_PRO["E"]: PAL_PRO["C"], PAL_PRO["c"]: PAL_PRO["C"], PAL_PRO["C"]: PAL_PRO["B"],
}

SYMMETRIC_EQUIP_KEYS = {
    "cloak_red", "cloak_dark", "cloak_red_wide", "cloak_dark_wide",
    "body_plate", "body_robe", "body_leather", "body_scale", "body_chain",
    "body_crystal_plate", "body_dragon_red", "body_dragon_gold",
    "body_plate_slim", "body_robe_slim", "body_leather_slim", "body_scale_slim", "body_chain_slim",
    "body_crystal_plate_slim", "body_dragon_red_slim", "body_dragon_gold_slim",
    "body_plate_wide", "body_robe_wide", "body_leather_wide", "body_scale_wide", "body_chain_wide",
    "body_crystal_plate_wide", "body_dragon_red_wide", "body_dragon_gold_wide",
    "boots_iron", "boots_leather", "gloves_leather", "gloves_gauntlet",
    "barding_leather", "barding_plate",
    "head_helm", "head_hat", "head_hat_tako", "head_cap", "head_crown",
    "head_iron_helm", "head_horned_helm",
}


def remap_palette(
    im: Image.Image,
    src_pal: dict[str, tuple[int, int, int, int]],
    dst_pal: dict[str, tuple[int, int, int, int]],
) -> Image.Image:
    rgba_to_key = {rgba: k for k, rgba in src_pal.items()}
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    spx, dpx = im.load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            c = spx[x, y]
            if c[3] == 0:
                continue
            dpx[x, y] = dst_pal[rgba_to_key[c]]
    return out


# ==============================================================================
# SHARED PRO v13 + PLAN A++ 3-TIER EQUIPMENT KIT (51 BASE + 9 SLIM + 11 WIDE + 42 ENCHANT = 113 PNGs)
# ==============================================================================
def build_equipment() -> dict[str, Image.Image]:
    eq: dict[str, Image.Image] = {}

    c_shadow = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    ImageDraw.Draw(c_shadow).ellipse([8, 28, 23, 31], fill=(10, 8, 20, 160))
    eq["shadow"] = c_shadow

    eq["body_animal_skin"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", ".........ooooo..................",
        "........otttaaao................", ".......otAakaaaaoo..............",
        ".......oAaoaaataaaoo............", "........oo.oAakaaAaaao..........",
        "...........oNataakaaAo..........", "...........oNkkNnaaNko..........",
        "..........oAAaataaAAko..........", "..........oAaoaAoaAoko..........",
        "...........oo..o..ooo...........", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["body_leather"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........oooo...",
        "........otnnNooo", ".......otNnnNtnn", "......oNnnokNtnn", "......oNkko.oNtn",
        ".......ooo..oNNn", "..........ookgyg", ".........oNnnNtn", ".........oNkkNNn",
        ".........okookko", "..........oo..oo", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["body_scale"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........oooo...",
        "........owlDmooo", ".......oDlmDlmDl", "......oDmDoDlmDl", "......oDDDo.oDlm",
        ".......ooo..oDml", "..........oonNgG", ".........oDlmDlm", ".........oDmlDml",
        ".........oDDoDDd", "..........oo..oo", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["body_chain"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........oooo...",
        "........owlmmooo", ".......omlwmlmlw", "......omlmodlwml", "......odmmo.omlw",
        ".......ooo..olml", "..........oobBgy", ".........omlmlBc", ".........odmlmBB",
        ".........oddomBb", "..........oo..oo", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["body_plate"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........oooo...",
        "........oXwllooo", ".......oXlmllwll", "......odmlodlwcc", "......odddo.odBB",
        ".......ooo..odml", "..........ooGgyg", ".........odmllwl", ".........odmmlll",
        ".........oDDoodd", "..........oo..oo", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["body_crystal_plate"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "........ooooo...",
        ".......oEXwXcooo", "......oEcEXwwEcw", "......oCcEoCEwXc", "......oCCoo.oCEw",
        ".......ooo..oCcE", "..........ooCCEE", ".........oCcEXwc", ".........oCccEEc",
        ".........oCCooCc", "..........oo..oo", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["body_dragon_red"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "........oo......", ".......ohRooo...",
        ".......ohRRRrooo", "......orRhrRRRgy", "......oRrroRRRyg", "......ozzo..oRgy",
        ".......oo...orRg", "..........ooorgy", ".........oRrRRgy", ".........orRrrgG",
        ".........ozzooRr", "..........oo..oo", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["body_dragon_gold"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "........oo......", ".......oygooo...",
        ".......oyggGgooo", "......oGggGgggyR", "......oGggoGggRh", "......ouuo..oGyR",
        ".......oo...oGgg", "..........ooGGgy", ".........oGggGyg", ".........oGggGgg",
        ".........ouuooGG", "..........oo..oo", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["body_robe"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........oooo...",
        "........ovvPPooo", ".......ovPPPvPgG", "......ovPPooPPyG", "......opPo.ovPgG",
        ".......oo..ooGyy", "..........opvPgG", ".........opvPPyG", ".........opPPPgG",
        "........oVvpPPyG", "........oVpPPPgG", "........oVVpGgyy", ".........ooooooo",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["cloak_red"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........ooooooo",
        "........ohRRRRRR", ".......ohRRRRrrr", "......ohRRRrrrrr", "......ohRRrrzrrr",
        ".....ohRRrRzrrrr", ".....ohRRrRzrrrr", ".....oRRrRrRzrrr", "....ohRrRrRrRzrr",
        "....oRRrRrRrRzrr", "....oRrRrRrRrzrr", "....oRzrRzRrRzrr", ".....oooorRroooo",
        ".........ooo....", "................", "................", "................",
    ], PAL_PRO)

    eq["cloak_dark"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", ".........ooooooo",
        "........oSssssss", ".......oSsssssZZ", "......oSssssZZZZ", "......oSsssZZZZZ",
        ".....oSsssZZZZZZ", ".....oSsssZsZZZZ", ".....oSssZsZZZZZ", "....oSssZsZZZZZZ",
        "....oSsZZsZZZsZZ", "....oSZZsZZZsZZZ", "....oSZZsZZZsZZZ", ".....oooZsZsoooo",
        ".........ooo....", "................", "................", "................",
    ], PAL_PRO)

    eq["scarf_cyan"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "..........oooooooooooo..........", ".........oEEccccccccCEo.........",
        ".........ocCcCCCCCCcCCo.........", "..........oooocCCcoooo..........",
        ".............oECEco.............", "............ocCcCCo.............",
        "............ocCCCo..............", "...........oECECo...............",
        "...........oCCCoo...............", "............ooo.................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["head_cap"] = parse_sym16([
        "................", "................", "...........ooooo", ".........ooBBccB",
        "........oBBcBccB", ".......oobBBBBBB", ".......oBGgggggy", "........oooooooo",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["head_crown"] = parse_sym16([
        "................", "................", "..........o....o", ".........oyo..oy",
        ".........oygooyg", ".........oggyggy", "........ooGGRgGg", ".........ooooooo",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["head_hat"] = parse_sym16([
        "...............o", "..............ov", ".............ovP", "............ovPP",
        "............opPP", "...........ooGgy", ".........oopvPPg", "..........oooooo",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)
    eq["head_hat_tako"] = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    eq["head_hat_tako"].paste(eq["head_hat"], (0, 3))

    eq["head_iron_helm"] = parse_sym16([
        "................", "................", "...........ooooo", ".........oomlwXw",
        "........omllwXww", ".......oodmllwll", ".......odmmllwll", "......oogGggGgyg",
        ".......oooooooow", ".......oD.....om", ".......oo......o", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["head_helm"] = parse_sym16([
        "................", "..............oo", ".............ohR", "............ohRR",
        "..........ooooog", ".........oomlwXw", "........omllwXww", "........odmlwlgg",
        "........odmllwgg", "........odmlllll", "........odmooooo", "........odmooDDo",
        "........odmooooo", ".........odmllmg", "..........oodmmg", "...........ooooo",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["head_horned_helm"] = parse_sym16([
        "................", ".....oo.........", "....offo........", "....ofFo...ooooo",
        ".....oFFoomlwXww", ".....oFFmmllwXww", "......ooomlwlggg", "........odmllwgg",
        "........odmlllll", "........odmooooo", "........odmooDDo", "........odmooooo",
        ".........odmllmg", "..........oodmmg", "...........ooooo", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["boots_leather"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "...........oooo.", "...........otno.", "..........onNno.",
        "..........oNNko.", "..........ooooo.", "................", "................",
    ], PAL_PRO)

    eq["boots_iron"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "...........oooo.", "...........olmo.", "..........owlmo.",
        "..........odlmo.", "..........ooooo.", "................", "................",
    ], PAL_PRO)

    eq["gloves_leather"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "......ooo.......",
        ".....otnNo......", ".....onNko......", "......ooo.......", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["gloves_gauntlet"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "......ooo.......",
        ".....owlmo......", ".....omldo......", "......ooo.......", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
    ], PAL_PRO)

    eq["barding_leather"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "..........oooooo", ".........ogntnnn",
        ".........oNntnnn", ".........oNnnngy", "..........oNnnnn", "..........oNNngG",
        "...........oNNnk", "............oooo", "................", "................",
    ], PAL_PRO)

    eq["barding_plate"] = parse_sym16([
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "................", "................",
        "................", "................", "..........oooooo", ".........ogmlwgy",
        ".........odmBBBc", ".........odmBBcE", "..........odmBBg", "..........odmmBB",
        "...........oodmG", "............oooo", "................", "................",
    ], PAL_PRO)

    eq["hand2_buckler"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        ".......................ooooo....", "......................owllmlo...",
        ".....................owltntmmo..", ".....................olntXntmo..",
        ".....................olnnNnlmo..", ".....................omkNNkmmo..",
        "......................omlddmo...", ".......................ooooo....",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand2_shield"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        ".......................oooooo...", "......................oyggggGo..",
        ".....................oyBccBggo..", ".....................ogBcXBBGo..",
        ".....................ogBccBBGo..", ".....................ogBBBBGGo..",
        ".....................ogBgyBBGo..", ".....................ogBBbbGGo..",
        "......................oGBbbGo...", ".......................oGBGo....",
        "........................oGo.....", ".........................o......",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand2_tower_shield"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", ".......................oooooo...",
        "......................oyggggGo..", ".....................oytntntGgo.",
        ".....................ogntntnGgo.", ".....................ognnRhnGgo.",
        ".....................ognRgyRGgo.", ".....................ognnRrnGgo.",
        ".....................ogntNtnGgo.", ".....................ogGgygGGgo.",
        ".....................ognNknNGgo.", ".....................ognNknNGgo.",
        ".....................ogGNknGGgo.", ".....................oGGggggGGo.",
        "......................oGGuuGGo..", ".......................oooooo...",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand2_orb_light"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "........................oooo....", ".......................oEEcco...",
        "......................oEXEEcco..", "......................oEEccCCo..",
        "......................oEccCCBo..", ".......................oCgyGo...",
        "........................oooo....", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_dagger"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        ".....o..........................", "....oXo.........................",
        "....oXo.........................", "...oXwlo........................",
        "...oXlmo........................", "...oXlmo........................",
        "...oXlmo........................", "...oXldo........................",
        "..ogyggGo.......................", "....oGo.........................",
        "....oNo.........................", "....oNo.........................",
        "....ogo.........................", ".....o..........................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_rapier"] = parse_grid([
        "................................", "................................",
        ".....o..........................", "....oXo.........................",
        "....oXo.........................", "....oXo.........................",
        "....oXo.........................", "....oXo.........................",
        "....oXo.........................", "....oXo.........................",
        "....oXo.........................", "....oXo.........................",
        "....oXo.........................", "....oXo.........................",
        "....oXo.........................", "....oXo.........................",
        "....oXo.........................", "....oXo.........................",
        "..ogyggGo.......................", ".oyGoGo.........................",
        ".og.oNo.........................", ".oG.oNo.........................",
        "..oGggo.........................", "....ogo.........................",
        ".....o..........................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_katana"] = parse_grid([
        "..oo............................", "..oXo...........................",
        "..oXwo..........................", "..oXlo..........................",
        "...oXmo.........................", "...oXmo.........................",
        "...oXmo.........................", "...oXmo.........................",
        "...oXmo.........................", "....oXmo........................",
        "....oXmo........................", "....oXmo........................",
        "....oXmo........................", "....oXmo........................",
        "....oXmo........................", "....oXmo........................",
        "....oXmo........................", "...ooXdoo.......................",
        "...ogyGgo.......................", "....orRo........................",
        "....orRo........................", "....orRo........................",
        "....orRo........................", "....orRo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_sword"] = parse_grid([
        "................................", "................................",
        "................................", ".....o..........................",
        "....oXo.........................", "...oXwlo........................",
        "...oXlmo........................", "...oXlmo........................",
        "...oXlmo........................", "...oXlmo........................",
        "...oXlmo........................", "...oXlmo........................",
        "...oXlmo........................", "...oXlmo........................",
        "...oXlmo........................", "...oXlmo........................",
        "...oXlmo........................", "..ooXldoo.......................",
        ".ogygyggGo......................", "..ooGGgoo.......................",
        "....oNo.........................", "....oNo.........................",
        "....oGo.........................", "....ogo.........................",
        ".....o..........................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_greatsword"] = parse_grid([
        ".....o..........................", "....oXo.........................",
        "...oXwlo........................", "..oXwlmmo.......................",
        "..oXwldmo.......................", "..oXwldmo.......................",
        "..oXwldmo.......................", "..oXwldmo.......................",
        "..oXwldmo.......................", "..oXwldmo.......................",
        "..oXwldmo.......................", "..oXwldmo.......................",
        "..oXwldmo.......................", "..oXwldmo.......................",
        "..oXwldmo.......................", "..oXwldmo.......................",
        ".ooXwldmoo......................", "ogygyggGgGo.....................",
        ".ooGGgGGoo......................", "....oNo.........................",
        "....oNo.........................", "....oNo.........................",
        "....oNo.........................", "....ogo.........................",
        "....oGo.........................", ".....o..........................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_battleaxe"] = parse_grid([
        ".....oo.........................", ".oo.oXwo.oo.....................",
        "oXwoolloowXo....................", "oXlmoGgomlXo....................",
        "oXmdogyodmXo....................", "oXmdogyodmXo....................",
        "oXmdogyodmXo....................", "oXmdoGgodmXo....................",
        "oXlo.on.olXo....................", "oXdo.oN.odXo....................",
        ".oo..oo..oo.....................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_club"] = parse_grid([
        "................................", "................................",
        "................................", "....oooo........................",
        "...otnnNo.......................", "..otnNnnNo......................",
        "..otNlmNko......................", "..otnnNnko......................",
        "..otNlmNko......................", "...otnNko.......................",
        "...ooNkoo.......................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....oNko........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_hammer"] = parse_grid([
        ".....oo.........................", ".oooooooooo.....................",
        "oXwwlgyllwXo....................", "owwlmgymlwwo....................",
        "olmmmgGmmmlo....................", "olmmdgGdmmlo....................",
        "omdddgGdddmo....................", "oddDmGgmDddo....................",
        ".oooogGoooo.....................", "....ogGo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_morningstar"] = parse_grid([
        ".....oo.........................", ".oo.oXwo.oo.....................",
        "oXwoowwoowXo....................", ".oomlwmlmoo.....................",
        "oXwlmgymldXo....................", "oXwlmgGmldXo....................",
        ".oomdmdmdoo.....................", "oXooogGgooXo....................",
        ".oo.ogGo.oo.....................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_giant_club"] = parse_grid([
        "....oooo........................", "...otnnNo.......................",
        "oXotnNnnNoXo....................", "..otNnnNko......................",
        "oXodlmmdmoXo....................", "..otnNnnNo......................",
        "oXotnNnnNoXo....................", "..otNnnNko......................",
        "oXodlmmdmoXo....................", "..otNnnNko......................",
        "oXotnNnNkoXo....................", "...otNnko.......................",
        "...ooNkoo.......................", "....ogGo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_spear"] = parse_grid([
        ".....oo.........................", "....oXwo........................",
        "....oXlo........................", "...oXwlmo.......................",
        "...oXwlmo.......................", "...oXwlmo.......................",
        "...oXlmdo.......................", "....oXdo........................",
        "....ogGo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_trident"] = parse_grid([
        ".....oo.........................", ".o..oXwo..o.....................",
        "oXo.oXlo.oXo....................", "oXo.oXmo.oXo....................",
        "oXo.oXmo.oXo....................", "oXloogGoolXo....................",
        ".oXlgygglXo.....................", "..ooGGgGoo......................",
        "....ogGo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_halberd"] = parse_grid([
        ".....oo.........................", "....oXwo........................",
        "....oXlo........................", ".ooooXmo........................",
        "oXwloXmo.oo.....................", "oXwlmgGowXo.....................",
        "oXwlmgGoXlo.....................", "oXwlmgGooo......................",
        "oXwlonNo........................", "oXldonNo........................",
        ".oXoonNo........................", "..o.onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_scythe"] = parse_grid([
        "..oooooo........................", ".oXwwwlgo.......................",
        "oXwwllggo.......................", "oXwlmogGo.......................",
        "oXwldonNo.......................", "oXwmoonNo.......................",
        "oXwdoonNo.......................", "oXlo.onNo.......................",
        "oXwo.onNo.......................", "oXo..onNo.......................",
        "oXo..onNo.......................", ".o...onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....onNo.......................", ".....onNo.......................",
        ".....ogGo.......................", "......oo........................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_quarterstaff"] = parse_grid([
        "................................", "................................",
        "................................", ".....oo.........................",
        "....olmo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....ogGo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....olmo........................",
        "....onNo........................", ".....oo.........................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_staff"] = parse_grid([
        "....oooo........................", "...oEEEco.......................",
        "..oEXXEcCo......................", "..oEXXccCo......................",
        "..oEcccCCo......................", "..ocCCCBCo......................",
        "..ogoCCogo......................", "...ogyygo.......................",
        "....ogGo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....ogGo........................", ".....oo.........................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_bow"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", ".....oo.........................",
        "....otno........................", "...otnNo........................",
        "..otNnoX........................", ".otNno.l........................",
        ".onNo..l........................", "otNo...l........................",
        "onNo...l........................", "onNo...l........................",
        ".onNo..l........................", "..onNo.l........................",
        "...oNo.l........................", "...oNo.l........................",
        "..onNo.l........................", ".onNno.l........................",
        "..otNnoX........................", "...otnNo........................",
        "....otno........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_arbalest"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        ".....oo.........................", "....oXwo........................",
        "....oXlo........................", "....oXmo........................",
        "...ooXmoo.......................", ".oowXllwwoo.....................",
        "oXlmoXmomlXo....................", "oo.lonNol.oo....................",
        "...lonNol.......................", "....ogGo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "....onNo........................",
        "....onNo........................", "...ooNkoo.......................",
        "....oooo........................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_hand_cannon"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "..ooooo.........................", ".oywllmooo......................",
        ".ogmmdwlmyo.....................", ".oGddmddGyo.....................",
        "..oooo..........................", "....onNo........................",
        "....onNo........................", ".....oo.........................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_sling"] = parse_grid([
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
        "...ooo..........................", "..otnNo.........................",
        "...onNo.........................", "...onNo.........................",
        "..on..no........................", ".on..no.........................",
        "onwXlo..........................", "oNmlmo..........................",
        ".oooo...........................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    eq["hand1_whip"] = parse_grid([
        "..ooo...........................", ".ovPvo..........................",
        "ovPoPvo.........................", "oPo.oPo.........................",
        "oPo..oPo........................", ".oPo.oPo........................",
        "..oPooPo........................", "...oPvo.........................",
        "..oPooPo........................", ".oPo.oPo........................",
        "oPo..oPo........................", "oPo..oPo........................",
        "oPo..oPo........................", ".oPo.oPo........................",
        ".oPooPo.........................", "oPo.oPo.........................",
        "oPo.ogGo........................", "oPo.onNo........................",
        "oPo.onNo........................", "oPo.onNo........................",
        ".oPoonNo........................", ".oRoonNo........................",
        "oRo.ogGo........................", "oho..oo.........................",
        ".oXo............................", "..o.............................",
        "................................", "................................",
        "................................", "................................",
        "................................", "................................",
    ], PAL_PRO)

    # Plan A++ 3-tier armor variants (slim / standard / wide) with curved U-collar + chin-cast neck shadow
    for bk in BODY_KEYS:
        raw_body = eq[bk]
        eq[bk] = apply_curved_collar(raw_body, PAL_NECK_SHADE)
        eq[f"{bk}_slim"] = (
            make_slim_animal_skin(raw_body, PAL_NECK_SHADE) if bk == "body_animal_skin"
            else make_slim_sym_body(raw_body, PAL_NECK_SHADE)
        )
        wide_raw = (
            make_wide_animal_skin(raw_body) if bk == "body_animal_skin"
            else make_wide_sym(raw_body, expand=2, fill_waist=True)
        )
        eq[f"{bk}_wide"] = apply_curved_collar(wide_raw, PAL_NECK_SHADE)
    for ck in WIDE_CLOAK_KEYS:
        eq[f"{ck}_wide"] = make_wide_sym(eq[ck], expand=2, fill_waist=False)
    # Seat scarf_cyan strictly at the neckline (y=16..25 instead of y=14..23) so it never covers mouths/beaks!
    eq["scarf_cyan"] = safe_shift(eq["scarf_cyan"], 0, 2)

    # DCSS 0.34.1 %enchant_variation weapon tiers (_magic & _randart) for all 21 weapons
    for wk in WEAPON_KEYS:
        eq[f"{wk}_magic"] = remap_palette(eq[wk], PAL_PRO, PAL_MAGIC)
        eq[f"{wk}_randart"] = remap_palette(eq[wk], PAL_PRO, PAL_RANDART)

    return eq


# ==============================================================================
# COMMITTED 15 SPECIES BASES (6.3 Astra Pure-1x NATIVE <= 32x32)
# ==============================================================================
def load_species_config() -> tuple[list[dict], dict[str, dict]]:
    data = json.loads(DESIGN_SPECIES_JSON.read_text(encoding="utf-8"))
    sp_list = data["species"]
    assert len(sp_list) == 15, f"Expected 15 species in {DESIGN_SPECIES_JSON}, got {len(sp_list)}"
    fits = {sp["key"]: sp["doll_fit"] for sp in sp_list}
    return sp_list, fits


def load_species_bases(sp_list: list[dict]) -> dict[str, Image.Image]:
    """Load & preserve all 15 committed 6.3 Astra Pure-1x 32x32 RGBA player species base PNGs."""
    bases: dict[str, Image.Image] = {}
    for sp in sp_list:
        key = sp["key"]
        p = BASE_DIR / f"{key}.png"
        assert p.exists(), f"Missing 6.3 Astra base sprite: {p}"
        im = Image.open(p).convert("RGBA")
        bb = im.getbbox()
        assert bb is not None, f"Empty base sprite: {p}"
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        assert w >= 14 and h >= 20, f"Base sprite {key} silhouette too small: {w}x{h}"
        bases[key] = im
    return bases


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
def audit_weapon_axis(name: str, im: Image.Image) -> float:
    px = im.load()
    centers = sorted(set(
        (min(xs) + max(xs)) / 2.0
        for y in range(32)
        if (xs := [x for x in range(32) if px[x, y][3] > 0])
    ))
    assert len(centers) == 1, f"{name}: non-uniform straight weapon center axis: {centers}"
    return centers[0]


def render_equip_catalog(
    bases: dict[str, Image.Image],
    equips: dict[str, Image.Image],
    fits: dict[str, dict],
    out_path: Path,
) -> None:
    f_h1 = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 21)
    f_h2 = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 14)
    f_sm = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 11)
    f_xs = load_font(r"C:\Windows\Fonts\malgun.ttf", 10)

    def d(sp_key: str, **kw) -> Image.Image:
        return compose_doll(bases[sp_key], equips, fits[sp_key], **kw)

    sections = [
        ("표준 갑옷 9종 (Human · Standard) + Plan A++ 슬림/와이드 샘플 (3단 체형 자동 적용)", (94, 228, 164), [
            ("야수가죽", d("human", body="body_animal_skin")),
            ("가죽갑옷", d("human", body="body_leather")),
            ("미늘갑옷", d("human", body="body_scale")),
            ("사슬갑옷", d("human", body="body_chain")),
            ("판금갑옷", d("human", body="body_plate")),
            ("수정판금", d("human", body="body_crystal_plate")),
            ("적룡비늘", d("human", body="body_dragon_red")),
            ("황금용비늘", d("human", body="body_dragon_gold")),
            ("마법로브", d("human", body="body_robe")),
            ("와이드판금", d("danin", body="body_plate")),
            ("와이드가죽", d("nekko", body="body_leather")),
        ]),
        ("망토·스카프 (3+2 Wide) + 머리 6종 (소프트 3 · 투구 3 · 종족별 hatY 자동 보정)", (110, 212, 255), [
            ("붉은망토", d("human", cloak="cloak_red")),
            ("암흑망토", d("human", cloak="cloak_dark")),
            ("와이드망토", d("watamate", cloak="cloak_red", body="body_plate")),
            ("시안스카프", d("human", cloak="scarf_cyan")),
            ("베레모/캡", d("otomo", head="head_cap")),
            ("황금왕관", d("watamate", head="head_crown")),
            ("마법모자", d("takodachi", head="head_hat")),
            ("철제투구", d("danin", head="head_iron_helm")),
            ("기사투구", d("human", head="head_helm")),
            ("뿔투구", d("human", head="head_horned_helm")),
        ]),
        ("좌우분할 부츠(2) · 장갑(2) + 나가 바딩(2) + 방패·오브(4)", (252, 206, 88), [
            ("가죽부츠", d("human", boots="boots_leather")),
            ("철제부츠", d("human", boots="boots_iron")),
            ("분할부츠(W)", d("pebble", boots="boots_iron")),
            ("가죽장갑", d("human", gloves="gloves_leather")),
            ("강철건틀릿", d("danin", gloves="gloves_gauntlet")),
            ("가죽바딩(Na)", d("boros", boots="barding_leather")),
            ("판금바딩(Na)", d("boros", boots="barding_plate")),
            ("오크버클러", d("human", hand2="hand2_buckler")),
            ("카이트방패", d("human", hand2="hand2_shield")),
            ("파비스타워", d("pebble", hand2="hand2_tower_shield")),
            ("빛의오브", d("sukonbu", hand2="hand2_orb_light")),
        ]),
        ("주무기 21종 — 일반 / 매직(_magic) / 랜다트(_randart) 3단계 (1/2)", (246, 152, 194), [
            ("단검", d("human", hand1="hand1_dagger")),
            ("레이피어", d("nousagi", hand1="hand1_rapier")),
            ("카타나", d("nekko", hand1="hand1_katana")),
            ("장검", d("human", hand1="hand1_sword")),
            ("대검", d("human", hand1="hand1_greatsword")),
            ("전투도끼", d("watamate", hand1="hand1_battleaxe")),
            ("몽둥이", d("human", hand1="hand1_club")),
            ("대형망치", d("pebble", hand1="hand1_hammer")),
            ("철퇴/별퇴", d("human", hand1="hand1_morningstar")),
            ("거대곤봉", d("poyoyo", hand1="hand1_giant_club")),
            ("창", d("duck", hand1="hand1_spear")),
        ]),
        ("주무기 21종 (2/2) + 매직/랜다트 대표 샘플", (246, 152, 194), [
            ("삼지창", d("takodachi", hand1="hand1_trident")),
            ("할버드", d("boros", hand1="hand1_halberd")),
            ("대낫", d("human", hand1="hand1_scythe")),
            ("육척봉", d("human", hand1="hand1_quarterstaff")),
            ("지팡이", d("sukonbu", hand1="hand1_staff")),
            ("단궁", d("human", hand1="hand1_bow")),
            ("쇠뇌", d("human", hand1="hand1_arbalest")),
            ("핸드캐논", d("otomo", body="body_leather", hand1="hand1_hand_cannon", hand2="mirror_hand1")),
            ("슬링", d("human", hand1="hand1_sling")),
            ("채찍", d("human", hand1="hand1_whip")),
            ("랜다트 대표", d("human", body="body_crystal_plate", hand1="hand1_greatsword_randart", hand2="hand2_tower_shield")),
        ]),
    ]

    cols = 11
    cw, ch = 122, 134
    w = 24 + cols * (cw + 8)
    h = 66 + len(sections) * (32 + ch + 10) + 12
    im = Image.new("RGB", (w, h), (14, 16, 26))
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 0, w, 56], fill=(24, 28, 48))
    dr.text((18, 10), "HoloCrawl Plan A++ 공용 장비 풀 카탈로그 (기본 51 + 슬림 9 + 와이드 11 + 매직 21 + 랜다트 21 = 총 113 PNG)", fill=(248, 250, 255), font=f_h1)
    dr.text((18, 36), "6.3 Astra 15종족 대응 · 3단 체형(_slim/std/_wide) + 곡선 칼라·턱그림자 + 좌우분할 부츠/장갑 + 경계클램프 · 대칭 41종 mirror=0 · 직선 무기 39종 drift=0", fill=(152, 234, 212), font=f_xs)

    cy = 66
    for sec_title, scol, items in sections:
        dr.ellipse([16, cy + 5, 26, cy + 15], fill=scol)
        dr.text((32, cy + 1), sec_title, fill=scol, font=f_h2)
        cy += 26
        for idx, (lbl, spr) in enumerate(items):
            x0 = 16 + idx * (cw + 8)
            dr.rounded_rectangle([x0, cy, x0 + cw, cy + ch], radius=8, fill=(28, 32, 50), outline=(66, 78, 112))
            s3 = up(spr, 3)
            im.paste(s3, (x0 + 13, cy + 6), s3)
            tw = dr.textlength(lbl, font=f_sm)
            dr.text((x0 + (cw - tw) // 2, cy + 112), lbl, fill=(244, 246, 255), font=f_sm)
        cy += ch + 14

    im.save(out_path, "PNG")


def main() -> None:
    BASE_DIR.mkdir(parents=True, exist_ok=True)
    EQUIP_DIR.mkdir(parents=True, exist_ok=True)

    sp_list, fits = load_species_config()
    bases = load_species_bases(sp_list)
    equips = build_equipment()

    # Explicit inventory & gate count assertions (prevents silent drift)
    assert len(bases) == 15 and len(set(bases.keys())) == 15, f"Expected 15 unique bases, got {len(bases)}"
    assert len(SLIM_EQUIP_KEYS) == 9 and len(WIDE_EQUIP_KEYS) == 11, "Slim/Wide key count mismatch"
    assert len(equips) == 113, f"Expected 113 equipment PNGs (51+9+11+42), got {len(equips)}"
    assert len(SYMMETRIC_EQUIP_KEYS) == 41, f"Expected 41 symmetric equips, got {len(SYMMETRIC_EQUIP_KEYS)}"

    # Guard against orphan PNGs in BASE_DIR and remove unexpected orphans in EQUIP_DIR
    expected_base_files = {f"{k}.png" for k in bases}
    for existing in BASE_DIR.glob("*.png"):
        assert existing.name in expected_base_files, f"Unexpected orphan base PNG: {existing}"
    expected_equip_files = {f"{k}.png" for k in equips}
    for existing in EQUIP_DIR.glob("*.png"):
        if existing.name not in expected_equip_files:
            existing.unlink()

    manifest = {
        "standard": "6.3 Astra Pure-1x Bases + Plan A++ 3-Tier Adaptive Equipment Fit Kit (32x32 Pure-1x RGBA)",
        "version": "3.1.0",
        "center_x": 15.5,
        "hand1_grip": [6, 21],
        "hand2_grip": [25, 21],
        "base_count": len(bases),
        "equip_count": len(equips),
        "base_equip_count": len(equips) - len(SLIM_EQUIP_KEYS) - len(WIDE_EQUIP_KEYS) - 2 * len(WEAPON_KEYS),
        "slim_equip_count": len(SLIM_EQUIP_KEYS),
        "wide_equip_count": len(WIDE_EQUIP_KEYS),
        "weapon_count": len(WEAPON_KEYS),
        "weapon_tiers": ["normal", "magic", "randart"],
        "doll_fit": fits,
        "bases": {},
        "equips": {},
        "passed": True,
    }

    # Audit all 15 committed 6.3 Astra base sprites (preserve exact PNG bytes!)
    for key, im in bases.items():
        info = audit_sprite(f"base/{key}", im, allow_semi=False, mirror_ymax=None)
        bb = im.getbbox()
        info["bbox"] = list(bb) if bb else [0, 0, 0, 0]
        info["path"] = f"assets/base/{key}.png"
        info["doll_fit"] = fits[key]
        manifest["bases"][key] = info

    # Audit & save all 113 shared equipment overlays (51 base + 9 slim + 11 wide + 21 _magic + 21 _randart)
    straight_all = set(STRAIGHT_AXIS_WEAPONS) | {f"{w}_magic" for w in STRAIGHT_AXIS_WEAPONS} | {f"{w}_randart" for w in STRAIGHT_AXIS_WEAPONS}
    assert len(straight_all) == 39, f"Expected 39 straight weapon tiers, got {len(straight_all)}"
    equip_bounds: dict[str, list[int]] = {}
    for key, im in equips.items():
        allow_semi = key == "shadow"
        m_ymax = 32 if key in SYMMETRIC_EQUIP_KEYS else None
        info = audit_sprite(f"equip/{key}", im, allow_semi=allow_semi, mirror_ymax=m_ymax)
        if key in straight_all:
            info["axis_cx"] = audit_weapon_axis(f"equip/{key}", im)
        bb = im.getbbox()
        equip_bounds[key] = list(bb) if bb else [0, 0, 32, 32]
        if key.startswith("boots_") or key.startswith("gloves_"):
            lbb = im.crop((0, 0, 16, 32)).getbbox()
            rbb = im.crop((16, 0, 32, 32)).getbbox()
            equip_bounds[f"{key}__L"] = list(lbb) if lbb else [0, 0, 16, 32]
            equip_bounds[f"{key}__R"] = list(rbb) if rbb else [0, 0, 16, 32]
        out_p = EQUIP_DIR / f"{key}.png"
        im.save(out_p, "PNG")
        info["bbox"] = equip_bounds[key]
        info["path"] = f"assets/equip/{key}.png"
        manifest["equips"][key] = info

    species_rules = {
        sp["key"]: {
            "size": sp["size"],
            "disabled_slots": sp["disabled_slots"],
            "extra_slots": sp.get("extra_slots", []),
            "paperdoll_rules": sp["paperdoll_rules"],
        }
        for sp in sp_list
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "doll-fit-data.js").write_text(
        "// Auto-generated from design/species0341.json by scripts/build_player_species01.py — zero-CORS SSOT fit, rules & bbox table.\n"
        "window.HOLOCRAWL_DOLL_FIT = " + json.dumps({"dollFit": fits, "speciesRules": species_rules, "equipBounds": equip_bounds}, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )

    # Render summary reference sheets inside preview/player-species01/
    f_h1 = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 22)
    f_h2 = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 15)
    f_md = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 13)
    f_sm = load_font(r"C:\Windows\Fonts\malgun.ttf", 11)
    f_xs = load_font(r"C:\Windows\Fonts\malgunbd.ttf", 10)

    S = equips["shadow"]

    def d(sp_key: str, **kw) -> Image.Image:
        return compose_doll(bases[sp_key], equips, fits[sp_key], **kw)

    tiers = [
        ("초급 · 입문 (Simple · 5종) — 6.3 Astra 눈 정리·중앙정렬 + Plan A++ 3단 체형 핏", (96, 224, 158), [
            ("1. 인간 (Hu)", "일반 리스너 · 탐험 회복", "STD · 풀슬롯 만능",
             stack(S, bases["human"]), d("human", cloak="cloak_red", body="body_plate", boots="boots_iron", gloves="gloves_gauntlet", head="head_helm", hand1="hand1_sword", hand2="hand2_shield"), "기사 풀셋"),
            ("2. 와타메이트 (Mi)", "와타메 · 반사 뿔 박치기", "WIDE · 투구X·양뿔 보존",
             stack(S, bases["watamate"]), d("watamate", cloak="cloak_red", body="body_plate", boots="boots_iron", hand1="hand1_battleaxe", hand2="hand2_shield"), "도끼+방패"),
            ("3. 백은 기사단원 (MD)", "노엘 · 유물 인챈트·중갑마법", "WIDE · 규동그릇→풀슬롯",
             stack(S, bases["danin"]), d("danin", cloak="cloak_red", body="body_scale", boots="boots_iron", hand1="hand1_battleaxe", hand2="hand2_buckler"), "미늘+버클러"),
            ("4. 페블 (Gr)", "비쥬 · 돌몸 AC·독/석화 면역", "WIDE · 이마 보석+14Lv비행",
             stack(S, bases["pebble"]), d("pebble", cloak="cloak_red", body="body_dragon_gold", boots="boots_iron", head="head_crown", hand1="hand1_hammer", hand2="hand2_tower_shield"), "황금용+망치"),
            ("5. 스콘부 (DE)", "후부키 · 마나재생·순수마법", "SLIM · 슬림로브+지팡이",
             stack(S, bases["sukonbu"]), d("sukonbu", cloak="cloak_red", body="body_robe", head="head_hat", hand1="hand1_staff", hand2="hand2_orb_light"), "대마법사"),
        ]),
        ("중급 (Intermediate · 5종) — 동물 신체 특성 = 원작 장비 제한 + 3단 체형 맞춤", (250, 208, 92), [
            ("6. 35P (Dj)", "미코 · 불저항++·랜덤HP마법", "SLIM · 신발X·화염부유",
             stack(S, bases["35p"]), d("35p", body="body_robe", hand1="hand1_staff_magic"), "매직 지팡이"),
            ("7. 스바루도 오리 (Te)", "스바루 · 부리/발톱·7Lv비행", "WIDE · 투구X·신발X",
             stack(S, bases["duck"]), d("duck", body="body_leather", hand1="hand1_spear", hand2="hand2_buckler"), "가죽+창"),
            ("8. 노우사기 (Sp)", "페코라 · 이속1.6배·투명감지", "SLIM · 소형 슬림로브·레이피어",
             stack(S, bases["nousagi"]), d("nousagi", cloak="cloak_dark", body="body_robe", head="head_cap", hand1="hand1_rapier", hand2="hand2_buckler"), "레이피어"),
            ("9. 포요요 (On)", "아야메 · 포션2배·취권난투", "WIDE · 대형 용비늘·거대곤봉",
             stack(S, bases["poyoyo"]), d("poyoyo", cloak="cloak_red", body="body_dragon_red", hand1="hand1_giant_club"), "적룡+곤봉"),
            ("10. 보로스 (Na)", "크로니 · 독뱉기·꼬리조르기", "SLIM · 나가바딩+뱀꼬리",
             stack(S, bases["boros"]), d("boros", body="body_chain", boots="barding_plate", hand1="hand1_halberd", hand2="hand2_shield"), "바딩+할버드"),
        ]),
        ("상급 · 변칙 (Advanced · 5종) — 원작 돌죽 핵심 변칙 기믹 + 공식 시트 반영", (246, 126, 168), [
            ("11. 오토모 (Co)", "세실리아 · 쌍수+태엽기즈모", "SLIM · 슬림가죽·쌍캐논",
             stack(S, bases["otomo"]), d("otomo", cloak="cloak_red", body="body_leather", boots="boots_leather", hand1="hand1_hand_cannon", hand2="mirror_hand1"), "쌍수 캐논"),
            ("12. 타코다치 (Op)", "이나 · 반지 8개·촉수조르기", "NONE · 방어구0장·hatY+2",
             stack(S, bases["takodachi"]), d("takodachi", head="head_hat", hand1="hand1_staff_randart", hand2="hand2_orb_light"), "랜다트 지팡이"),
            ("13. 챠티니 (Fe)", "라오라 · 발톱·다중목숨 부활", "NONE · 장비 완전 0장",
             stack(S, bases["chattini"]), d("chattini"), "풀템 (0장)"),
            ("14. 요릭 (Po)", "시오리 · 보조방어구 6칸 빙의", "NONE · 방어구 자동HIDE",
             stack(S, bases["yorick"]), d("yorick", hand1="hand1_dagger_magic", hand2="hand2_buckler"), "매직 단검"),
            ("15. 넥코 (VS)", "네네 · 마나실드·마력흡수", "WIDE · 당근+bodyY+3",
             stack(S, bases["nekko"]), d("nekko", cloak="cloak_red", body="body_plate", boots="boots_iron", hand1="hand1_katana", hand2="hand2_shield"), "카타나+방패"),
        ]),
    ]

    card_w, card_h, pad_x, pad_y = 264, 212, 14, 14
    header_h, tier_lbl_h = 60, 28
    w = pad_x * 6 + card_w * 5
    h = header_h + 3 * (tier_lbl_h + card_h + pad_y) + 18
    canvas = Image.new("RGB", (w, h), (14, 16, 26))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle([0, 0, w, header_h], fill=(26, 30, 50))
    draw.text((18, 10), "HoloCrawl 최종 15종족 (5×3) — 6.3 Astra 순정 1× & Plan A++ 3단 체형 맞춤 장비(113 PNG)", fill=(248, 250, 255), font=f_h1)
    draw.text((18, 38), "15 Astra Base PNG + 51 기본 + 9 슬림 + 11 와이드 + 21 매직 + 21 랜다트 (총 128 PNG) · semi=0 · cols<=32 · 대칭 41종 mirror=0", fill=(156, 232, 215), font=f_sm)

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
    fd.text((18, 12), "실제 홀로크롤 던전 바닥 위 15종족 전체 도열 (2× 확대) — 원작 돌죽 ↔ 홀로크롤 15종(6.3 Astra + Plan A++) ↔ 50px 노엘 석상", fill=(248, 250, 255), font=f_h2)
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
    qd.text((14, 9), "전 종족 15종 6× 픽셀 정밀 QA 시트 (6.3 Astra 순정 1× NATIVE · semi=0 · cols<=32)", fill=(248, 250, 255), font=f_h2)
    for i, (name, im) in enumerate(bases.items()):
        r, c = divmod(i, 5)
        x0, y0 = 10 + c * 224, 46 + r * 240
        qd.rectangle([x0, y0, x0 + 214, y0 + 230], fill=(30, 34, 52), outline=(92, 108, 152))
        qd.text((x0 + 8, y0 + 5), f"{i + 1}. {name} ({fits[name]['body_fit'].upper()})", fill=(255, 242, 188), font=f_md)
        big = up(im, 6)
        qa.paste(big, (x0 + 11, y0 + 30), big)
    qa.save(OUT_DIR / "qa-6x-sheet.png", "PNG")

    # Full Equipment Catalog Sheet
    render_equip_catalog(bases, equips, fits, OUT_DIR / "equip-catalog.png")

    # Sync design/backgrounds0341.json -> preview/player-species01/backgrounds-data.js for zero-CORS studio loading
    bg_json_p = ROOT / "design" / "backgrounds0341.json"
    if bg_json_p.exists():
        bg_data = json.loads(bg_json_p.read_text(encoding="utf-8"))
        (OUT_DIR / "backgrounds-data.js").write_text(
            "// Auto-generated from design/backgrounds0341.json by scripts/build_player_species01.py\n"
            f"window.HOLOCRAWL_BACKGROUNDS = {json.dumps(bg_data, ensure_ascii=False, indent=2)};\n",
            encoding="utf-8",
        )

    print(f"EXPORT COMPLETE: {len(bases)} Astra bases + {len(equips)} equips (51 base + 9 slim + 11 wide + 21 magic + 21 randart) -> {OUT_DIR}")
    print("ALL QUALITY GATES PASSED (32x32, semi=0, cols<=32, 41 symmetric mirror=0, 39 straight axis_drift=0)!")


if __name__ == "__main__":
    main()
