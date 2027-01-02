#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Wave 9-B Monster Bestiary Verifier & Exporter (이나의 고대 심연 · Ina's Ancient Abyss · Option B).

Audits & packages 29 committed 6.3 Astra ultra 18-color Pure-1x 32x32 RGBA Ina Abyssal Horrors,
Walking AO-chan Grimoires (4x), Abyssal Scribes/Aberrations & Deep-Abyss Guardians (340 total across W1-W9B):
- 29 NEW Abyss-native regular monsters -> preview/monsters-abyss/assets/regular/*.png
- Enforces automated quality gates:
    1. 1:1 full upstream stat, attack, flag, resist, holiness, habitat, energy, god & mon-spell.h parity
       against engine/upstream/crawl-ref/source/dat/mons/*.yaml + mon-spell.h
    2. Exact 32x32 RGBA dimensions, semi=0, colors<=18 per sprite, single 8-connected silhouette (c8==1)
    3. Grounding vs centered-floating (`HOVER_IDS` centered at 11 <= cy <= 18 matching DCSS originals;
       legged flyers `pearl_dragon` & `profane_servitor` grounded full 30-31px!) and high-luminance
       contrast vs dark ina-abyss01 void-nerve (#241d3b) & monolith (#2c234a) floors!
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
OUT_DIR = ROOT / "preview" / "monsters-abyss"
REG_DIR = OUT_DIR / "assets" / "regular"
RLTILES_ROOT = ROOT / "engine" / "upstream" / "crawl-ref" / "source" / "rltiles"

# Exact upstream flags: [flies] monsters in Wave 9-B (10 mechanical flyers verified against YAML)
FLIES_IDS: set[str] = {
    "wretched_star", "lurking_horror", "ancient_zyme", "spatial_maelstrom",
    "screaming_refraction", "worldbinder", "weeping_skull", "putrid_mouth",
    "pearl_dragon", "profane_servitor",
}
# Visually centered floating Abyss entities (no ground contact shadow; centered vertically matching DCSS originals!)
# Legged flyers pearl_dragon & profane_servitor stand grounded full 31px!
HOVER_IDS: set[str] = {
    "wretched_star", "lurking_horror", "ancient_zyme", "spatial_maelstrom",
    "screaming_refraction", "worldbinder", "weeping_skull", "putrid_mouth",
    "quicksilver_elemental",
}

FALLBACK_RLTILES: dict[str, str] = {
    "wretched_star": "mon/abyss/wretched_star.png",
    "tentacled_starspawn": "mon/abyss/tentacled_starspawn.png",
    "starcursed_mass": "mon/abyss/starcursed_mass.png",
    "thrashing_horror": "mon/abyss/thrashing_horror.png",
    "lurking_horror": "mon/abyss/lurking_horror.png",
    "ancient_zyme": "mon/abyss/ancient_zyme.png",
    "apocalypse_crab": "mon/abyss/apocalypse_crab.png",
    "spatial_maelstrom": "mon/nonliving/maelstrom1.png",
    "screaming_refraction": "mon/aberrations/screaming_refraction.png",
    "worldbinder": "mon/abyss/worldbinder.png",
    "occultist": "mon/humanoids/humans/occultist.png",
    "abomination_small": "mon/aberrations/abomination_small.png",
    "abomination_large": "mon/aberrations/abomination_large.png",
    "chaos_spawn": "mon/demons/chaos_spawn1.png",
    "very_ugly_thing": "mon/aberrations/very_ugly_thing.png",
    "brain_worm": "mon/animals/brain_worm.png",
    "weeping_skull": "mon/undead/weeping_skull.png",
    "raiju": "mon/animals/raiju.png",
    "frostbound_tome": "mon/nonliving/frostbound_tome.png",
    "earthen_tome": "mon/nonliving/earthen_tome.png",
    "crystal_tome": "mon/nonliving/crystal_tome.png",
    "divine_tome": "mon/nonliving/divine_tome.png",
    "crystal_guardian": "mon/nonliving/crystal_guardian.png",
    "crystal_echidna": "mon/animals/crystal_echidna.png",
    "quicksilver_elemental": "mon/nonliving/quicksilver_elemental.png",
    "nargun": "mon/nonliving/nargun.png",
    "putrid_mouth": "mon/undead/putrid_mouth.png",
    "pearl_dragon": "mon/holy/pearl_dragon.png",
    "profane_servitor": "mon/undead/profane_servitor.png",
}


def verify_upstream_stats_w9b(roster: dict) -> None:
    mons = roster["monsters"]
    ids = [m["id"] for m in mons]
    enums = [m["dcss_enum"] for m in mons]
    assert len(ids) == len(set(ids)), "Duplicate monster id in Wave 9-B"
    assert len(enums) == len(set(enums)), "Duplicate dcss_enum in Wave 9-B"
    assert len(mons) == 29, f"Expected 29 Abyss regulars, got {len(mons)}"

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
        assert ("flies" in up_flags) == (m["id"] in FLIES_IDS), f"{m['id']} FLIES_IDS vs flies flag mismatch"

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

    print(f"[PASS] Gate 1 — Full upstream DCSS 0.34.1 YAML+Spell parity: {checked}/{len(mons)} exact matches (29 Abyss regulars/guardians)")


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


def audit_sprite_w9b(mid: str, im: Image.Image) -> dict:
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
    y_min, y_max = min(ys), max(ys)
    cy = (y_min + y_max) / 2.0
    assert w >= 14 and h >= 14, f"{mid}: silhouette too tiny ({w}x{h})"
    if mid in HOVER_IDS:
        assert 0 <= y_min and 21 <= y_max <= 30 and 11.0 <= cy <= 18.0, (
            f"{mid}: centered Abyss floater y={y_min}..{y_max} (cy={cy:.1f}) out of centered bounds!"
        )
    else:
        assert 25 <= y_max <= 31, f"{mid}: grounded creature y_max={y_max} outside [25..31]"

    fill = len(xs) / 1024.0
    mean_lum = sum(lit_lums) / max(1, len(lit_lums))
    sorted_lums = sorted(all_lums)
    p90_lum = sorted_lums[int(0.90 * (len(sorted_lums) - 1))]
    # Higher brightness gate because ina-abyss01 floor is very dark indigo (#241d3b -> lum ~33)
    assert mean_lum >= 76.0, f"{mid}: too dark on dark ina-abyss01 floor (interior lum={mean_lum:.1f} < 76)"
    assert p90_lum >= 110.0, f"{mid}: weak highlight readability on ina-abyss01 floor (p90 lum={p90_lum:.1f} < 110)"

    hc_pairs, int_pairs = 0, 0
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
        "bbox": [min(xs), y_min, max(xs), y_max],
        "w": w,
        "h": h,
        "fill_pct": round(fill * 100, 1),
        "mean_lum": round(mean_lum, 1),
        "p90_lum": round(p90_lum, 1),
        "hc_int": round(hc_int, 3),
        "_hc_int_raw": hc_int,
    }


def floor_kind_for(m: dict) -> str:
    if m["tier"] in ("abyss_tome", "abyss_guardian"):
        return "monolith"
    return "nerve"


def make_abyss_tile(seed_idx: int, kind: str) -> Image.Image:
    if kind == "monolith":  # Protected Ancient Ones Astral Indigo Flagstone (#312954 / #29244a)
        bases = [(49, 41, 84), (41, 36, 74), (53, 45, 90), (44, 38, 78)]
        r, g, b = bases[seed_idx % 4]
        t = Image.new("RGBA", (32, 32), (r, g, b, 255))
        dr = ImageDraw.Draw(t)
        dr.line([(0, 0), (31, 0)], fill=(26, 21, 48, 255))
        dr.line([(0, 0), (0, 31)], fill=(26, 21, 48, 255))
        dr.line([(1, 1), (30, 1)], fill=(69, 59, 115, 255))
        stud = (168, 132, 56, 255) if seed_idx % 2 == 0 else (74, 133, 184, 255)
        dr.rectangle([15, 15, 16, 16], fill=stud)
        return t
    # Organic Shifting Abyssal Void-Nerve Floor (#241d3b / #2c234a)
    bases = [(36, 29, 59), (40, 32, 66), (35, 27, 58), (44, 35, 74)]
    r, g, b = bases[seed_idx % 4]
    t = Image.new("RGBA", (32, 32), (r, g, b, 255))
    dr = ImageDraw.Draw(t)
    if seed_idx % 3 == 0:
        dr.rectangle([4, 14, 16, 15], fill=(59, 45, 102, 255))
        dr.rectangle([8, 14, 13, 14], fill=(92, 68, 153, 255))
    elif seed_idx % 3 == 1:
        dr.rectangle([18, 8, 19, 20], fill=(24, 18, 43, 255))
        dr.rectangle([20, 10, 20, 18], fill=(71, 54, 120, 255))
    if seed_idx % 4 == 0:
        dr.rectangle([24, 24, 25, 25], fill=(181, 146, 70, 255))
    return t


def format_badge_and_depth(m: dict) -> tuple[str, str]:
    sp = m["spawn"]
    lo = max(1, min(s["min_depth"] for s in sp))
    hi = min(7, max(s["max_depth"] for s in sp))
    if m["tier"] == "abyss_tome":
        return "AO-CHAN", f"Abyss:{lo}–{hi} (금서)"
    if m["tier"] == "abyss_guardian" and lo >= 6:
        return "A:6+", f"Abyss:{lo}–{hi} (최심부)"
    return f"A:{lo}+", f"Abyss:{lo}–{hi}"


def resolve_dcss_tile(m: dict, dcss_map: dict[str, Path]) -> Path:
    orig_p = dcss_map.get(m["dcss_enum"])
    if orig_p and orig_p.exists():
        return orig_p
    mid = m["id"]
    if mid in FALLBACK_RLTILES and (RLTILES_ROOT / FALLBACK_RLTILES[mid]).exists():
        return RLTILES_ROOT / FALLBACK_RLTILES[mid]
    cands = list((RLTILES_ROOT / "mon").rglob(f"*{mid}*.png"))
    assert cands, f"Cannot locate upstream tile for {mid}"
    return cands[0]


def render_roster_sheet(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 4
    CELL = 32 * SCALE
    COLS = 6
    COL_W = CELL + 46
    PAD = 18
    LBL_H = 44
    mons = roster["monsters"]
    rows = (len(mons) + COLS - 1) // COLS
    W = COLS * COL_W + PAD
    H = 58 + rows * (CELL + LBL_H + PAD) + PAD

    sheet = Image.new("RGBA", (W, H), (16, 12, 30, 255))
    draw = ImageDraw.Draw(sheet)
    f_title = bm2.load_font(15)
    f_name = bm2.load_font(11)
    f_sub = bm2.load_font(10)

    draw.text((PAD, 12), "HoloCrawl (0.34.1) Wave 9-B: 이나의 고대 심연 (Ina's Ancient Abyss · Option B) — 29 Abyssal Horrors, AO-chan Tomes & Guardians · 4x", fill=(250, 246, 255, 255), font=f_title)
    draw.text((PAD, 36), "6.3 Astra ultra 18-color Pure-1x (32x32, semi=0, cols<=18, c8=1) · 핵심 공포 9 + 서기관/변이체 9 + 걷는 AO-chan 금서 4 + 최심부 수호자 7 (누적 340종)", fill=(245, 207, 107, 255), font=f_sub)

    tier_cols = {
        "abyss_horror": (152, 66, 186, 255),
        "abyss_spawn": (98, 92, 198, 255),
        "abyss_tome": (208, 152, 42, 255),
        "abyss_guardian": (54, 142, 184, 255),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, COLS)
        x0 = PAD + c * COL_W
        y0 = 58 + r * (CELL + LBL_H + PAD)
        is_special = m["tier"] in ("abyss_tome", "abyss_guardian")
        fk = floor_kind_for(m)
        bg = (49, 41, 84, 255) if fk == "monolith" else (36, 29, 59, 255)
        outline = (245, 207, 107, 255) if is_special else (164, 126, 238, 255)
        draw.rectangle([x0 - 2, y0 - 2, x0 + CELL + 2, y0 + CELL + 2], fill=bg, outline=outline, width=2 if is_special else 1)
        cell_im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        if shadow_im is not None and m["id"] not in HOVER_IDS:
            cell_im.alpha_composite(shadow_im)
        cell_im.alpha_composite(sprites[m["id"]])
        sheet.alpha_composite(cell_im.resize((CELL, CELL), Image.Resampling.NEAREST), (x0, y0))

        badge, _ = format_badge_and_depth(m)
        tag_col = tier_cols.get(m["tier"], (152, 66, 186, 255))
        bw = 50 if len(badge) >= 6 else 36
        draw.rectangle([x0, y0 + CELL + 4, x0 + bw, y0 + CELL + 18], fill=tag_col)
        draw.text((x0 + 3, y0 + CELL + 5), badge[:7], fill=(252, 250, 255, 255), font=f_sub)
        short_ko = m["name_ko"] if len(m["name_ko"]) <= 8 else m["name_ko"][:7] + "…"
        draw.text((x0 + bw + 4, y0 + CELL + 4), f"{idx + 1:02d}. {short_ko}", fill=(255, 235, 165, 255) if is_special else (246, 244, 255, 255), font=f_name)
        hp_s = f"{m['hp_10x'] / 10:.1f}".rstrip("0").rstrip(".")
        draw.text((x0, y0 + CELL + 22), f"HP {hp_s} · Spd {m['speed']} · {m['dcss_name'][:12]}", fill=(208, 200, 236, 255), font=f_sub)

    return sheet


def render_floor_lineup(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 2
    T = 32 * SCALE
    W_TILES, H_TILES = 20, 4
    im = Image.new("RGBA", (W_TILES * T, H_TILES * T + 44), (16, 12, 30, 255))
    draw = ImageDraw.Draw(im)
    f_title = bm2.load_font(15)
    f_sub = bm2.load_font(11)
    draw.text((12, 8), "이나의 고대 심연 (Ina's Ancient Abyss) 실전 2x 스케일 대조 — 1행 플레이어 10종 · 2~4행 심연 군단 29종", fill=(250, 246, 255, 255), font=f_title)
    draw.text((12, 27), "실제 ina-abyss01 심연 신경바닥(#241d3b) + 고대 성좌 신전석(#312954) 기준 1:1 크기·가독성 검증", fill=(245, 207, 107, 255), font=f_sub)

    for ty in range(H_TILES):
        for tx in range(W_TILES):
            if ty == 0:
                kind = "nerve" if tx < 12 else "monolith"
            else:
                slot = (ty - 1) * 10 + (tx // 2)
                kind = floor_kind_for(roster["monsters"][slot]) if slot < len(roster["monsters"]) else "monolith"
            tile = make_abyss_tile(tx * 3 + ty * 7, kind).resize((T, T), Image.Resampling.NEAREST)
            im.alpha_composite(tile, (tx * T, 44 + ty * T))

    sp_list, fits = bps.load_species_config()
    player_bases = bps.load_species_bases(sp_list)
    player_equips = {p.stem: Image.open(p).convert("RGBA") for p in sorted(PLAYER_EQUIP_DIR.glob("*.png"))}
    player_samples = [
        ("takodachi", dict(head="head_hat", hand1="hand1_staff_randart", hand2="hand2_orb_light")),
        ("danin", dict(cloak="cloak_red", body="body_plate", boots="boots_iron", head="head_iron_helm", hand1="hand1_sword", hand2="hand2_shield")),
        ("watamate", dict(cloak="cloak_red", body="body_scale", boots="boots_iron", hand1="hand1_battleaxe", hand2="hand2_buckler")),
        ("nousagi", dict(cloak="cloak_red", body="body_robe", hand1="hand1_dagger", hand2="hand2_buckler")),
        ("35p", dict(body="body_robe", hand1="hand1_staff_magic")),
        ("poyoyo", dict(cloak="cloak_red", body="body_animal_skin", hand1="hand1_giant_club")),
        ("boros", dict(body="body_chain", boots="barding_plate", hand1="hand1_halberd", hand2="hand2_shield")),
        ("nekko", dict(cloak="cloak_red", body="body_leather", boots="boots_iron", hand1="hand1_katana", hand2="hand2_buckler")),
        ("sukonbu", dict(cloak="cloak_red", body="body_robe", head="head_hat", hand1="hand1_staff", hand2="hand2_orb_light")),
        ("pebble", dict(cloak="cloak_red", body="body_chain", hand1="hand1_sword", hand2="hand2_buckler")),
    ]
    for i, (sp, gear_kw) in enumerate(player_samples):
        if sp not in player_bases:
            continue
        comp = bps.compose_doll(player_bases[sp], player_equips, fits[sp], **gear_kw)
        im.alpha_composite(comp.resize((T, T), Image.Resampling.NEAREST), (i * 2 * T, 44))

    for i, m in enumerate(roster["monsters"]):
        row = 1 + (i // 10)
        col = (i % 10) * 2
        px_x, px_y = col * T, 44 + row * T
        if shadow_im and m["id"] not in HOVER_IDS:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
    return im


def render_abyss_compare_sheet(
    title: str,
    subtitle: str,
    mons: list[dict],
    dcss_map: dict[str, Path],
    sprites: dict[str, Image.Image],
    out_path: Path,
) -> None:
    cols = 4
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
    sheet = Image.new("RGB", (W, H), (16, 12, 30))
    dr = ImageDraw.Draw(sheet)
    dr.rectangle([0, 0, W, 60], fill=(32, 24, 58))
    dr.text((pad, 9), title, fill=(250, 246, 255), font=f_h1)
    dr.text((pad, 37), subtitle, fill=(245, 207, 107), font=f_sub)

    tier_cols = {
        "abyss_horror": (152, 66, 186),
        "abyss_spawn": (98, 92, 198),
        "abyss_tome": (208, 152, 42),
        "abyss_guardian": (54, 142, 184),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, cols)
        x0 = pad + c * (cw + pad)
        y0 = 66 + pad + r * (ch + pad)
        mid = m["id"]
        is_sp = m["tier"] in ("abyss_tome", "abyss_guardian")
        fk = floor_kind_for(m)
        tile_bg = (49, 41, 84) if fk == "monolith" else (36, 29, 59)
        badge, depths_s = format_badge_and_depth(m)
        badge_bg = tier_cols.get(m["tier"], (152, 66, 186))

        dr.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=9, fill=(26, 21, 46), outline=(245, 207, 107) if is_sp else (164, 126, 238), width=2 if is_sp else 1)
        bw = 56 if len(badge) >= 6 else 40
        dr.rounded_rectangle([x0 + 10, y0 + 8, x0 + 10 + bw, y0 + 26], radius=4, fill=badge_bg)
        dr.text((x0 + 14, y0 + 10), badge, fill=(255, 250, 244), font=f_sm)
        hdr = f"{m['name_ko']} ({m['dcss_name']})"
        if len(hdr) > 29:
            hdr = hdr[:28] + "…"
        dr.text((x0 + 16 + bw, y0 + 8), hdr, fill=(255, 235, 165) if is_sp else (246, 244, 255), font=f_md)

        dcss_im = Image.open(resolve_dcss_tile(m, dcss_map)).convert("RGBA")
        holo_im = sprites[mid]

        bx1 = x0 + 36
        dr.rectangle([bx1, y0 + 32, bx1 + 102, y0 + 132], fill=tile_bg, outline=(104, 92, 162))
        s3_d = dcss_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_d, (bx1 + 3, y0 + 35), s3_d)

        dr.text((bx1 + 110, y0 + 72), "▶", fill=(245, 207, 107), font=f_md)

        bx2 = bx1 + 130
        dr.rectangle([bx2, y0 + 32, bx2 + 102, y0 + 132], fill=tile_bg, outline=(245, 207, 107) if is_sp else (178, 138, 248), width=2)
        s3_h = holo_im.resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(s3_h, (bx2 + 3, y0 + 35), s3_h)

        dr.rectangle([bx1, y0 + 132, bx1 + 102, y0 + 146], fill=(34, 28, 56))
        dr.text((bx1 + 28, y0 + 132), "돌죽 원본", fill=(186, 178, 228), font=f_xs)
        dr.rectangle([bx2, y0 + 132, bx2 + 102, y0 + 146], fill=(56, 42, 86) if is_sp else (48, 36, 78))
        dr.text((bx2 + 30, y0 + 132), "홀로크롤", fill=(245, 207, 107) if is_sp else (222, 194, 255), font=f_xs)

        bx3 = bx2 + 114
        dr.rectangle([bx3, y0 + 46, bx3 + 38, y0 + 84], fill=(36, 29, 59), outline=(104, 92, 162))
        sheet.paste(holo_im, (bx3 + 3, y0 + 49), holo_im)
        dr.rectangle([bx3, y0 + 92, bx3 + 38, y0 + 130], fill=(49, 41, 84), outline=(245, 207, 107) if is_sp else (178, 138, 248))
        sheet.paste(holo_im, (bx3 + 3, y0 + 95), holo_im)
        dr.text((bx3 + 2, y0 + 32), "1x심/신전", fill=(188, 178, 232), font=f_xs)

        hp_s = f"{m['hp_10x'] / 10:.1f}".rstrip("0").rstrip(".")
        sp_info = f"{depths_s} | HD {m['hd']} · HP {hp_s} · AC {m['ac']}/EV {m['ev']} · Spd {m['speed']}"
        dr.text((x0 + 12, y0 + 150), sp_info, fill=(228, 224, 248), font=f_sm)
        sp_txt = (", ".join(m["spells"][:3]) if m["spells"] else m["flavor_ko"])
        if len(sp_txt) > 40:
            sp_txt = sp_txt[:39] + "…"
        prefix = "스펠: " if m["spells"] else "★ "
        dr.text((x0 + 12, y0 + 168), f"{prefix}{sp_txt}", fill=(245, 214, 132), font=f_xs)

    sheet.save(out_path, "PNG")
    print(f"[SAVED COMPARE] {out_path}")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    REG_DIR.mkdir(parents=True, exist_ok=True)

    roster_raw = json.loads(DESIGN_JSON.read_text(encoding="utf-8"))
    w9b_mons = [m for m in roster_raw["monsters"] if m.get("wave") == "W9-B"]
    roster = {**roster_raw, "monsters": w9b_mons}
    verify_upstream_stats_w9b(roster)

    shadow_path = PLAYER_EQUIP_DIR / "shadow.png"
    shadow_im = Image.open(shadow_path).convert("RGBA") if shadow_path.exists() else None

    sprites: dict[str, Image.Image] = {}
    metrics: dict[str, dict] = {}
    expected_paths: set[Path] = set()
    for m in w9b_mons:
        mid = m["id"]
        in_path = OUT_DIR / m["sprite"]
        assert in_path.exists(), f"Missing committed 6.3 Astra W9-B monster sprite: {in_path}"
        expected_paths.add(in_path.resolve())
        im = Image.open(in_path)
        assert im.mode == "RGBA", f"{mid}: on-disk mode {im.mode} != RGBA"
        stat = audit_sprite_w9b(mid, im)
        sprites[mid] = im
        metrics[mid] = stat

    for p in REG_DIR.glob("*.png"):
        assert p.resolve() in expected_paths, f"Unexpected orphan W9-B monster PNG: {p}"

    max_cols = max(v["colors"] for v in metrics.values())
    min_cols = min(v["colors"] for v in metrics.values())
    min_lum = min(v["mean_lum"] for v in metrics.values())
    min_p90 = min(v["p90_lum"] for v in metrics.values())
    avg_hc = sum(v.pop("_hc_int_raw") for v in metrics.values()) / len(metrics)
    print(f"[PASS] Gate 2-4 — {len(sprites)}/{len(w9b_mons)} 6.3 Astra ultra 18-color Pure-1x 32x32 sprites passed (semi=0, cols<=18, c8=1, centered-float/ground/lum OK)")
    print(f"       Colors={min_cols}-{max_cols}/18 | Avg hc_int={avg_hc:.4f} | Min interior lum={min_lum:.1f} | Min p90 highlight={min_p90:.1f} (nerve=33/monolith=46)")

    sheet = render_roster_sheet(roster, sprites, shadow_im)
    sheet.save(OUT_DIR / "roster-sheet.png")
    lineup = render_floor_lineup(roster, sprites, shadow_im)
    lineup.save(OUT_DIR / "floor-combat-lineup.png")

    dcss_map = bm2.build_dcss_tile_map()
    render_abyss_compare_sheet(
        "[구역 9-B] 이나의 고대 심연 (Ina's Ancient Abyss · Option B) — 심연 군단·AO-chan 금서·수호자 29종 (돌죽 원본 ▶ 홀로크롤)",
        "원작 DCSS 0.34.1 스탯·스펠·비행 1:1 호환 · 성좌체 중앙배치 · AO-chan 걷는 마도서 4종 마스터 · 6.3 Astra 18색 순정 1x",
        w9b_mons, dcss_map, sprites, OUT_DIR / "compare-regular.png",
    )

    manifest = {
        "version": "1.0.0",
        "art_pipeline": "gpt-6.3-astra ultra + Ina Ancient Abyss Option B Family Masters 18-color Pure-1x (32x32 RGBA, semi=0, cols<=18, c8=1)",
        "wave": "W9-B",
        "zone": "이나의 고대 심연 (Ina's Ancient Abyss · 1–3F)",
        "engine": "0.34.1",
        "counts": {
            "total": len(w9b_mons),
            "regular": len(w9b_mons),
            "unique": 0,
        },
        "policy": roster_raw["policy"],
        "campaign_waves": roster_raw["campaign_waves"],
        "monsters": [{**m, "metrics": metrics[m["id"]]} for m in w9b_mons],
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "monsters-data.js").write_text(
        "// Auto-generated by scripts/build_monsters_abyss.py — do not hand-edit.\n"
        "window.HOLOCRAWL_MONSTERS_W9B = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"[DONE] Audited {len(w9b_mons)} W9-B Ina's Ancient Abyss 6.3 Astra ultra 18-color sprites + sheets + manifest v1.0.0 -> {OUT_DIR}")


if __name__ == "__main__":
    main()
