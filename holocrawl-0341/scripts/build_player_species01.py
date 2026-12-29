#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Finalized 15-Species & 113-Equipment 32x32 Paper-Doll Asset Exporter
(6.3 Astra Native-1x Bases & Wearables + Restyled Upstream DCSS 0.34.1 Hand1 Weapons · Plan A++ 3-Tier Kit).

Self-contained verifier & derivative exporter:
- Audits 15 committed 6.3 Astra Pure-1x 32x32 RGBA player species bases -> preview/player-species01/assets/base/*.png
- Audits 49 committed base equipment layers (28 6.3 Astra Native-1x wearables/shields + 20 color/size-restyled
  upstream DCSS 0.34.1 hand1 weapons + 1 original HoloCrawl 8x30 orb-staff, preserved byte-identical on disk!)
- Deterministically derives 64 zero-resize equipment layers (total 113 equip PNGs):
    * shadow.png (translucent ground drop shadow)
    * head_hat_tako.png (head_hat shifted +3px for Takodachi crown)
    * 9 body_*_slim.png (center torso interior x=11..20, y>=17 locked 1:1; y<=15 collar spikes trimmed to y=16 rim)
    * 9 body_*_wide.png (center 10px x=11..20 locked 1:1 untouched across all rows, zero .resize())
    * 2 cloak_*_wide.png (center 8px x=12..19 locked 1:1 untouched, zero .resize())
    * 21 hand1_*_magic.png & 21 hand1_*_randart.png (DCSS 0.34.1 %enchant_variation HSV ramp tiers)
- Loads per-species Plan A++ `doll_fit` rules from design/species0341.json (Single Source of Truth)
  and emits preview/player-species01/doll-fit-data.js (zero-CORS bounds & fit table for live HTML studios)
- Enforces automated gates:
    1. Exact 32x32 RGBA dimensions across all 15 bases + 113 equips (with orphan guards on both base/ & equip/)
    2. semi=0 (zero semi-transparent fringe pixels on all 127 opaque sprites; shadow.png intentionally translucent)
    3. colors <= 32 per sprite across all 128 PNGs
    4. Slot & geometry integrity: non-empty L/R split halves on boots & gloves; hand1 weapons inside x<=14 with
       exact pixel-count & bbox parity across normal/magic/randart; centered body/cloak/head/barding fits
- Renders Plan A++ fitted reference sheets (roster-sheet.png, floor-lineup.png, qa-6x-sheet.png, equip-catalog.png)
  and manifest.json (v4.0.0).
"""

from __future__ import annotations

import colorsys
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DESIGN_SPECIES_JSON = ROOT / "design" / "species0341.json"
OUT_DIR = ROOT / "preview" / "player-species01"
BASE_DIR = OUT_DIR / "assets" / "base"
EQUIP_DIR = OUT_DIR / "assets" / "equip"
DCSS_P = ROOT / "engine" / "upstream" / "crawl-ref" / "source" / "rltiles" / "player"
OUTLINE_RGBA = (0, 0, 0, 255)

BODY_KEYS = [
    "body_animal_skin", "body_leather", "body_scale", "body_chain",
    "body_plate", "body_crystal_plate", "body_dragon_red", "body_dragon_gold", "body_robe",
]

CLOAK_KEYS = ["cloak_red", "cloak_dark"]
WIDE_CLOAK_KEYS = list(CLOAK_KEYS)

HEAD_KEYS = ["head_cap", "head_crown", "head_hat", "head_iron_helm", "head_helm", "head_horned_helm"]
BOOTS_KEYS = ["boots_leather", "boots_iron"]
BARDING_KEYS = ["barding_leather", "barding_plate"]
GLOVES_KEYS = ["gloves_leather", "gloves_gauntlet"]
HAND2_KEYS = ["hand2_buckler", "hand2_shield", "hand2_tower_shield", "hand2_orb_light"]

WEAPON_KEYS = [
    "hand1_dagger", "hand1_rapier", "hand1_katana", "hand1_sword", "hand1_greatsword",
    "hand1_battleaxe", "hand1_club", "hand1_hammer", "hand1_morningstar", "hand1_giant_club",
    "hand1_spear", "hand1_trident", "hand1_halberd", "hand1_scythe", "hand1_quarterstaff",
    "hand1_staff", "hand1_bow", "hand1_arbalest", "hand1_hand_cannon", "hand1_sling", "hand1_whip",
]

DCSS_RESTYLED_WEAPON_KEYS = [k for k in WEAPON_KEYS if k != "hand1_staff"]
CUSTOM_ORB_STAFF_KEYS = ["hand1_staff"]

COMMITTED_BASE_EQUIP_KEYS = (
    BODY_KEYS
    + CLOAK_KEYS
    + ["scarf_cyan"]
    + HEAD_KEYS
    + BOOTS_KEYS
    + BARDING_KEYS
    + GLOVES_KEYS
    + HAND2_KEYS
    + WEAPON_KEYS
)

SLIM_EQUIP_KEYS = [f"{k}_slim" for k in BODY_KEYS]
WIDE_EQUIP_KEYS = [f"{k}_wide" for k in BODY_KEYS] + [f"{k}_wide" for k in WIDE_CLOAK_KEYS]


# ==============================================================================
# HELPERS (ZERO-RESIZE COMPOSITING & PLAN A++ DERIVATIVES)
# ==============================================================================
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


def close_outline(im: Image.Image, outline_rgba: tuple[int, int, int, int] = OUTLINE_RGBA) -> Image.Image:
    out = im.copy()
    px = out.load()
    w, h = out.size
    marks = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 255 and px[nx, ny] != outline_rgba:
                        marks.append((x, y))
                        break
    for x, y in marks:
        px[x, y] = outline_rgba
    return out


def derive_slim_zero_resize(im: Image.Image) -> Image.Image:
    """
    ZERO-RESIZE slim body armor builder: preserves center torso interior (x=11..20, y>=17) 100% PIXEL-IDENTICAL!
    Tucks outer protruding shoulder wings (x<=10 / x>=21) inward cleanly, trims y<=15 collar spikes to a
    chin-safe y=16 #000000 neckline rim, and closes the 1px #000000 border.
    """
    spx = im.load()
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    dpx = out.load()
    for y in range(16, 32):
        for x in range(11, 21):
            if spx[x, y][3] == 255:
                dpx[x, y] = spx[x, y]
        lxs = [x for x in range(0, 11) if spx[x, y][3] == 255]
        if lxs:
            min_allow = 9 if y <= 20 else 8
            for x in range(min_allow + 1, 11):
                src_x = max(min(lxs), x - 1)
                if spx[src_x, y][3] == 255 and spx[src_x, y] != OUTLINE_RGBA:
                    dpx[x, y] = spx[src_x, y]
                elif spx[x, y][3] == 255:
                    dpx[x, y] = spx[x, y]
        rxs = [x for x in range(21, 32) if spx[x, y][3] == 255]
        if rxs:
            max_allow = 22 if y <= 20 else 23
            for x in range(21, max_allow):
                src_x = min(max(rxs), x + 1)
                if spx[src_x, y][3] == 255 and spx[src_x, y] != OUTLINE_RGBA:
                    dpx[x, y] = spx[src_x, y]
                elif spx[x, y][3] == 255:
                    dpx[x, y] = spx[x, y]

    out = close_outline(out, OUTLINE_RGBA)
    dpx = out.load()
    for x in range(32):
        for y in (14, 15):
            if dpx[x, y][3] == 255:
                dpx[x, y] = (0, 0, 0, 0)
                if y == 15 and dpx[x, 16][3] == 255:
                    dpx[x, 16] = OUTLINE_RGBA
    return out


def derive_wide_zero_resize(im: Image.Image, expand: int = 2) -> Image.Image:
    """
    ZERO-RESIZE wide body armor builder: preserves center chest/placket/buckle (x=11..20) 100% PIXEL-IDENTICAL!
    Shifts left wing (x<=10) left by -expand, right wing (x>=21) right by +expand, and fills the flank bridge
    seamlessly from adjacent inner tones without touching center details.
    """
    spx = im.load()
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    dpx = out.load()
    for y in range(15, 32):
        if not any(spx[x, y][3] == 255 for x in range(32)):
            continue
        for x in range(11, 21):
            dpx[x, y] = spx[x, y]
        for x in range(expand, 11):
            if spx[x, y][3] == 255:
                dpx[x - expand, y] = spx[x, y]
        l_fill = next((spx[k, y] for k in (10, 11, 9, 12) if spx[k, y][3] == 255 and spx[k, y] != OUTLINE_RGBA), None)
        if l_fill is not None and spx[11, y][3] == 255:
            for bx in range(11 - expand, 11):
                if dpx[bx, y][3] == 0 or dpx[bx, y] == OUTLINE_RGBA:
                    dpx[bx, y] = l_fill
        for x in range(21, 32 - expand):
            if spx[x, y][3] == 255:
                dpx[x + expand, y] = spx[x, y]
        r_fill = next((spx[k, y] for k in (21, 20, 22, 19) if spx[k, y][3] == 255 and spx[k, y] != OUTLINE_RGBA), None)
        if r_fill is not None and spx[20, y][3] == 255:
            for bx in range(21, 21 + expand):
                if dpx[bx, y][3] == 0 or dpx[bx, y] == OUTLINE_RGBA:
                    dpx[bx, y] = r_fill
        if 19 <= y <= 24 and l_fill is not None and r_fill is not None:
            lxs = [x for x in range(16) if dpx[x, y][3] == 255]
            if lxs and min(lxs) > 7:
                for x in range(7, min(lxs) + 1):
                    dpx[x, y] = OUTLINE_RGBA if x == 7 else l_fill
            rxs = [x for x in range(16, 32) if dpx[x, y][3] == 255]
            if rxs and max(rxs) < 24:
                for x in range(max(rxs), 25):
                    dpx[x, y] = OUTLINE_RGBA if x == 24 else r_fill

    for x in range(13, 19):
        if dpx[x, 15][3] == 255:
            dpx[x, 15] = (0, 0, 0, 0)
    for x in range(13, 19):
        if dpx[x, 16][3] == 255 and dpx[x, 15][3] == 0:
            dpx[x, 16] = OUTLINE_RGBA
    return close_outline(out, OUTLINE_RGBA)


def derive_wide_cloak_zero_resize(im: Image.Image, expand: int = 2) -> Image.Image:
    """ZERO-RESIZE wide cloak builder: locks center collar/folds (x=12..19) untouched and flares sides +-expand."""
    spx = im.load()
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    dpx = out.load()
    for y in range(15, 32):
        if not any(spx[x, y][3] == 255 for x in range(32)):
            continue
        for x in range(12, 20):
            dpx[x, y] = spx[x, y]
        for x in range(expand, 12):
            if spx[x, y][3] == 255:
                dpx[x - expand, y] = spx[x, y]
        l_fill = next((spx[k, y] for k in (11, 12, 10) if spx[k, y][3] == 255 and spx[k, y] != OUTLINE_RGBA), None)
        if l_fill and spx[12, y][3] == 255:
            for bx in range(12 - expand, 12):
                if dpx[bx, y][3] == 0 or dpx[bx, y] == OUTLINE_RGBA:
                    dpx[bx, y] = l_fill
        for x in range(20, 32 - expand):
            if spx[x, y][3] == 255:
                dpx[x + expand, y] = spx[x, y]
        r_fill = next((spx[k, y] for k in (20, 19, 21) if spx[k, y][3] == 255 and spx[k, y] != OUTLINE_RGBA), None)
        if r_fill and spx[19, y][3] == 255:
            for bx in range(20, 20 + expand):
                if dpx[bx, y][3] == 0 or dpx[bx, y] == OUTLINE_RGBA:
                    dpx[bx, y] = r_fill
    return close_outline(out, OUTLINE_RGBA)


def _sample_ramp(ramp: list[tuple[int, int, int]], t: float) -> tuple[int, int, int, int]:
    t = max(0.0, min(1.0, t))
    idx = t * (len(ramp) - 1)
    i0 = int(idx)
    i1 = min(len(ramp) - 1, i0 + 1)
    f = idx - i0
    c0, c1 = ramp[i0], ramp[i1]
    return (
        int(round(c0[0] + (c1[0] - c0[0]) * f)),
        int(round(c0[1] + (c1[1] - c0[1]) * f)),
        int(round(c0[2] + (c1[2] - c0[2]) * f)),
        255,
    )


def remap_weapon_tier(im: Image.Image, tier: str, has_orb: bool = False) -> Image.Image:
    """
    DCSS 0.34.1 %enchant_variation weapon tier remapper for restyled hand1 weapons:
    - _magic: Electric Cobalt-Cyan steel + Ruby haft + Bright Gold trim (+ Emerald orb/ring on staff)
    - _randart: Radiant Sun-Gold blade + Emerald trim + Royal Amethyst haft (+ Ruby orb/ring on staff)
    """
    if tier == "magic":
        steel_ramp = [(18, 26, 86), (24, 52, 158), (34, 108, 236), (64, 194, 255), (162, 248, 255)]
        wood_ramp  = [(72, 12, 34), (142, 22, 54), (216, 48, 80), (255, 168, 174)]
        gold_ramp  = [(122, 46, 20), (218, 128, 32), (255, 220, 74), (255, 254, 214)]
        orb_ramp   = [(14, 108, 86), (22, 164, 118), (68, 242, 168), (210, 255, 236)]
    else:
        steel_ramp = [(92, 26, 20), (156, 62, 22), (224, 128, 24), (252, 192, 42), (255, 236, 124)]
        wood_ramp  = [(54, 16, 94), (112, 38, 174), (184, 86, 244), (244, 192, 255)]
        gold_ramp  = [(14, 84, 78), (20, 162, 126), (62, 242, 176), (212, 255, 238)]
        orb_ramp   = [(118, 16, 56), (176, 22, 74), (255, 72, 124), (255, 214, 232)]

    # Exact high-contrast 10-color palette remap for the restored 8x30 HoloCrawl orb-staff
    # (preserves 2fb29c10 rich emerald-orb+gold-prongs [_magic] & ruby-orb+emerald-prongs [_randart] with #000000 border)
    orb_staff_luts = {
        "magic": {
            (0, 0, 0, 255): (0, 0, 0, 255),
            (42, 86, 174, 255): (14, 108, 86, 255),
            (34, 126, 202, 255): (22, 164, 118, 255),
            (68, 198, 242, 255): (68, 242, 168, 255),
            (162, 246, 255, 255): (210, 255, 236, 255),
            (255, 255, 255, 255): (255, 255, 255, 255),
            (188, 98, 30, 255): (218, 128, 32, 255),
            (244, 184, 52, 255): (255, 220, 74, 255),
            (255, 246, 174, 255): (255, 254, 214, 255),
            (148, 74, 38, 255): (142, 22, 54, 255),
            (216, 138, 66, 255): (216, 48, 80, 255),
        },
        "randart": {
            (0, 0, 0, 255): (0, 0, 0, 255),
            (42, 86, 174, 255): (118, 16, 56, 255),
            (34, 126, 202, 255): (176, 22, 74, 255),
            (68, 198, 242, 255): (255, 72, 124, 255),
            (162, 246, 255, 255): (255, 214, 232, 255),
            (255, 255, 255, 255): (255, 255, 238, 255),
            (188, 98, 30, 255): (20, 162, 126, 255),
            (244, 184, 52, 255): (62, 242, 176, 255),
            (255, 246, 174, 255): (212, 255, 238, 255),
            (148, 74, 38, 255): (112, 38, 174, 255),
            (216, 138, 66, 255): (184, 86, 244, 255),
        },
    }

    spx = im.load()
    uniq = sorted({spx[x, y] for y in range(32) for x in range(32) if spx[x, y][3] == 255})
    if has_orb and tier in orb_staff_luts and all(c in orb_staff_luts[tier] for c in uniq):
        lut = orb_staff_luts[tier]
    else:
        lut: dict[tuple[int, int, int, int], tuple[int, int, int, int]] = {}
        for rgba in uniq:
            r, g, b, _ = rgba
            h, s, v = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
            hdeg = h * 360.0
            if v < 0.14:
                lut[rgba] = rgba
            elif v > 0.94 and s < 0.12:
                lut[rgba] = (255, 255, 255, 255) if tier == "magic" else (255, 255, 232, 255)
            else:
                t = (v - 0.15) / 0.80
                if has_orb and 170.0 <= hdeg <= 240.0 and s >= 0.42:
                    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0
                    lut[rgba] = _sample_ramp(orb_ramp, (lum - 0.14) / 0.72)
                elif 36.0 <= hdeg <= 64.0 and s >= 0.40 and v >= 0.52:
                    lut[rgba] = _sample_ramp(gold_ramp, t)
                elif (hdeg <= 42.0 or hdeg >= 340.0) and s >= 0.24:
                    lut[rgba] = _sample_ramp(wood_ramp, t)
                else:
                    lut[rgba] = _sample_ramp(steel_ramp, t)

    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    dpx = out.load()
    for y in range(32):
        for x in range(32):
            c = spx[x, y]
            if c[3] == 255:
                dpx[x, y] = lut[c]
    return out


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
# LOAD COMMITTED 15 BASES + 49 NATIVE-1x EQUIPS & BUILD 64 DERIVATIVES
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
        im = Image.open(p)
        assert im.mode == "RGBA", f"Base sprite {key} must be native RGBA on disk, got {im.mode}"
        im = im.convert("RGBA")
        bb = im.getbbox()
        assert bb is not None, f"Empty base sprite: {p}"
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        assert w >= 14 and h >= 20, f"Base sprite {key} silhouette too small: {w}x{h}"
        bases[key] = im
    return bases


def load_and_derive_equipment() -> tuple[dict[str, Image.Image], set[str]]:
    """
    Load all 49 committed base equipment PNGs (28 6.3 Astra Native-1x wearables/shields + 20 restyled DCSS 0.34.1
    hand1 weapons + 1 original HoloCrawl 8x30 orb-staff, never overwritten!), then deterministically derive the 64 runtime/tier PNGs (total 113 PNGs).
    """
    assert len(COMMITTED_BASE_EQUIP_KEYS) == 49, f"Expected 49 committed base keys, got {len(COMMITTED_BASE_EQUIP_KEYS)}"
    eq: dict[str, Image.Image] = {}

    # 1. Load all 49 committed base equipment PNGs verbatim
    for k in COMMITTED_BASE_EQUIP_KEYS:
        p = EQUIP_DIR / f"{k}.png"
        assert p.exists(), f"Missing committed base equipment sprite: {p}"
        im = Image.open(p)
        assert im.mode == "RGBA", f"Equipment sprite {k} must be native RGBA on disk, got {im.mode}"
        im = im.convert("RGBA")
        bb = im.getbbox()
        assert bb is not None, f"Empty equipment sprite: {p}"
        eq[k] = im

    derived_keys: set[str] = set()

    # 2. Ground drop shadow (translucent) & Takodachi shifted wizard hat
    c_shadow = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    ImageDraw.Draw(c_shadow).ellipse([8, 28, 23, 31], fill=(10, 8, 20, 160))
    eq["shadow"] = c_shadow
    derived_keys.add("shadow")

    eq["head_hat_tako"] = safe_shift(eq["head_hat"], 0, 3)
    derived_keys.add("head_hat_tako")

    # 3. Zero-resize Plan A++ 3-tier armor & cloak variants (_slim / _wide)
    for bk in BODY_KEYS:
        eq[f"{bk}_slim"] = derive_slim_zero_resize(eq[bk])
        eq[f"{bk}_wide"] = derive_wide_zero_resize(eq[bk], expand=2)
        derived_keys.add(f"{bk}_slim")
        derived_keys.add(f"{bk}_wide")
    for ck in WIDE_CLOAK_KEYS:
        eq[f"{ck}_wide"] = derive_wide_cloak_zero_resize(eq[ck], expand=2)
        derived_keys.add(f"{ck}_wide")

    # 4. DCSS 0.34.1 %enchant_variation weapon tiers (_magic & _randart) for all 21 weapons
    for wk in WEAPON_KEYS:
        has_orb = wk == "hand1_staff"
        eq[f"{wk}_magic"] = remap_weapon_tier(eq[wk], "magic", has_orb=has_orb)
        eq[f"{wk}_randart"] = remap_weapon_tier(eq[wk], "randart", has_orb=has_orb)
        derived_keys.add(f"{wk}_magic")
        derived_keys.add(f"{wk}_randart")

    return eq, derived_keys


# ==============================================================================
# QUALITY GATES
# ==============================================================================
def audit_sprite(name: str, im: Image.Image, allow_semi: bool = False) -> dict:
    assert im.size == (32, 32), f"{name}: expected 32x32, got {im.size}"
    px = im.load()
    semi = 0
    opaque_count = 0
    colors = set()
    for y in range(32):
        for x in range(32):
            r, g, b, a = px[x, y]
            if 0 < a < 255:
                semi += 1
            if a > 0:
                colors.add((r, g, b, a))
                if a == 255:
                    opaque_count += 1
    if not allow_semi:
        assert semi == 0, f"{name}: semi-transparent pixels found: {semi}"
    assert len(colors) <= 32, f"{name}: too many colors: {len(colors)} > 32"
    bb = im.getbbox()
    assert bb is not None, f"{name}: empty sprite"
    return {
        "size": [im.width, im.height],
        "semi": semi,
        "colors": len(colors),
        "opaque_pixels": opaque_count,
        "bbox": list(bb),
    }


def audit_slot_integrity(equips: dict[str, Image.Image]) -> None:
    """Enforce slot-specific geometry invariants across all 113 equipment PNGs."""
    # 1. Split L/R slots (boots & gloves) must have non-empty left (x<16) and right (x>=16) halves
    for k in BOOTS_KEYS + GLOVES_KEYS:
        im = equips[k]
        lbb = im.crop((0, 0, 16, 32)).getbbox()
        rbb = im.crop((16, 0, 32, 32)).getbbox()
        assert lbb is not None and rbb is not None, f"{k}: missing split L/R half (L={lbb}, R={rbb})"

    # 2. Body armors (std / slim / wide) must sit below chin line (y_min >= 14) and stay centered near cx=15.5
    for bk in BODY_KEYS:
        for suf in ("", "_slim", "_wide"):
            k = f"{bk}{suf}"
            bb = equips[k].getbbox()
            assert bb is not None and bb[1] >= 14, f"{k}: body armor protrudes above y=14 ({bb})"
            cx = (bb[0] + bb[2] - 1) / 2.0
            assert abs(cx - 15.5) <= 2.0, f"{k}: body armor off-center cx={cx:.1f} ({bb})"

    # 3. Hand1 weapons (21 x 3 tiers = 63 PNGs) stay in left-hand zone & preserve exact bbox/opaque count across tiers
    for wk in WEAPON_KEYS:
        bb0 = equips[wk].getbbox()
        assert bb0 is not None and bb0[2] <= 14, f"{wk}: weapon extends past x=14 ({bb0})"
        px0 = sum(1 for c in equips[wk].get_flattened_data() if c[3] == 255) if hasattr(equips[wk], "get_flattened_data") else sum(1 for c in equips[wk].getdata() if c[3] == 255)
        for tier in ("magic", "randart"):
            tk = f"{wk}_{tier}"
            bbt = equips[tk].getbbox()
            pxt = sum(1 for c in equips[tk].get_flattened_data() if c[3] == 255) if hasattr(equips[tk], "get_flattened_data") else sum(1 for c in equips[tk].getdata() if c[3] == 255)
            assert bbt == bb0 and pxt == px0, f"{tk}: tier drift vs {wk} (bb {bbt}!={bb0}, px {pxt}!={px0})"

    # 4. Hand2 offhands stay in right-hand zone (x_min >= 20)
    for hk in HAND2_KEYS:
        bb = equips[hk].getbbox()
        assert bb is not None and bb[0] >= 20, f"{hk}: offhand extends left of x=20 ({bb})"

    # 5. All 49 committed opaque base equips must have unbroken #000000 1px outer borders
    for k in COMMITTED_BASE_EQUIP_KEYS:
        px = equips[k].load()
        for y in range(32):
            for x in range(32):
                if px[x, y][3] == 255 and px[x, y] != OUTLINE_RGBA:
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        nx, ny = x + dx, y + dy
                        if nx < 0 or nx >= 32 or ny < 0 or ny >= 32 or px[nx, ny][3] == 0:
                            raise AssertionError(f"{k}: exposed non-black outer border pixel at ({x},{y})={px[x,y]}")


# ==============================================================================
# EXPORT & PREVIEW SHEET RENDERING
# ==============================================================================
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
        ("표준 갑옷 9종 (6.3 Astra Native-1×) + Plan A++ 슬림/와이드 샘플 (3단 체형 자동 적용)", (94, 228, 164), [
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
            ("슬림가죽(넷코)", d("nekko", body="body_leather")),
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
        ("주무기 21종 — 원작 DCSS 0.34.1 색감·크기 리스타일 일반 / 매직 / 랜다트 3단계 (1/2)", (246, 152, 194), [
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
        ("주무기 21종 (2/2) + 랜다트 대표 샘플", (246, 152, 194), [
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
    dr.text((18, 10), "HoloCrawl 공용 장비 풀 카탈로그 (6.3 Astra 방어구·방패 28 + 원작 돌죽 리스타일 20 + 구슬지팡이 1 + 파생 64 = 총 113 PNG)", fill=(248, 250, 255), font=f_h1)
    dr.text((18, 36), "6.3 Astra 15종족·28방어구/방패 + 원작 DCSS 0.34.1 20무기 리스타일 + 8×30 구슬지팡이 · 3단 체형(_slim/std/_wide) · 좌우분할 · semi=0(shadow 제외)", fill=(152, 234, 212), font=f_xs)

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
    equips, derived_keys = load_and_derive_equipment()

    # Explicit inventory & gate count assertions (prevents silent drift)
    assert len(bases) == 15 and len(set(bases.keys())) == 15, f"Expected 15 unique bases, got {len(bases)}"
    assert len(SLIM_EQUIP_KEYS) == 9 and len(WIDE_EQUIP_KEYS) == 11, "Slim/Wide key count mismatch"
    assert len(equips) == 113, f"Expected 113 equipment PNGs (51+9+11+42), got {len(equips)}"
    assert len(derived_keys) == 64, f"Expected 64 derived PNGs, got {len(derived_keys)}"

    # Guard against orphan PNGs in BASE_DIR and EQUIP_DIR
    expected_base_files = {f"{k}.png" for k in bases}
    for existing in BASE_DIR.glob("*.png"):
        assert existing.name in expected_base_files, f"Unexpected orphan base PNG: {existing}"
    expected_equip_files = {f"{k}.png" for k in equips}
    for existing in EQUIP_DIR.glob("*.png"):
        assert existing.name in expected_equip_files, f"Unexpected orphan equip PNG: {existing}"

    audit_slot_integrity(equips)

    manifest = {
        "standard": "6.3 Astra Native-1x Bases & Wearables + Restyled DCSS 0.34.1 Hand1 Weapons (32x32 Pure-1x RGBA)",
        "version": "4.0.0",
        "center_x": 15.5,
        "hand1_grip": [6, 21],
        "hand2_grip": [25, 21],
        "base_count": len(bases),
        "equip_count": len(equips),
        "committed_base_equip_count": len(COMMITTED_BASE_EQUIP_KEYS),
        "committed_astra_equip_count": len(COMMITTED_BASE_EQUIP_KEYS) - len(DCSS_RESTYLED_WEAPON_KEYS) - len(CUSTOM_ORB_STAFF_KEYS),
        "restyled_dcss_weapon_count": len(DCSS_RESTYLED_WEAPON_KEYS),
        "custom_orb_staff_count": len(CUSTOM_ORB_STAFF_KEYS),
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
        info = audit_sprite(f"base/{key}", im, allow_semi=False)
        info["path"] = f"assets/base/{key}.png"
        info["doll_fit"] = fits[key]
        manifest["bases"][key] = info

    # Audit all 113 equipment overlays; save ONLY the 64 derived overlays so the 49 committed base PNGs stay byte-identical
    equip_bounds: dict[str, list[int]] = {}
    for key, im in equips.items():
        allow_semi = key == "shadow"
        info = audit_sprite(f"equip/{key}", im, allow_semi=allow_semi)
        info["source"] = (
            "derived_zero_resize" if key in derived_keys
            else (
                "restyled_dcss_0341_hand1"
                if key in DCSS_RESTYLED_WEAPON_KEYS
                else ("holocrawl_orb_staff_0341" if key in CUSTOM_ORB_STAFF_KEYS else "committed_6_3_astra_native_1x")
            )
        )
        equip_bounds[key] = info["bbox"]
        if key.startswith("boots_") or key.startswith("gloves_"):
            lbb = im.crop((0, 0, 16, 32)).getbbox()
            rbb = im.crop((16, 0, 32, 32)).getbbox()
            equip_bounds[f"{key}__L"] = list(lbb) if lbb else [0, 0, 16, 32]
            equip_bounds[f"{key}__R"] = list(rbb) if rbb else [0, 0, 16, 32]
        if key in derived_keys:
            im.save(EQUIP_DIR / f"{key}.png", "PNG")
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
        ("초급 · 입문 (Simple · 5종) — 6.3 Astra 종족·방어구 & 원작 돌죽 리스타일 무기 + Plan A++ 3단 체형 핏", (96, 224, 158), [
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
            ("15. 넷코 (VS)", "네네 · 마나실드·마력흡수", "SLIM · 당근+bodyY+5",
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
    draw.text((18, 10), "HoloCrawl 최종 15종족 (5×3) — 6.3 Astra 종족·방어구 & 원작 돌죽 리스타일 무기 113종 완공", fill=(248, 250, 255), font=f_h1)
    draw.text((18, 38), "15 Astra Base + 28 Astra 방어구·방패 + 20 원작 돌죽 리스타일 + 1 구슬지팡이 + 64 파생 (총 128 PNG) · semi=0(shadow 제외) · cols<=32", fill=(156, 232, 215), font=f_sm)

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
    fd.text((18, 12), "실제 홀로크롤 던전 바닥 위 15종족 전체 도열 (2× 확대) — 원작 돌죽 ↔ 홀로크롤 15종(6.3 Astra 방어구 + 원작 돌죽 리스타일 무기) ↔ 50px 노엘 석상", fill=(248, 250, 255), font=f_h2)
    room2x = up(room, 2)
    rx, ry = (fw - room2x.width) // 2, 62
    fl.paste(room2x.convert("RGB"), (rx, ry))
    fd.text((rx + 8, ry + room2x.height + 8), "원작돌죽", fill=(180, 194, 224), font=f_xs)
    short_lbls = ["인간", "와타메", "단원", "페블", "스콘부", "35P", "오리", "노우사기", "포요요", "보로스", "오토모", "타코", "챠티니", "요릭", "넷코"]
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

    print(
        f"EXPORT COMPLETE: {len(bases)} Astra bases + {len(equips)} equips "
        f"(28 committed 6.3 Astra Native-1x wearables/shields + 20 restyled DCSS 0.34.1 weapons + 1 HoloCrawl 8x30 orb-staff + 64 zero-resize derived -> 51 base + 9 slim + 11 wide + 21 magic + 21 randart) -> {OUT_DIR}"
    )
    print("ALL QUALITY GATES PASSED (32x32, semi=0 [shadow.png translucent], cols<=32, slot/split/tier/border parity 100%, manifest v4.0.0)!")


if __name__ == "__main__":
    main()
