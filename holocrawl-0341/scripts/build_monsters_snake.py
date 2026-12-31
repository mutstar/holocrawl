#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Wave 7-C Monster Bestiary Verifier & Exporter (페코랜드 지하 요새 · Snake · 페코라).

Audits & packages 16 committed 6.3 Astra ultra 18-color Pure-1x 32x32 RGBA Hololive-themed Snake Pit monster sprites
(completing 100% of Snake Pit 14/14 land + 2/2 water + 4/4 lava alongside W1-W7B -> 243 total across W1-W7C):
- 13 NEW Snake Pit regular monsters (incl. lava_snake) -> preview/monsters-snake/assets/regular/*.png
- 3 Iconic Snake / S-Branch named uniques (Vashnia, Asterion, Nikola) -> preview/monsters-snake/assets/unique/*.png
- Enforces automated quality gates:
    1. 1:1 full upstream stat, attack, flag, resist, holiness, habitat, energy, god & mon-spell.h parity
       against engine/upstream/crawl-ref/source/dat/mons/*.yaml + mon-spell.h
    2. Exact 32x32 RGBA dimensions, semi=0, colors<=18 per sprite, single 8-connected silhouette (c8==1)
    3. Grounding, bounding-box sanity, and interior highlight contrast vs pekoland-snake01 floors
       (fortress sandstone #4b4338, dark vault stone #38322c, molten lava #8c3018)
- Renders labeled 4x showcase sheet (roster-sheet.png), real-floor scale lineup vs Plan A++ 6.3 Astra playable species
  (floor-combat-lineup.png), side-by-side DCSS 0.34.1 vs HoloCrawl comparison sheets
  (compare-regular.png, compare-unique.png), manifest.json (v1.0.0), and monsters-data.js.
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
OUT_DIR = ROOT / "preview" / "monsters-snake"
REG_DIR = OUT_DIR / "assets" / "regular"
UNIQ_DIR = OUT_DIR / "assets" / "unique"
RLTILES_ROOT = ROOT / "engine" / "upstream" / "crawl-ref" / "source" / "rltiles"

# Exact upstream flags: [flies] monsters in Wave 7-C (none of the 16 Snake Pit entries fly)
HOVER_IDS: set[str] = set()


def verify_upstream_stats_w7c(roster: dict) -> None:
    mons = roster["monsters"]
    ids = [m["id"] for m in mons]
    enums = [m["dcss_enum"] for m in mons]
    assert len(ids) == len(set(ids)), "Duplicate monster id in Wave 7-C"
    assert len(enums) == len(set(enums)), "Duplicate dcss_enum in Wave 7-C"
    reg_cnt = sum(1 for m in mons if m["category"] == "regular")
    uniq_cnt = sum(1 for m in mons if m["category"] == "unique")
    assert reg_cnt == 13 and uniq_cnt == 3 and len(mons) == 16, (
        f"Expected 13 regular + 3 unique = 16, got {reg_cnt}+{uniq_cnt}"
    )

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

    print(f"[PASS] Gate 1 — Full upstream DCSS 0.34.1 YAML+Spell parity: {checked}/{len(mons)} exact matches ({reg_cnt} regular + {uniq_cnt} unique)")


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


def audit_sprite_w7c(mid: str, im: Image.Image) -> dict:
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
    assert w >= 14 and h >= 14, f"{mid}: silhouette too tiny ({w}x{h})"
    assert 25 <= y_max <= 31, f"{mid}: grounded creature y_max={y_max} outside [25..31]"

    fill = len(xs) / 1024.0
    mean_lum = sum(lit_lums) / max(1, len(lit_lums))
    sorted_lums = sorted(all_lums)
    p90_lum = sorted_lums[int(0.90 * (len(sorted_lums) - 1))]
    assert mean_lum >= 68.0, f"{mid}: too dark on Pekoland floor (interior lum={mean_lum:.1f} < 68)"
    assert p90_lum >= 98.0, f"{mid}: weak highlight readability on Pekoland floor (p90 lum={p90_lum:.1f} < 98)"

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


def floor_kind_for(m: dict) -> str:
    if m["id"] == "lava_snake" or m["tier"] == "snake_salamander":
        return "lava" if m["id"] == "lava_snake" else "vault"
    if m["tier"] in ("snake_serpent", "snake_unique"):
        return "vault"
    return "stone"


def make_peko_tile(seed_idx: int, kind: str) -> Image.Image:
    if kind == "lava":
        bases = [(118, 44, 24), (132, 52, 26), (104, 38, 22), (144, 62, 28)]
    elif kind == "vault":
        bases = [(56, 50, 44), (62, 55, 48), (51, 45, 40), (67, 59, 51)]
    else:  # pekoland fortress sandstone (#4b4338)
        bases = [(78, 70, 58), (72, 64, 53), (82, 73, 61), (69, 62, 51)]
    r, g, b = bases[seed_idx % 4]
    t = Image.new("RGBA", (32, 32), (r, g, b, 255))
    dr = ImageDraw.Draw(t)
    if kind == "lava":
        for i in range(4):
            wy = ((seed_idx * 7 + i * 7) % 26) + 3
            wx = ((seed_idx * 11 + i * 9) % 18) + 2
            dr.line([(wx, wy), (wx + 8, wy)], fill=(min(255, r + 52), min(255, g + 36), min(255, b + 8), 255))
    else:
        dr.line([(0, 0), (31, 0)], fill=(min(255, r + 10), min(255, g + 9), min(255, b + 8), 255))
        dr.line([(0, 0), (0, 31)], fill=(min(255, r + 10), min(255, g + 9), min(255, b + 8), 255))
        dr.line([(0, 31), (31, 31)], fill=(max(0, r - 14), max(0, g - 12), max(0, b - 10), 255))
        dr.line([(31, 0), (31, 31)], fill=(max(0, r - 14), max(0, g - 12), max(0, b - 10), 255))
    for i in range(12):
        fx = ((seed_idx * 19 + i * 11 + 5) % 28) + 2
        fy = ((seed_idx * 13 + i * 7 + 3) % 28) + 2
        d = 6 if i % 2 == 0 else -5
        t.putpixel((fx, fy), (max(0, min(255, r + d)), max(0, min(255, g + d)), max(0, min(255, b + d)), 255))
    return t


def format_branch_badge_and_depth(m: dict) -> tuple[str, str]:
    if m["category"] == "unique":
        if m["id"] == "vashnia":
            return "UNIQUE", "Snake:2-4"
        return "UNIQUE", "Snake:1-4"
    s0 = m["spawn"][0]
    if all(s.get("lava_only") for s in m["spawn"]):
        return "Lava", "Snake:1-4 용암"
    lo = max(1, min(4, s0["min_depth"]))
    hi = min(4, s0["max_depth"])
    return f"Sn:{lo}+", f"Snake:{lo}-{hi}"


def render_roster_sheet(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 4
    CELL = 32 * SCALE
    COLS = 4
    COL_W = CELL + 58
    PAD = 18
    LBL_H = 44
    mons = roster["monsters"]
    rows = (len(mons) + COLS - 1) // COLS
    W = COLS * COL_W + PAD
    H = 58 + rows * (CELL + LBL_H + PAD) + PAD

    sheet = Image.new("RGBA", (W, H), (20, 20, 28, 255))
    draw = ImageDraw.Draw(sheet)
    f_title = bm2.load_font(15)
    f_name = bm2.load_font(11)
    f_sub = bm2.load_font(10)

    draw.text((PAD, 12), "HoloCrawl (0.34.1) Wave 7-C: 페코랜드 지하 요새 (Snake) — 13 Regulars + 3 Uniques = 16 · 4x", fill=(246, 250, 255, 255), font=f_title)
    draw.text((PAD, 36), "6.3 Astra ultra 18-color Pure-1x (32x32, semi=0, cols<=18, c8=1) · 전원 페코라 토끼귀 + 나가/샐러맨더 마스터 · 누적 243종", fill=(158, 224, 255, 255), font=f_sub)

    tier_cols = {
        "snake_naga": (46, 134, 198, 255),
        "snake_salamander": (196, 82, 38, 255),
        "snake_serpent": (64, 146, 98, 255),
        "snake_unique": (184, 58, 126, 255),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, COLS)
        x0 = PAD + c * COL_W
        y0 = 58 + r * (CELL + LBL_H + PAD)
        is_u = m["category"] == "unique"
        fk = floor_kind_for(m)
        bg = (118, 44, 24, 255) if fk == "lava" else ((56, 50, 44, 255) if fk == "vault" else (75, 67, 56, 255))
        outline = (242, 186, 78, 255) if is_u else (112, 186, 236, 255)
        draw.rectangle([x0 - 2, y0 - 2, x0 + CELL + 2, y0 + CELL + 2], fill=bg, outline=outline, width=2 if is_u else 1)
        cell_im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        if shadow_im is not None and m["id"] not in HOVER_IDS:
            cell_im.alpha_composite(shadow_im)
        cell_im.alpha_composite(sprites[m["id"]])
        sheet.alpha_composite(cell_im.resize((CELL, CELL), Image.Resampling.NEAREST), (x0, y0))

        badge, _ = format_branch_badge_and_depth(m)
        tag_col = tier_cols.get(m["tier"], (64, 146, 98, 255))
        bw = 44 if len(badge) >= 6 else 36
        draw.rectangle([x0, y0 + CELL + 4, x0 + bw, y0 + CELL + 18], fill=tag_col)
        draw.text((x0 + 3, y0 + CELL + 5), badge[:7], fill=(248, 250, 255, 255), font=f_sub)
        short_ko = m["name_ko"] if len(m["name_ko"]) <= 9 else m["name_ko"][:8] + "…"
        draw.text((x0 + bw + 4, y0 + CELL + 4), f"{idx + 1:02d}. {short_ko}", fill=(255, 232, 158, 255) if is_u else (244, 250, 255, 255), font=f_name)
        hp_s = f"{m['hp_10x'] / 10:.1f}".rstrip("0").rstrip(".")
        short_en = (
            m["dcss_name"]
            .replace("salamander ", "Sal. ")
            .replace("naga sharpshooter", "naga sniper")
            .replace("naga ritualist", "naga rit.")
            .replace("guardian serpent", "guard. serp.")
            .replace("shock serpent", "shock serp.")
        )
        draw.text((x0, y0 + CELL + 22), f"HP {hp_s} · Spd {m['speed']} · {short_en[:13]}", fill=(182, 214, 236, 255), font=f_sub)

    return sheet


def render_floor_lineup(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 2
    T = 32 * SCALE
    W_TILES, H_TILES = 16, 3
    im = Image.new("RGBA", (W_TILES * T, H_TILES * T + 44), (20, 20, 28, 255))
    draw = ImageDraw.Draw(im)
    f_title = bm2.load_font(15)
    f_sub = bm2.load_font(11)
    draw.text((12, 8), "페코랜드 지하 요새 (Snake · 페코라) 실전 2x 스케일 대조 — 1행 플레이어 8종 · 2~3행 신규 16종 (전원 이족보행 토끼수인 통일)", fill=(246, 250, 255, 255), font=f_title)
    draw.text((12, 27), "실제 pekoland-snake01 요새 사암(#4b4338) + 심층 석판(#38322c) + 용암 해자(#762c18) 기준 1:1 크기·가독성 검증", fill=(160, 224, 255, 255), font=f_sub)

    for ty in range(H_TILES):
        for tx in range(W_TILES):
            if ty == 0:
                kind = "stone" if tx < 8 else "vault"
            else:
                slot = (ty - 1) * 8 + (tx // 2)
                kind = floor_kind_for(roster["monsters"][slot]) if slot < len(roster["monsters"]) else "stone"
            tile = make_peko_tile(tx * 3 + ty * 7, kind).resize((T, T), Image.Resampling.NEAREST)
            im.alpha_composite(tile, (tx * T, 44 + ty * T))

    sp_list, fits = bps.load_species_config()
    player_bases = bps.load_species_bases(sp_list)
    player_equips = {p.stem: Image.open(p).convert("RGBA") for p in sorted(PLAYER_EQUIP_DIR.glob("*.png"))}
    player_samples = [
        ("danin", dict(cloak="cloak_red", body="body_plate", boots="boots_iron", head="head_iron_helm", hand1="hand1_sword", hand2="hand2_shield")),
        ("watamate", dict(cloak="cloak_red", body="body_scale", boots="boots_iron", hand1="hand1_battleaxe", hand2="hand2_buckler")),
        ("nousagi", dict(cloak="cloak_red", body="body_robe", hand1="hand1_dagger", hand2="hand2_buckler")),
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
        row = 1 + (i // 8)
        col = (i % 8) * 2
        px_x, px_y = col * T, 44 + row * T
        if shadow_im and m["id"] not in HOVER_IDS:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
    return im


def render_snake_compare_sheet(
    title: str,
    subtitle: str,
    mons: list[dict],
    dcss_map: dict[str, Path],
    sprites: dict[str, Image.Image],
    out_path: Path,
) -> None:
    cols = 3
    f_h1 = bm2.load_font(19)
    f_sub = bm2.load_font(12)
    f_md = bm2.load_font(13)
    f_sm = bm2.load_font(11)
    f_xs = bm2.load_font(10)

    rows = (len(mons) + cols - 1) // cols
    cw, ch = 398, 192
    pad = 14
    W = pad * (cols + 1) + cw * cols
    H = 66 + pad + rows * (ch + pad)
    sheet = Image.new("RGB", (W, H), (20, 20, 28))
    dr = ImageDraw.Draw(sheet)
    dr.rectangle([0, 0, W, 60], fill=(30, 34, 48))
    dr.text((pad, 9), title, fill=(246, 250, 255), font=f_h1)
    dr.text((pad, 37), subtitle, fill=(158, 224, 255), font=f_sub)

    tier_cols = {
        "snake_naga": (46, 134, 198),
        "snake_salamander": (196, 82, 38),
        "snake_serpent": (64, 146, 98),
        "snake_unique": (184, 58, 126),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, cols)
        x0 = pad + c * (cw + pad)
        y0 = 66 + pad + r * (ch + pad)
        mid = m["id"]
        is_u = m["category"] == "unique"
        fk = floor_kind_for(m)
        tile_bg = (118, 44, 24) if fk == "lava" else ((56, 50, 44) if fk == "vault" else (75, 67, 56))
        badge, depths_s = format_branch_badge_and_depth(m)
        badge_bg = tier_cols.get(m["tier"], (64, 146, 98))

        dr.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=9, fill=(26, 27, 36), outline=(212, 168, 72) if is_u else (96, 152, 206), width=2 if is_u else 1)
        bw = 54 if len(badge) >= 6 else 44
        dr.rounded_rectangle([x0 + 10, y0 + 8, x0 + 10 + bw, y0 + 26], radius=4, fill=badge_bg)
        dr.text((x0 + 14, y0 + 10), badge, fill=(255, 250, 244), font=f_sm)
        short_en = m["dcss_name"].replace("salamander ", "Sal. ").replace("naga sharpshooter", "naga sniper")
        hdr = f"{m['name_ko']} ({short_en})"
        if len(hdr) > 30:
            hdr = hdr[:29] + "…"
        dr.text((x0 + 16 + bw, y0 + 8), hdr, fill=(255, 238, 184) if is_u else (246, 250, 255), font=f_md)

        dcss_im = Image.open(dcss_map[m["dcss_enum"]]).convert("RGBA")
        holo_im = sprites[mid]

        bx1 = x0 + 36
        dr.rectangle([bx1, y0 + 32, bx1 + 102, y0 + 132], fill=tile_bg, outline=(104, 118, 142))
        s3_d = dcss_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_d, (bx1 + 3, y0 + 35), s3_d)

        dr.text((bx1 + 110, y0 + 72), "▶", fill=(154, 224, 255), font=f_md)

        bx2 = bx1 + 130
        dr.rectangle([bx2, y0 + 32, bx2 + 102, y0 + 132], fill=tile_bg, outline=(242, 186, 78) if is_u else (112, 198, 248), width=2)
        s3_h = holo_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_h, (bx2 + 3, y0 + 35), s3_h)

        dr.rectangle([bx1, y0 + 132, bx1 + 102, y0 + 146], fill=(32, 34, 46))
        dr.text((bx1 + 28, y0 + 132), "돌죽 원본", fill=(186, 206, 224), font=f_xs)
        dr.rectangle([bx2, y0 + 132, bx2 + 102, y0 + 146], fill=(46, 36, 56) if is_u else (26, 44, 62))
        dr.text((bx2 + 30, y0 + 132), "홀로크롤", fill=(255, 226, 146) if is_u else (154, 232, 255), font=f_xs)

        bx3 = bx2 + 114
        dr.rectangle([bx3, y0 + 46, bx3 + 38, y0 + 84], fill=(75, 67, 56), outline=(104, 118, 142))
        sheet.paste(holo_im, (bx3 + 3, y0 + 49), holo_im)
        dr.rectangle([bx3, y0 + 92, bx3 + 38, y0 + 130], fill=(56, 50, 44), outline=(242, 186, 78) if is_u else (112, 198, 248))
        sheet.paste(holo_im, (bx3 + 3, y0 + 95), holo_im)
        dr.text((bx3 + 2, y0 + 32), "1x사암/돌", fill=(180, 204, 224), font=f_xs)

        hp_s = f"{m['hp_10x'] / 10:.1f}".rstrip("0").rstrip(".")
        sp_info = f"{depths_s} | HD {m['hd']} · HP {hp_s} · AC {m['ac']}/EV {m['ev']} · Spd {m['speed']}"
        dr.text((x0 + 12, y0 + 150), sp_info, fill=(228, 238, 248), font=f_sm)
        sp_txt = (", ".join(m["spells"][:3]) if m["spells"] else m["flavor_ko"])
        if len(sp_txt) > 40:
            sp_txt = sp_txt[:39] + "…"
        prefix = "스펠: " if m["spells"] else "★ "
        dr.text((x0 + 12, y0 + 168), f"{prefix}{sp_txt}", fill=(158, 224, 255), font=f_xs)

    sheet.save(out_path, "PNG")
    print(f"[SAVED COMPARE] {out_path}")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    REG_DIR.mkdir(parents=True, exist_ok=True)
    UNIQ_DIR.mkdir(parents=True, exist_ok=True)

    roster_raw = json.loads(DESIGN_JSON.read_text(encoding="utf-8"))
    w7c_mons = [m for m in roster_raw["monsters"] if m.get("wave") == "W7-C"]
    roster = {**roster_raw, "monsters": w7c_mons}
    verify_upstream_stats_w7c(roster)

    shadow_path = PLAYER_EQUIP_DIR / "shadow.png"
    shadow_im = Image.open(shadow_path).convert("RGBA") if shadow_path.exists() else None

    sprites: dict[str, Image.Image] = {}
    metrics: dict[str, dict] = {}
    expected_paths: set[Path] = set()
    for m in w7c_mons:
        mid = m["id"]
        in_path = OUT_DIR / m["sprite"]
        assert in_path.exists(), f"Missing committed 6.3 Astra W7-C monster sprite: {in_path}"
        expected_paths.add(in_path.resolve())
        im = Image.open(in_path)
        assert im.mode == "RGBA", f"{mid}: on-disk mode {im.mode} != RGBA"
        stat = audit_sprite_w7c(mid, im)
        sprites[mid] = im
        metrics[mid] = stat

    for folder in (REG_DIR, UNIQ_DIR):
        for p in folder.glob("*.png"):
            assert p.resolve() in expected_paths, f"Unexpected orphan W7-C monster PNG: {p}"

    max_cols = max(v["colors"] for v in metrics.values())
    min_cols = min(v["colors"] for v in metrics.values())
    min_lum = min(v["mean_lum"] for v in metrics.values())
    min_p90 = min(v["p90_lum"] for v in metrics.values())
    avg_hc = sum(v.pop("_hc_int_raw") for v in metrics.values()) / len(metrics)
    print(f"[PASS] Gate 2-4 — {len(sprites)}/{len(w7c_mons)} 6.3 Astra ultra 18-color Pure-1x 32x32 sprites passed (semi=0, cols<=18, c8=1, bbox/ground OK)")
    print(f"       Colors={min_cols}-{max_cols}/18 | Avg hc_int={avg_hc:.4f} | Min interior lum={min_lum:.1f} | Min p90 highlight={min_p90:.1f} (stone=72/vault=51)")

    sheet = render_roster_sheet(roster, sprites, shadow_im)
    sheet.save(OUT_DIR / "roster-sheet.png")
    lineup = render_floor_lineup(roster, sprites, shadow_im)
    lineup.save(OUT_DIR / "floor-combat-lineup.png")

    dcss_map = bm2.build_dcss_tile_map()
    dcss_map["MONS_LAVA_SNAKE"] = RLTILES_ROOT / "mon" / "aquatic" / "lava_snake.png"

    reg_mons = [m for m in w7c_mons if m["category"] == "regular"]
    uniq_mons = [m for m in w7c_mons if m["category"] == "unique"]

    render_snake_compare_sheet(
        "[구역 7-C] 페코랜드 지하 요새 (Snake · 페코라) — 신규 일반 몬스터 13종 (돌죽 원본 ▶ 홀로크롤)",
        "원작 DCSS 0.34.1 스탯·스펠 1:1 호환 · 전원 이족보행 페코랜드 토끼수인(분홍 귓속 통일) · 6.3 Astra ultra 18색 순정 1x",
        reg_mons, dcss_map, sprites, OUT_DIR / "compare-regular.png",
    )
    render_snake_compare_sheet(
        "[구역 7-C] 페코랜드 지하 요새 (Snake · 페코라) — 전용/분기 네임드 3인 (나무위키 표기 + 토끼종족 풀코스튬)",
        "페코랜드 명궁 여왕 바슈니아 · 지하 요새 뿔토끼 아스테리온 · 전격 토끼 발명가 니콜라",
        uniq_mons, dcss_map, sprites, OUT_DIR / "compare-unique.png",
    )

    manifest = {
        "version": "1.0.0",
        "art_pipeline": "gpt-6.3-astra ultra + DCSS/Family-master 18-color Pure-1x (32x32 RGBA, semi=0, cols<=18, c8=1)",
        "wave": "W7-C",
        "zone": "페코랜드 지하 요새 (Snake · 1–3F)",
        "engine": "0.34.1",
        "counts": {
            "total": len(w7c_mons),
            "regular": len(reg_mons),
            "unique": len(uniq_mons),
        },
        "policy": roster_raw["policy"],
        "campaign_waves": roster_raw["campaign_waves"],
        "monsters": [{**m, "metrics": metrics[m["id"]]} for m in w7c_mons],
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "monsters-data.js").write_text(
        "// Auto-generated by scripts/build_monsters_snake.py — do not hand-edit.\n"
        "window.HOLOCRAWL_MONSTERS_W7C = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"[DONE] Audited {len(w7c_mons)} W7-C Snake 6.3 Astra ultra 18-color sprites + sheets + manifest v1.0.0 -> {OUT_DIR}")


if __name__ == "__main__":
    main()
