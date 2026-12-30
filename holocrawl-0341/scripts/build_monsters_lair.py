#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Wave 5 Monster Bestiary Verifier & Exporter (Lair:1-5 방송 지하무대).

Audits & packages 21 committed 6.3 Astra ultra 18-color Pure-1x 32x32 RGBA Hololive-themed Lair monster sprites
(completing 100% of Lair:1-5 alongside the 14 regulars + 20 uniques already locked in W1-W4 -> 151 total across W1-W5):
- 21 NEW Lair:1-5 regular monsters -> preview/monsters-lair/assets/regular/*.png
- Enforces automated quality gates:
    1. 1:1 full upstream stat, attack, flag, resist, holiness, habitat, energy, god & mon-spell.h parity
       against engine/upstream/crawl-ref/source/dat/mons/*.yaml + mon-spell.h
    2. Exact 32x32 RGBA dimensions, semi=0, colors<=18 per sprite, single 8-connected silhouette (c8==1)
    3. Grounding/hovering, bounding-box sanity, and interior highlight contrast vs Lair subterranean floor (#2c3534)
- Renders labeled 4x showcase sheet (roster-sheet.png), real-floor scale lineup vs Plan A++ 6.3 Astra playable species
  (floor-combat-lineup.png), side-by-side DCSS 0.34.1 vs HoloCrawl comparison sheet (compare-regular.png),
  manifest.json (v1.0.0), and monsters-data.js.
"""

from __future__ import annotations

import json
import re
import sys
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import build_player_species01 as bps
import build_monsters_d4_7 as bm2

DESIGN_JSON = ROOT / "design" / "monsters0341.json"
PLAYER_EQUIP_DIR = ROOT / "preview" / "player-species01" / "assets" / "equip"
OUT_DIR = ROOT / "preview" / "monsters-lair"
REG_DIR = OUT_DIR / "assets" / "regular"
RLTILES_MON = ROOT / "engine" / "upstream" / "crawl-ref" / "source" / "rltiles" / "mon"

HOVER_IDS = {"skyshark"}


def verify_upstream_stats_w5(roster: dict) -> None:
    mons = roster["monsters"]
    ids = [m["id"] for m in mons]
    enums = [m["dcss_enum"] for m in mons]
    assert len(ids) == len(set(ids)), "Duplicate monster id in Wave 5"
    assert len(enums) == len(set(enums)), "Duplicate dcss_enum in Wave 5"
    reg_cnt = sum(1 for m in mons if m["category"] == "regular")
    uniq_cnt = sum(1 for m in mons if m["category"] == "unique")
    assert reg_cnt == 21 and uniq_cnt == 0 and len(mons) == 21, f"Expected 21 regular + 0 unique = 21, got {reg_cnt}+{uniq_cnt}"

    spellbooks = bm2._load_upstream_spellbooks()
    checked = 0
    for m in mons:
        yaml_path = bm2.UPSTREAM_MONS / f"{m['dcss_yaml']}.yaml"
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

        up_attacks = [bm2._parse_inline_dict(a) for a in re.findall(r"^\s*-\s*(\{[^}]+\})", txt, re.M)]
        assert m["attacks"] == up_attacks, f"{m['id']} attacks mismatch: {m['attacks']} != {up_attacks}"

        fm = re.search(r"^flags:\s*(\[[^\]]*\])", txt, re.M)
        up_flags = bm2._parse_inline_list(fm.group(1)) if fm else []
        assert m["flags"] == up_flags, f"{m['id']} flags mismatch"

        rm = re.search(r"^resists:\s*(\{[^}]*\})", txt, re.M)
        up_resists = bm2._parse_inline_dict(rm.group(1)) if rm else {}
        assert m.get("resists", {}) == up_resists, f"{m['id']} resists mismatch"

        hm = re.search(r"^holiness:\s*(\[[^\]]*\])", txt, re.M)
        up_holiness = bm2._parse_inline_list(hm.group(1)) if hm else []
        assert m.get("holiness", []) == up_holiness, f"{m['id']} holiness mismatch"

        up_hab = get_str("habitat", "land")
        assert m.get("habitat", "land") == up_hab, f"{m['id']} habitat mismatch"

        em = re.search(r"^energy:\s*(\{[^}]*\})", txt, re.M)
        up_energy = bm2._parse_inline_dict(em.group(1)) if em else {}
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

    print(f"[PASS] Gate 1 — Full upstream DCSS 0.34.1 YAML+Spell parity: {checked}/{len(mons)} exact matches ({reg_cnt} regular)")


def count_c8_components(opaque_pts: set[tuple[int, int]]) -> int:
    seen: set[tuple[int, int]] = set()
    comps = 0
    for pt in opaque_pts:
        if pt in seen:
            continue
        comps += 1
        q = deque([pt])
        seen.add(pt)
        while q:
            cx, cy = q.popleft()
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    nb = (cx + dx, cy + dy)
                    if nb in opaque_pts and nb not in seen:
                        seen.add(nb)
                        q.append(nb)
    return comps


def audit_sprite_w5(mid: str, im: Image.Image) -> dict:
    assert im.size == (32, 32), f"{mid}: size {im.size} != (32, 32)"
    assert im.mode == "RGBA", f"{mid}: mode {im.mode} != RGBA"
    px = im.load()
    semi = 0
    colors = set()
    xs, ys = [], []
    opaque_pts: set[tuple[int, int]] = set()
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
                opaque_pts.add((x, y))
                lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
                all_lums.append(lum)
                if lum >= 36.0:
                    lit_lums.append(lum)
    assert semi == 0, f"{mid}: semi-transparent pixels={semi}"
    assert len(colors) <= 18, f"{mid}: colors={len(colors)} > 18 (18-color restrained palette gate)"
    assert xs, f"{mid}: empty sprite!"
    c8 = count_c8_components(opaque_pts)
    assert c8 == 1, f"{mid}: expected single 8-connected silhouette (c8==1), got c8={c8}"

    w = max(xs) - min(xs) + 1
    h = max(ys) - min(ys) + 1
    y_max = max(ys)
    assert w >= 14 and h >= 12, f"{mid}: silhouette too tiny ({w}x{h})"
    if mid in HOVER_IDS:
        assert 20 <= y_max <= 30, f"{mid}: hovering creature y_max={y_max} outside [20..30]"
    else:
        assert 25 <= y_max <= 31, f"{mid}: grounded creature y_max={y_max} outside [25..31]"

    fill = len(xs) / 1024.0
    mean_lum = sum(lit_lums) / max(1, len(lit_lums))
    sorted_lums = sorted(all_lums)
    p90_lum = sorted_lums[int(0.90 * (len(sorted_lums) - 1))]
    assert mean_lum >= 68.0, f"{mid}: too dark on Lair floor (interior lum={mean_lum:.1f} < 68)"
    assert p90_lum >= 98.0, f"{mid}: weak highlight readability on Lair floor (p90 lum={p90_lum:.1f} < 98)"

    hc_pairs = 0
    int_pairs = 0
    for y in range(32):
        for x in range(32):
            r, g, b, a = px[x, y]
            if a != 255 or (0.2126 * r + 0.7152 * g + 0.0722 * b) < 28.0:
                continue
            for nx, ny in ((x + 1, y), (x, y + 1)):
                if nx < 32 and ny < 32:
                    r2, g2, b2, a2 = px[nx, ny]
                    if a2 == 255 and (0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2) >= 28.0:
                        int_pairs += 1
                        if abs(r - r2) + abs(g - g2) + abs(b - b2) > 120:
                            hc_pairs += 1
    hc_int = hc_pairs / max(1, int_pairs)

    return {
        "size": [im.width, im.height],
        "colors": len(colors),
        "semi": semi,
        "c8": c8,
        "bbox": [min(xs), min(ys), max(xs), max(ys)],
        "w": w,
        "h": h,
        "fill_pct": round(fill * 100, 1),
        "mean_lum": round(mean_lum, 1),
        "p90_lum": round(p90_lum, 1),
        "hc_int": round(hc_int, 3),
        "_hc_int_raw": hc_int,
    }


def render_roster_sheet(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 4
    CELL = 32 * SCALE
    COLS = 7
    COL_W = CELL + 34
    PAD = 16
    LBL_H = 44
    mons = roster["monsters"]
    rows = (len(mons) + COLS - 1) // COLS
    W = COLS * COL_W + PAD
    H = 58 + rows * (CELL + LBL_H + PAD) + PAD

    sheet = Image.new("RGBA", (W, H), (16, 20, 30, 255))
    draw = ImageDraw.Draw(sheet)
    f_title = bm2.load_font(18)
    f_name = bm2.load_font(11)
    f_sub = bm2.load_font(10)

    draw.text((PAD, 12), "HoloCrawl (0.34.1) Wave 5: Lair 1-5F 방송 지하무대 — 21 New Lair Regulars · 6.3 Astra ultra 4x", fill=(235, 244, 255, 255), font=f_title)
    draw.text((PAD, 36), "6.3 Astra ultra 18-color Pure-1x (32x32 RGBA, semi=0, cols<=18, c8=1) · Lair 1-5F 100% Complete (151 total across W1-W5) on Lair floor (#2c3534)", fill=(156, 212, 198, 255), font=f_sub)

    tier_cols = {
        "lair_early": (52, 142, 128, 255),
        "lair_mid": (66, 134, 174, 255),
        "lair_deep": (132, 86, 172, 255),
        "lair_end": (182, 86, 56, 255),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, COLS)
        x0 = PAD + c * COL_W
        y0 = 58 + r * (CELL + LBL_H + PAD)
        draw.rectangle([x0 - 2, y0 - 2, x0 + CELL + 2, y0 + CELL + 2], fill=(44, 53, 52, 255), outline=(74, 102, 98, 255))
        cell_im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        if shadow_im is not None and m["id"] not in HOVER_IDS:
            cell_im.alpha_composite(shadow_im)
        cell_im.alpha_composite(sprites[m["id"]])
        sheet.alpha_composite(cell_im.resize((CELL, CELL), Image.Resampling.NEAREST), (x0, y0))

        tag_col = tier_cols.get(m["tier"], (80, 120, 140, 255))
        min_d = max(1, m["spawn"][0]["min_depth"])
        tag_txt = "OOD" if m["tier"] == "lair_end" else f"L:{min_d}+"
        draw.rectangle([x0, y0 + CELL + 4, x0 + 36, y0 + CELL + 18], fill=tag_col)
        draw.text((x0 + 4, y0 + CELL + 5), tag_txt, fill=(246, 250, 255, 255), font=f_sub)
        short_ko = m["name_ko"] if len(m["name_ko"]) <= 11 else m["name_ko"][:10] + "…"
        draw.text((x0 + 40, y0 + CELL + 4), f"{idx + 1:02d}. {short_ko}", fill=(240, 246, 255, 255), font=f_name)
        hp_s = f"{m['hp_10x'] / 10:.1f}".rstrip("0").rstrip(".")
        draw.text((x0, y0 + CELL + 22), f"HP {hp_s} · Spd {m['speed']} · {m['dcss_name'][:14]}", fill=(166, 198, 194, 255), font=f_sub)
    return sheet


def make_lair_tile(seed_idx: int) -> Image.Image:
    bases = [(44, 53, 52), (47, 57, 55), (42, 50, 49), (49, 59, 57)]
    r, g, b = bases[seed_idx % 4]
    t = Image.new("RGBA", (32, 32), (r, g, b, 255))
    dr = ImageDraw.Draw(t)
    dr.line([(0, 0), (31, 0)], fill=(r + 7, g + 9, b + 8, 255))
    dr.line([(0, 0), (0, 31)], fill=(r + 7, g + 9, b + 8, 255))
    dr.line([(0, 31), (31, 31)], fill=(r - 10, g - 12, b - 11, 255))
    dr.line([(31, 0), (31, 31)], fill=(r - 10, g - 12, b - 11, 255))
    for i in range(14):
        fx = ((seed_idx * 19 + i * 11 + 5) % 28) + 2
        fy = ((seed_idx * 13 + i * 7 + 3) % 28) + 2
        d = 5 if i % 2 == 0 else -4
        t.putpixel((fx, fy), (r + d, g + d, b + d, 255))
    return t


def render_floor_lineup(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 2
    T = 32 * SCALE
    W_TILES, H_TILES = 16, 4
    im = Image.new("RGBA", (W_TILES * T, H_TILES * T + 44), (15, 22, 23, 255))
    draw = ImageDraw.Draw(im)
    f_title = bm2.load_font(15)
    f_sub = bm2.load_font(11)
    draw.text((12, 8), "Lair 1-5F 방송 지하무대 실전 2x 스케일 대조 — 1행 플레이어 8종 · 2~4행 신규 야수 21종", fill=(235, 248, 246, 255), font=f_title)
    draw.text((12, 27), "실제 지하무대 석재 바닥(#2c3534) 기준 1:1 크기·실루엣·명암 가독성 검증 (비행 상어 skyshark 그림자 제외)", fill=(164, 212, 206, 255), font=f_sub)

    for ty in range(H_TILES):
        for tx in range(W_TILES):
            tile = make_lair_tile(tx * 3 + ty * 7).resize((T, T), Image.Resampling.NEAREST)
            im.alpha_composite(tile, (tx * T, 44 + ty * T))

    sp_list, fits = bps.load_species_config()
    player_bases = bps.load_species_bases(sp_list)
    player_equips = {p.stem: Image.open(p).convert("RGBA") for p in sorted(PLAYER_EQUIP_DIR.glob("*.png"))}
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
        tx = i * 2
        comp = bps.compose_doll(player_bases[sp], player_equips, fits[sp], **gear_kw)
        im.alpha_composite(comp.resize((T, T), Image.Resampling.NEAREST), (tx * T, 44))

    for i, m in enumerate(roster["monsters"]):
        row = 1 + (i // 7)
        col = (i % 7) * 2 + (row % 2)
        px_x, px_y = col * T, 44 + row * T
        if shadow_im and m["id"] not in HOVER_IDS:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
    return im


def render_lair_compare_sheet(
    title: str,
    subtitle: str,
    mons: list[dict],
    dcss_map: dict[str, Path],
    sprites: dict[str, Image.Image],
    out_path: Path,
) -> None:
    f_h1 = bm2.load_font(22)
    f_sub = bm2.load_font(12)
    f_md = bm2.load_font(13)
    f_sm = bm2.load_font(11)
    f_xs = bm2.load_font(10)

    cols = 4 if len(mons) > 16 else 3
    rows = (len(mons) + cols - 1) // cols
    cw, ch = 398, 192
    pad = 14
    W = pad * (cols + 1) + cw * cols
    H = 66 + pad + rows * (ch + pad)
    sheet = Image.new("RGB", (W, H), (14, 20, 22))
    dr = ImageDraw.Draw(sheet)
    dr.rectangle([0, 0, W, 60], fill=(22, 34, 36))
    dr.text((pad, 9), title, fill=(244, 252, 250), font=f_h1)
    dr.text((pad, 37), subtitle, fill=(144, 232, 214), font=f_sub)

    tier_cols = {
        "lair_early": (42, 128, 114),
        "lair_mid": (54, 118, 158),
        "lair_deep": (122, 78, 162),
        "lair_end": (172, 78, 48),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, cols)
        x0 = pad + c * (cw + pad)
        y0 = 66 + pad + r * (ch + pad)
        mid = m["id"]
        sp0 = m["spawn"][0]
        is_ood = m["tier"] == "lair_end" or sp0["min_depth"] > 5
        eff_min = max(1, sp0["min_depth"])
        eff_max = min(5, sp0["max_depth"])
        badge = "OOD" if is_ood else f"Lair:{eff_min}+"
        badge_bg = tier_cols.get(m["tier"], (44, 108, 152))

        dr.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=9, fill=(20, 28, 30), outline=(66, 98, 96), width=1)
        bw = 42 if is_ood else 54
        dr.rounded_rectangle([x0 + 10, y0 + 8, x0 + 10 + bw, y0 + 26], radius=4, fill=badge_bg)
        dr.text((x0 + 14, y0 + 10), badge, fill=(255, 250, 240), font=f_sm)
        hdr = f"{m['dcss_name']} → {m['name_ko']}"
        if len(hdr) > 28:
            hdr = hdr[:27] + "…"
        dr.text((x0 + 16 + bw, y0 + 8), hdr, fill=(244, 252, 250), font=f_md)

        dcss_im = Image.open(dcss_map[m["dcss_enum"]]).convert("RGBA")
        holo_im = sprites[mid]

        bx1 = x0 + 36
        dr.rectangle([bx1, y0 + 32, bx1 + 102, y0 + 132], fill=(44, 53, 52), outline=(78, 104, 102))
        s3_d = dcss_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_d, (bx1 + 3, y0 + 35), s3_d)

        dr.text((bx1 + 110, y0 + 72), "▶", fill=(118, 232, 206), font=f_md)

        bx2 = bx1 + 130
        dr.rectangle([bx2, y0 + 32, bx2 + 102, y0 + 132], fill=(44, 53, 52), outline=(102, 224, 198), width=2)
        s3_h = holo_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_h, (bx2 + 3, y0 + 35), s3_h)

        dr.rectangle([bx1, y0 + 132, bx1 + 102, y0 + 146], fill=(28, 40, 42))
        dr.text((bx1 + 28, y0 + 132), "돌죽 원본", fill=(182, 208, 206), font=f_xs)
        dr.rectangle([bx2, y0 + 132, bx2 + 102, y0 + 146], fill=(24, 52, 56))
        dr.text((bx2 + 30, y0 + 132), "홀로크롤", fill=(122, 244, 212), font=f_xs)

        bx3 = bx2 + 114
        dr.rectangle([bx3, y0 + 46, bx3 + 38, y0 + 84], fill=(44, 53, 52), outline=(78, 104, 102))
        sheet.paste(dcss_im, (bx3 + 3, y0 + 49), dcss_im)
        dr.rectangle([bx3, y0 + 92, bx3 + 38, y0 + 130], fill=(44, 53, 52), outline=(102, 224, 198))
        sheet.paste(holo_im, (bx3 + 3, y0 + 95), holo_im)
        dr.text((bx3 + 4, y0 + 32), "1x실기", fill=(168, 200, 198), font=f_xs)

        hp_s = f"{m['hp_10x'] / 10:.1f}".rstrip("0").rstrip(".")
        depths_s = "Lair:5 OOD" if is_ood else f"Lair:{eff_min}-{eff_max}"
        sp_info = f"{depths_s} | HD {m['hd']} · HP {hp_s} · AC {m['ac']}/EV {m['ev']} · Spd {m['speed']}"
        dr.text((x0 + 12, y0 + 150), sp_info, fill=(224, 240, 238), font=f_sm)
        sp_txt = (", ".join(m["spells"][:3]) if m["spells"] else m["flavor_ko"])
        if len(sp_txt) > 40:
            sp_txt = sp_txt[:39] + "…"
        prefix = "스펠: " if m["spells"] else "★ "
        dr.text((x0 + 12, y0 + 168), f"{prefix}{sp_txt}", fill=(138, 226, 210), font=f_xs)

    sheet.save(out_path, "PNG")
    print(f"[SAVED COMPARE] {out_path}")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    REG_DIR.mkdir(parents=True, exist_ok=True)

    roster_raw = json.loads(DESIGN_JSON.read_text(encoding="utf-8"))
    w5_mons = [m for m in roster_raw["monsters"] if m.get("wave") == "W5"]
    roster = {**roster_raw, "monsters": w5_mons}
    verify_upstream_stats_w5(roster)

    shadow_path = PLAYER_EQUIP_DIR / "shadow.png"
    shadow_im = Image.open(shadow_path).convert("RGBA") if shadow_path.exists() else None

    sprites: dict[str, Image.Image] = {}
    metrics: dict[str, dict] = {}
    expected_paths: set[Path] = set()
    for m in w5_mons:
        mid = m["id"]
        in_path = OUT_DIR / m["sprite"]
        assert in_path.exists(), f"Missing committed 6.3 Astra W5 monster sprite: {in_path}"
        expected_paths.add(in_path.resolve())
        im = Image.open(in_path)
        assert im.mode == "RGBA", f"{mid}: on-disk mode {im.mode} != RGBA"
        stat = audit_sprite_w5(mid, im)
        sprites[mid] = im
        metrics[mid] = stat

    for p in REG_DIR.glob("*.png"):
        assert p.resolve() in expected_paths, f"Unexpected orphan W5 monster PNG: {p}"

    max_cols = max(v["colors"] for v in metrics.values())
    min_cols = min(v["colors"] for v in metrics.values())
    min_lum = min(v["mean_lum"] for v in metrics.values())
    min_p90 = min(v["p90_lum"] for v in metrics.values())
    avg_hc = sum(v.pop("_hc_int_raw") for v in metrics.values()) / len(metrics)
    print(f"[PASS] Gate 2-4 — {len(sprites)}/{len(w5_mons)} 6.3 Astra ultra 18-color Pure-1x 32x32 sprites passed (semi=0, cols<=18, c8=1, bbox/ground OK)")
    print(f"       Colors={min_cols}-{max_cols}/18 | Avg hc_int={avg_hc:.4f} | Min interior lum={min_lum:.1f} | Min p90 highlight={min_p90:.1f} (floor=51.0)")

    sheet = render_roster_sheet(roster, sprites, shadow_im)
    sheet.save(OUT_DIR / "roster-sheet.png")
    lineup = render_floor_lineup(roster, sprites, shadow_im)
    lineup.save(OUT_DIR / "floor-combat-lineup.png")

    dcss_map = bm2.build_dcss_tile_map()
    dcss_map["MONS_HELL_RAT"] = RLTILES_MON / "animals" / "orange_rat.png"
    dcss_map["MONS_DIRE_ELEPHANT"] = RLTILES_MON / "animals" / "elephant_dire.png"

    render_lair_compare_sheet(
        "[구역 5] 방송 지하무대 Lair 1~5F — 신규 일반 몬스터 21종 (돌죽 원본 ▶ 홀로크롤)",
        "원작 DCSS 0.34.1 스탯·스펠 1:1 호환 · 6.3 Astra ultra 18색 입체 풀사이즈 순정 1x (3x + 1x 실기 동시 비교)",
        w5_mons, dcss_map, sprites, OUT_DIR / "compare-regular.png",
    )

    manifest = {
        "version": "1.0.0",
        "art_pipeline": "gpt-6.3-astra ultra + DCSS-master 18-color Pure-1x (32x32 RGBA, semi=0, cols<=18, c8=1)",
        "wave": "W5",
        "zone": "방송 지하무대 (Lair 1–5F)",
        "engine": "0.34.1",
        "counts": {
            "total": len(w5_mons),
            "regular": len(w5_mons),
            "unique": 0,
        },
        "policy": roster_raw["policy"],
        "campaign_waves": roster_raw["campaign_waves"],
        "monsters": [{**m, "metrics": metrics[m["id"]]} for m in w5_mons],
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "monsters-data.js").write_text(
        "// Auto-generated by scripts/build_monsters_lair.py — do not hand-edit.\n"
        "window.HOLOCRAWL_MONSTERS_W5 = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"[DONE] Audited {len(w5_mons)} W5 Lair 6.3 Astra ultra 18-color sprites + sheets + manifest v1.0.0 -> {OUT_DIR}")


if __name__ == "__main__":
    main()
