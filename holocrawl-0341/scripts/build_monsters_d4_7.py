#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Wave 2 Monster Bestiary Verifier & Exporter (D:4-7 굿즈 상점가).

Audits & packages 46 committed 6.3 Astra ultra Pure-1x 32x32 RGBA Hololive-themed D:4-7 monster sprites:
- 33 NEW D:4-7 regular monsters -> preview/monsters-d4-7/assets/regular/*.png
- 13 NEW D:4-7 named uniques -> preview/monsters-d4-7/assets/unique/*.png
- Enforces automated quality gates:
    1. 1:1 full upstream stat, attack, flag, resist, holiness, habitat, energy, god & mon-spell.h parity
       against engine/upstream/crawl-ref/source/dat/mons/*.yaml + mon-spell.h
    2. Exact 32x32 RGBA dimensions, semi=0, colors<=18 per sprite (v3 restrained readability standard)
    3. Grounding/hovering, bounding-box sanity, and interior highlight contrast vs city-market arcade floor (#383e4a)
- Renders labeled 4x showcase sheet (roster-sheet.png), real-floor scale lineup vs Plan A++ 6.3 Astra playable species
  (floor-combat-lineup.png), side-by-side DCSS 0.34.1 vs HoloCrawl v3 comparison sheets (regular & uniques),
  manifest.json (v1.0.0), and monsters-data.js.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import build_player_species01 as bps

DESIGN_JSON = ROOT / "design" / "monsters0341.json"
UPSTREAM_SRC = ROOT / "engine" / "upstream" / "crawl-ref" / "source"
UPSTREAM_MONS = UPSTREAM_SRC / "dat" / "mons"
UPSTREAM_SPELLS = UPSTREAM_SRC / "mon-spell.h"
UP_RLTILES = UPSTREAM_SRC / "rltiles"
DC_MON_TXT = UP_RLTILES / "dc-mon.txt"
PLAYER_BASE_DIR = ROOT / "preview" / "player-species01" / "assets" / "base"
PLAYER_EQUIP_DIR = ROOT / "preview" / "player-species01" / "assets" / "equip"
OUT_DIR = ROOT / "preview" / "monsters-d4-7"
REG_DIR = OUT_DIR / "assets" / "regular"
UNIQ_DIR = OUT_DIR / "assets" / "unique"

HOVER_IDS = {"white_imp", "killer_bee", "hornet", "sky_beast", "phantom", "marrowcuda", "wyvern", "steam_dragon"}


def _parse_inline_dict(raw: str) -> dict:
    inner = raw.strip().strip("{}")
    out: dict = {}
    if not inner.strip():
        return out
    for part in inner.split(","):
        if ":" not in part:
            continue
        k, v = part.split(":", 1)
        k = k.strip().strip('"').strip("'")
        v = v.strip().strip('"').strip("'")
        out[k] = int(v) if re.fullmatch(r"-?\d+", v) else v
    return out


def _parse_inline_list(raw: str) -> list[str]:
    inner = raw.strip().strip("[]")
    if not inner.strip():
        return []
    return [p.strip().strip('"').strip("'") for p in inner.split(",") if p.strip()]


def _load_upstream_spellbooks() -> dict[str, list[str]]:
    txt = UPSTREAM_SPELLS.read_text(encoding="utf-8", errors="replace")
    books: dict[str, list[str]] = {}
    for m in re.finditer(r"\{\s*(MST_\w+)\s*,\s*\{(.*?)\}\s*\},", txt, re.S):
        spells = [s.replace("SPELL_", "") for s in re.findall(r"\bSPELL_\w+", m.group(2))]
        books[m.group(1)] = spells
    return books


def build_dcss_tile_map() -> dict[str, Path]:
    tmap: dict[str, Path] = {}
    cur_dir = ""
    for line in DC_MON_TXT.read_text(encoding="utf-8", errors="replace").splitlines():
        s = line.strip()
        if s.startswith("%sdir "):
            cur_dir = s.split(None, 1)[1].strip()
        elif s and not s.startswith("#") and not s.startswith("%"):
            parts = s.split()
            if len(parts) >= 2:
                img_rel, enum_name = parts[0], parts[1]
                cand = (UP_RLTILES / (img_rel + ".png")) if "/" in img_rel else (UP_RLTILES / cur_dir / (img_rel + ".png"))
                if cand.exists() and enum_name not in tmap:
                    tmap[enum_name] = cand
    return tmap


def verify_upstream_stats(roster: dict) -> None:
    """Assert 100% full parity between Wave 2 entries in design/monsters0341.json and upstream DCSS 0.34.1 YAMLs + mon-spell.h."""
    mons = roster["monsters"]
    ids = [m["id"] for m in mons]
    enums = [m["dcss_enum"] for m in mons]
    assert len(ids) == len(set(ids)), "Duplicate monster id in Wave 2"
    assert len(enums) == len(set(enums)), "Duplicate dcss_enum in Wave 2"
    reg_cnt = sum(1 for m in mons if m["category"] == "regular")
    uniq_cnt = sum(1 for m in mons if m["category"] == "unique")
    assert reg_cnt == 33 and uniq_cnt == 13 and len(mons) == 46, f"Expected 33 regular + 13 unique = 46, got {reg_cnt}+{uniq_cnt}"

    spellbooks = _load_upstream_spellbooks()
    checked = 0
    for m in mons:
        yaml_path = UPSTREAM_MONS / f"{m['dcss_yaml']}.yaml"
        assert yaml_path.exists(), f"Missing upstream YAML: {yaml_path}"
        txt = yaml_path.read_text(encoding="utf-8")

        def get_int(key: str, default: int | None = None) -> int:
            mm = re.search(rf"^{key}:\s*(-?\d+)\s*$", txt, re.M)
            if mm:
                return int(mm.group(1))
            if default is not None:
                return default
            raise AssertionError(f"Key {key} missing in {yaml_path}")

        def get_str(key: str, default: str = "nothing") -> str:
            mm = re.search(rf"^{key}:\s*(.+?)\s*$", txt, re.M)
            return mm.group(1).strip().strip('"').strip("'") if mm else default

        assert m["dcss_name"] == get_str("name"), f"{m['id']} dcss_name mismatch"
        assert m["hd"] == get_int("hd"), f"{m['id']} hd mismatch"
        assert m["hp_10x"] == get_int("hp_10x"), f"{m['id']} hp_10x mismatch"
        assert m["ac"] == get_int("ac"), f"{m['id']} ac mismatch"
        assert m["ev"] == get_int("ev"), f"{m['id']} ev mismatch"
        assert m["speed"] == get_int("speed", 10), f"{m['id']} speed mismatch"
        assert m["size"] == get_str("size"), f"{m['id']} size mismatch"
        assert m["shape"] == get_str("shape"), f"{m['id']} shape mismatch"
        assert m["uses"] == get_str("uses", "nothing"), f"{m['id']} uses mismatch"

        up_attacks = [_parse_inline_dict(a) for a in re.findall(r"^\s*-\s*(\{[^}]+\})", txt, re.M)]
        assert m["attacks"] == up_attacks, f"{m['id']} attacks mismatch: {m['attacks']} != {up_attacks}"

        fm = re.search(r"^flags:\s*(\[[^\]]*\])", txt, re.M)
        up_flags = _parse_inline_list(fm.group(1)) if fm else []
        assert m["flags"] == up_flags, f"{m['id']} flags mismatch"

        rm = re.search(r"^resists:\s*(\{[^}]*\})", txt, re.M)
        up_resists = _parse_inline_dict(rm.group(1)) if rm else {}
        assert m.get("resists", {}) == up_resists, f"{m['id']} resists mismatch"

        hm = re.search(r"^holiness:\s*(\[[^\]]*\])", txt, re.M)
        up_holiness = _parse_inline_list(hm.group(1)) if hm else []
        assert m.get("holiness", []) == up_holiness, f"{m['id']} holiness mismatch"

        up_hab = get_str("habitat", "land")
        assert m.get("habitat", "land") == up_hab, f"{m['id']} habitat mismatch"

        em = re.search(r"^energy:\s*(\{[^}]*\})", txt, re.M)
        up_energy = _parse_inline_dict(em.group(1)) if em else {}
        assert m.get("energy", {}) == up_energy, f"{m['id']} energy mismatch"

        up_god_raw = get_str("god", "")
        up_god = f"GOD_{up_god_raw.upper()}" if up_god_raw else ""
        assert m.get("dcss_god", "") == up_god, f"{m['id']} dcss_god mismatch"

        sp_key = get_str("spells", "")
        if sp_key:
            mst_key = "MST_" + sp_key.upper()
            assert mst_key in spellbooks, f"{m['id']} spellbook {mst_key} missing from mon-spell.h"
            up_spells = spellbooks[mst_key]
        else:
            up_spells = []
        assert m["spells"] == up_spells, f"{m['id']} spells mismatch: {m['spells']} != {up_spells}"
        checked += 1

    print(f"[PASS] Gate 1 — Full upstream DCSS 0.34.1 YAML+Spell parity: {checked}/{len(mons)} exact matches ({reg_cnt} regular + {uniq_cnt} unique)")


def audit_sprite(mid: str, im: Image.Image) -> dict:
    assert im.size == (32, 32), f"{mid}: size {im.size} != (32, 32)"
    assert im.mode == "RGBA", f"{mid}: mode {im.mode} != RGBA"
    px = im.load()
    semi = 0
    colors = set()
    xs, ys = [], []
    all_lums: list[float] = []
    lit_lums: list[float] = []
    for y in range(32):
        for x in range(32):
            r, g, b, a = px[x, y]
            if 0 < a < 255:
                semi += 1
            elif a == 255:
                colors.add((r, g, b, a))
                xs.append(x)
                ys.append(y)
                lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
                all_lums.append(lum)
                if lum >= 36.0:
                    lit_lums.append(lum)
    assert semi == 0, f"{mid}: semi-transparent pixels={semi}"
    assert len(colors) <= 18, f"{mid}: colors={len(colors)} > 18 (v3 restrained palette gate)"
    assert xs, f"{mid}: empty sprite!"
    w = max(xs) - min(xs) + 1
    h = max(ys) - min(ys) + 1
    y_max = max(ys)
    assert w >= 14 and h >= 12, f"{mid}: silhouette too tiny ({w}x{h})"
    if mid in HOVER_IDS:
        assert 20 <= y_max <= 31, f"{mid}: hovering creature y_max={y_max} outside [20..31]"
    else:
        assert 26 <= y_max <= 31, f"{mid}: grounded creature y_max={y_max} outside [26..31]"

    fill = len(xs) / 1024.0
    mean_lum = sum(lit_lums) / max(1, len(lit_lums))
    sorted_lums = sorted(all_lums)
    p90_lum = sorted_lums[int(0.90 * (len(sorted_lums) - 1))]
    assert mean_lum >= 68.0, f"{mid}: too dark on arcade floor (interior lum={mean_lum:.1f} < 68)"
    assert p90_lum >= 98.0, f"{mid}: weak highlight readability on arcade floor (p90 lum={p90_lum:.1f} < 98)"
    return {
        "size": [im.width, im.height],
        "colors": len(colors),
        "semi": semi,
        "bbox": [min(xs), min(ys), max(xs), max(ys)],
        "w": w,
        "h": h,
        "fill_pct": round(fill * 100, 1),
        "mean_lum": round(mean_lum, 1),
        "p90_lum": round(p90_lum, 1),
    }


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in [r"C:\Windows\Fonts\malgunbd.ttf", r"C:\Windows\Fonts\malgun.ttf", r"C:\Windows\Fonts\consola.ttf"]:
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                pass
    return ImageFont.load_default()


def make_market_tile(seed_idx: int) -> Image.Image:
    """Replicate city-market-dcss01 dark ceramic arcade floor (#343b47-#3b424f) for honest D:4-7 contrast QA."""
    bases = [(54, 60, 72), (57, 63, 75), (52, 58, 70), (59, 65, 77)]
    r, g, b = bases[seed_idx % 4]
    im = Image.new("RGBA", (32, 32), (r, g, b, 255))
    px = im.load()
    for x in range(32):
        px[x, 0] = (r + 8, g + 9, b + 10, 255)
        px[x, 31] = (r - 12, g - 13, b - 14, 255)
    for y in range(32):
        px[0, y] = (r + 6, g + 7, b + 8, 255)
        px[31, y] = (r - 12, g - 13, b - 14, 255)
    # Subtle ceramic terrazzo speckles
    for i in range(14):
        fx = (seed_idx * 19 + i * 11 + 5) % 28 + 2
        fy = (seed_idx * 13 + i * 7 + 3) % 28 + 2
        d = 5 if (i % 2 == 0) else -4
        px[fx, fy] = (r + d, g + d, b + d, 255)
    return im


def render_roster_sheet(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 4
    CELL = 32 * SCALE
    COLS = 8
    COL_W = CELL + 34
    PAD = 16
    LBL_H = 44
    mons = roster["monsters"]
    rows = (len(mons) + COLS - 1) // COLS
    W = COLS * COL_W + PAD
    H = 58 + rows * (CELL + LBL_H + PAD) + PAD

    sheet = Image.new("RGBA", (W, H), (18, 22, 30, 255))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(18)
    f_name = load_font(11)
    f_sub = load_font(10)

    draw.text((PAD, 12), "HoloCrawl (0.34.1) Wave 2: D:4-7 굿즈 상점가 — New Regular (33) + Named Uniques (13) · 6.3 Astra ultra 4x", fill=(235, 244, 255, 255), font=f_title)
    draw.text((PAD, 36), "6.3 Astra ultra Pure-1x v3 (32x32 RGBA, semi=0, cols<=18) · Classic DCSS silhouettes + restrained arcade motifs on ceramic floor (#373e4a)", fill=(152, 178, 204, 255), font=f_sub)

    tier_cols = {
        "d4_regular": (42, 102, 148, 255),
        "d5_regular": (52, 122, 118, 255),
        "d6_regular": (122, 86, 42, 255),
        "d7_regular": (146, 60, 48, 255),
        "d4_7_unique": (162, 42, 86, 255),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, COLS)
        cx0 = PAD + c * COL_W
        x = cx0 + (COL_W - PAD - CELL) // 2
        y = 58 + PAD + r * (CELL + LBL_H + PAD)
        is_uniq = m["category"] == "unique"
        tile4 = make_market_tile(idx).resize((CELL, CELL), Image.Resampling.NEAREST)
        sheet.alpha_composite(tile4, (x, y))
        border_col = (242, 184, 72, 255) if is_uniq else (76, 94, 118, 255)
        draw.rectangle([x - 1, y - 1, x + CELL, y + CELL], outline=border_col, width=2 if is_uniq else 1)

        if shadow_im is not None and m["id"] not in {"killer_bee", "hornet", "sky_beast", "white_imp"}:
            sheet.alpha_composite(shadow_im.resize((CELL, CELL), Image.Resampling.NEAREST), (x, y))
        sheet.alpha_composite(sprites[m["id"]].resize((CELL, CELL), Image.Resampling.NEAREST), (x, y))

        badge = "UNIQ" if is_uniq else f"D:{m['spawn'][0]['min_depth']}+"
        bcol = tier_cols.get(m["tier"], (64, 92, 120, 255))
        draw.rectangle([cx0, y + CELL + 5, cx0 + 34, y + CELL + 19], fill=bcol)
        draw.text((cx0 + 4, y + CELL + 6), badge, fill=(255, 248, 232, 255), font=f_sub)

        title_str = f"{idx + 1:02d}. {m['name_ko']}"
        if len(title_str) > 13:
            title_str = title_str[:12] + "…"
        draw.text((cx0 + 38, y + CELL + 5), title_str, fill=(255, 224, 148, 255) if is_uniq else (232, 242, 252, 255), font=f_name)
        hp_s = f"{m['hp_10x']/10:.1f}".rstrip("0").rstrip(".")
        dcss_short = m["dcss_name"] if len(m["dcss_name"]) <= 12 else m["dcss_name"][:11] + "…"
        draw.text((cx0, y + CELL + 23), f"HP {hp_s} · Spd {m['speed']} · {dcss_short}", fill=(154, 174, 198, 255), font=f_sub)

    return sheet


def render_dcss_compare_sheet(title: str, subtitle: str, mons: list[dict], dcss_map: dict[str, Path], sprites: dict[str, Image.Image], out_path: Path) -> None:
    f_h1 = load_font(22)
    f_sub = load_font(12)
    f_md = load_font(13)
    f_sm = load_font(11)
    f_xs = load_font(10)

    cols = 4 if len(mons) > 16 else 3
    rows = (len(mons) + cols - 1) // cols
    cw, ch = 398, 192
    pad = 14
    W = pad * (cols + 1) + cw * cols
    H = 66 + pad + rows * (ch + pad)
    sheet = Image.new("RGB", (W, H), (14, 17, 27))
    dr = ImageDraw.Draw(sheet)
    dr.rectangle([0, 0, W, 60], fill=(24, 29, 48))
    dr.text((pad, 9), title, fill=(248, 250, 255), font=f_h1)
    dr.text((pad, 37), subtitle, fill=(144, 232, 214), font=f_sub)

    for idx, m in enumerate(mons):
        r, c = divmod(idx, cols)
        x0 = pad + c * (cw + pad)
        y0 = 66 + pad + r * (ch + pad)
        mid = m["id"]
        is_u = m["category"] == "unique"
        badge = "UNIQUE" if is_u else f"D:{m['spawn'][0]['min_depth']}+"
        badge_bg = (140, 44, 92) if is_u else (44, 108, 152)

        dr.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=9, fill=(22, 26, 40), outline=(182, 146, 62) if is_u else (68, 80, 114), width=2 if is_u else 1)
        bw = 54 if is_u else 40
        dr.rounded_rectangle([x0 + 10, y0 + 8, x0 + 10 + bw, y0 + 26], radius=4, fill=badge_bg)
        dr.text((x0 + 14, y0 + 10), badge, fill=(255, 250, 240), font=f_sm)
        hdr = f"{m['dcss_name']} → {m['name_ko']}"
        if len(hdr) > 29:
            hdr = hdr[:28] + "…"
        dr.text((x0 + 16 + bw, y0 + 8), hdr, fill=(248, 250, 255), font=f_md)

        dcss_im = Image.open(dcss_map[m["dcss_enum"]]).convert("RGBA")
        holo_im = sprites[mid]

        bx1 = x0 + 36
        dr.rectangle([bx1, y0 + 32, bx1 + 102, y0 + 132], fill=(55, 61, 73), outline=(86, 98, 126))
        s3_d = dcss_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_d, (bx1 + 3, y0 + 35), s3_d)

        dr.text((bx1 + 110, y0 + 72), "▶", fill=(118, 232, 206), font=f_md)

        bx2 = bx1 + 130
        dr.rectangle([bx2, y0 + 32, bx2 + 102, y0 + 132], fill=(55, 61, 73), outline=(102, 224, 198), width=2)
        s3_h = holo_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_h, (bx2 + 3, y0 + 35), s3_h)

        dr.rectangle([bx1, y0 + 132, bx1 + 102, y0 + 146], fill=(32, 38, 52))
        dr.text((bx1 + 28, y0 + 132), "돌죽 원본", fill=(182, 196, 220), font=f_xs)
        dr.rectangle([bx2, y0 + 132, bx2 + 102, y0 + 146], fill=(24, 52, 56))
        dr.text((bx2 + 30, y0 + 132), "홀로크롤", fill=(122, 244, 212), font=f_xs)

        bx3 = bx2 + 114
        dr.rectangle([bx3, y0 + 46, bx3 + 38, y0 + 84], fill=(55, 61, 73), outline=(86, 98, 126))
        sheet.paste(dcss_im, (bx3 + 3, y0 + 49), dcss_im)
        dr.rectangle([bx3, y0 + 92, bx3 + 38, y0 + 130], fill=(55, 61, 73), outline=(102, 224, 198))
        sheet.paste(holo_im, (bx3 + 3, y0 + 95), holo_im)
        dr.text((bx3 + 4, y0 + 32), "1x실기", fill=(168, 182, 208), font=f_xs)

        hp_s = f"{m['hp_10x'] / 10:.1f}".rstrip("0").rstrip(".")
        depths_s = f"D:{m['spawn'][0]['min_depth']}-{m['spawn'][0]['max_depth']}"
        sp_info = f"{depths_s} | HD {m['hd']} · HP {hp_s} · AC {m['ac']}/EV {m['ev']} · Spd {m['speed']}"
        dr.text((x0 + 12, y0 + 150), sp_info, fill=(224, 232, 248), font=f_sm)
        sp_txt = (", ".join(m["spells"][:3]) if m["spells"] else m["flavor_ko"])
        if len(sp_txt) > 40:
            sp_txt = sp_txt[:39] + "…"
        prefix = "스펠: " if m["spells"] else "★ "
        dr.text((x0 + 12, y0 + 168), f"{prefix}{sp_txt}", fill=(138, 226, 210), font=f_xs)

    sheet.save(out_path, "PNG")
    print(f"[SAVED COMPARE] {out_path}")


def render_floor_lineup(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    W_TILES = 18
    H_TILES = 8
    SCALE = 2
    T = 32 * SCALE
    im = Image.new("RGBA", (W_TILES * T, H_TILES * T + 44), (18, 22, 30, 255))
    draw = ImageDraw.Draw(im)
    f_title = load_font(15)
    f_sub = load_font(11)
    draw.text((12, 8), "Scale & Style Harmony (2x): 6.3 Astra + Plan A++ Players (Row 0) vs Wave 2 D:4-7 Mobs & Uniques (Rows 1-7)", fill=(235, 244, 255, 255), font=f_title)
    draw.text((12, 27), "Real city-market-dcss01 dark ceramic arcade floor (#373e4a) — verify unified 6.3 Astra pixel density & readability", fill=(150, 176, 200, 255), font=f_sub)

    for ty in range(H_TILES):
        for tx in range(W_TILES):
            tile = make_market_tile(tx * 3 + ty * 7).resize((T, T), Image.Resampling.NEAREST)
            im.alpha_composite(tile, (tx * T, 44 + ty * T))

    sp_list, fits = bps.load_species_config()
    player_bases = bps.load_species_bases(sp_list)
    player_equips = {p.stem: Image.open(p).convert("RGBA") for p in PLAYER_EQUIP_DIR.glob("*.png")}
    player_samples = [
        ("danin", dict(cloak="cloak_red", body="body_plate", boots="boots_iron", head="head_iron_helm", hand1="hand1_sword", hand2="hand2_shield")),
        ("watamate", dict(cloak="cloak_red", body="body_scale", boots="boots_iron", hand1="hand1_battleaxe", hand2="hand2_buckler")),
        ("sukonbu", dict(cloak="cloak_red", body="body_robe", head="head_hat", hand1="hand1_staff", hand2="hand2_orb_light")),
        ("35p", dict(body="body_robe", hand1="hand1_staff_magic")),
        ("poyoyo", dict(cloak="cloak_red", body="body_animal_skin", hand1="hand1_giant_club")),
        ("boros", dict(body="body_chain", boots="barding_plate", hand1="hand1_halberd", hand2="hand2_shield")),
        ("takodachi", dict(head="head_hat", hand1="hand1_staff_randart", hand2="hand2_orb_light")),
        ("nekko", dict(cloak="cloak_red", body="body_leather", boots="boots_iron", hand1="hand1_katana", hand2="hand2_buckler")),
    ]
    for i, (sp, gear_kw) in enumerate(player_samples):
        tx = 1 + i * 2
        comp = bps.compose_doll(player_bases[sp], player_equips, fits[sp], **gear_kw)
        im.alpha_composite(comp.resize((T, T), Image.Resampling.NEAREST), (tx * T, 44))

    regs = [m for m in roster["monsters"] if m["category"] == "regular"]
    uniqs = [m for m in roster["monsters"] if m["category"] == "unique"]

    for i, m in enumerate(regs):
        row = 1 + (i // 9)
        col = (i % 9) * 2 + (row % 2)
        if col >= W_TILES:
            col = W_TILES - 1
        px_x, px_y = col * T, 44 + row * T
        if shadow_im and m["id"] not in {"killer_bee", "hornet", "sky_beast", "white_imp"}:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))

    for i, m in enumerate(uniqs):
        row = 5 + (i // 7)
        col = 1 + (i % 7) * 2
        px_x, px_y = col * T, 44 + row * T
        if shadow_im:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))

    return im


def main() -> None:
    REG_DIR.mkdir(parents=True, exist_ok=True)
    UNIQ_DIR.mkdir(parents=True, exist_ok=True)

    roster_raw = json.loads(DESIGN_JSON.read_text(encoding="utf-8"))
    w2_mons = [m for m in roster_raw["monsters"] if m.get("wave") == "W2"]
    roster = {**roster_raw, "monsters": w2_mons}
    verify_upstream_stats(roster)

    shadow_path = PLAYER_EQUIP_DIR / "shadow.png"
    shadow_im = Image.open(shadow_path).convert("RGBA") if shadow_path.exists() else None

    sprites: dict[str, Image.Image] = {}
    metrics: dict[str, dict] = {}
    expected_paths: set[Path] = set()
    for m in w2_mons:
        mid = m["id"]
        in_path = OUT_DIR / m["sprite"]
        assert in_path.exists(), f"Missing committed 6.3 Astra W2 monster sprite: {in_path}"
        expected_paths.add(in_path.resolve())
        im = Image.open(in_path)
        assert im.mode == "RGBA", f"{mid}: on-disk mode {im.mode} != RGBA"
        stat = audit_sprite(mid, im)
        sprites[mid] = im
        metrics[mid] = stat

    for folder in (REG_DIR, UNIQ_DIR):
        for p in folder.glob("*.png"):
            assert p.resolve() in expected_paths, f"Unexpected orphan W2 monster PNG: {p}"

    max_cols = max(v["colors"] for v in metrics.values())
    min_lum = min(v["mean_lum"] for v in metrics.values())
    min_p90 = min(v["p90_lum"] for v in metrics.values())
    print(f"[PASS] Gate 2-4 — {len(sprites)}/{len(w2_mons)} 6.3 Astra ultra Pure-1x v3 32x32 sprites passed (semi=0, cols<=18, bbox/ground OK)")
    print(f"       Max colors={max_cols}/18 | Min interior lum={min_lum:.1f} | Min p90 highlight={min_p90:.1f} (floor=60.5)")

    sheet = render_roster_sheet(roster, sprites, shadow_im)
    sheet.save(OUT_DIR / "roster-sheet.png")
    lineup = render_floor_lineup(roster, sprites, shadow_im)
    lineup.save(OUT_DIR / "floor-combat-lineup.png")

    dcss_map = build_dcss_tile_map()
    regs = [m for m in w2_mons if m["category"] == "regular"]
    uniqs = [m for m in w2_mons if m["category"] == "unique"]
    render_dcss_compare_sheet(
        "[구역 2] 4~7층 굿즈 상점가 — 신규 일반 몬스터 33종 (돌죽 원본 ▶ 홀로크롤)",
        "원작 DCSS 0.34.1 스탯·스펠 1:1 호환 · 6.3 Astra ultra 선명·절제 18색 순정 1x (3x 확대 + 1x 실기 동시 비교)",
        regs, dcss_map, sprites, OUT_DIR / "compare-regular.png",
    )
    render_dcss_compare_sheet(
        "[구역 2] 4~7층 굿즈 상점가 — 네임드 유니크 13종 (돌죽 원본 ▶ 홀로크롤)",
        "나무위키 공식 한글명 적용 · 원작 명캐 실루엣 계승 + 절제된 홀로라이브 포인트 · 6.3 Astra ultra 18색 순정 1x",
        uniqs, dcss_map, sprites, OUT_DIR / "compare-uniques.png",
    )

    manifest = {
        "version": "1.0.0",
        "art_pipeline": "gpt-6.3-astra ultra + restrained 18-color Pure-1x (32x32 RGBA, semi=0, cols<=18)",
        "wave": "W2",
        "zone": "잔향도시 4–7층 (굿즈 상점가)",
        "engine": "0.34.1",
        "counts": {
            "total": len(w2_mons),
            "regular": len(regs),
            "unique": len(uniqs),
        },
        "policy": roster_raw["policy"],
        "campaign_waves": roster_raw["campaign_waves"],
        "monsters": [{**m, "metrics": metrics[m["id"]]} for m in w2_mons],
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "monsters-data.js").write_text(
        "// Auto-generated by scripts/build_monsters_d4_7.py — do not hand-edit.\n"
        "window.HOLOCRAWL_MONSTERS_W2 = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"[DONE] Audited {len(w2_mons)} W2 Astra ultra v3 sprites + sheets + manifest v1.0.0 -> {OUT_DIR}")


if __name__ == "__main__":
    main()
