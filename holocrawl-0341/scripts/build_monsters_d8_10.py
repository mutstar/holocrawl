#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Wave 3 Monster Bestiary Verifier & Exporter (D:8-10 끝나지 않는 축제).

Audits & packages 26 committed 6.3 Astra ultra Pure-1x 32x32 RGBA Hololive-themed D:8-10 monster sprites:
- 12 NEW D:8-10 regular monsters -> preview/monsters-d8-10/assets/regular/*.png
- 14 NEW D:8-10 named uniques  -> preview/monsters-d8-10/assets/unique/*.png
- Enforces automated quality gates:
    1. 1:1 full upstream stat, attack, flag, resist, holiness, habitat, energy, god & mon-spell.h parity
       against engine/upstream/crawl-ref/source/dat/mons/*.yaml + mon-spell.h
    2. Exact 32x32 RGBA dimensions, semi=0, colors<=18 per sprite (v3 restrained readability standard)
    3. Grounding/hovering, bounding-box sanity, and interior highlight contrast vs city-festival floor (#383444)
- Renders labeled 4x showcase sheet (roster-sheet.png), real-floor scale lineup vs Plan A++ 6.3 Astra playable species
  (floor-combat-lineup.png), side-by-side DCSS 0.34.1 vs HoloCrawl v3 comparison sheets (regular & uniques),
  manifest.json (v1.0.0), and monsters-data.js.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import build_player_species01 as bps
import build_monsters_d4_7 as bm2

DESIGN_JSON = ROOT / "design" / "monsters0341.json"
PLAYER_BASE_DIR = ROOT / "preview" / "player-species01" / "assets" / "base"
PLAYER_EQUIP_DIR = ROOT / "preview" / "player-species01" / "assets" / "equip"
OUT_DIR = ROOT / "preview" / "monsters-d8-10"
REG_DIR = OUT_DIR / "assets" / "regular"
UNIQ_DIR = OUT_DIR / "assets" / "unique"

HOVER_IDS = {"shadowghast", "wraith", "unseen_horror", "vampire_mosquito"}


def verify_upstream_stats_w3(roster: dict) -> None:
    mons = roster["monsters"]
    ids = [m["id"] for m in mons]
    enums = [m["dcss_enum"] for m in mons]
    assert len(ids) == len(set(ids)), "Duplicate monster id in Wave 3"
    assert len(enums) == len(set(enums)), "Duplicate dcss_enum in Wave 3"
    reg_cnt = sum(1 for m in mons if m["category"] == "regular")
    uniq_cnt = sum(1 for m in mons if m["category"] == "unique")
    assert reg_cnt == 12 and uniq_cnt == 14 and len(mons) == 26, f"Expected 12 regular + 14 unique = 26, got {reg_cnt}+{uniq_cnt}"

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


def make_festival_tile(seed_idx: int) -> Image.Image:
    """Replicate city-festival-dcss01 dark twilight festival cobble floor (#353142-#3c384a) for honest D:8-10 QA."""
    bases = [(56, 52, 68), (59, 55, 72), (53, 49, 65), (61, 57, 74)]
    r, g, b = bases[seed_idx % 4]
    im = Image.new("RGBA", (32, 32), (r, g, b, 255))
    px = im.load()
    for x in range(32):
        px[x, 0] = (r + 8, g + 8, b + 10, 255)
        px[x, 31] = (r - 12, g - 12, b - 14, 255)
    for y in range(32):
        px[0, y] = (r + 6, g + 6, b + 8, 255)
        px[31, y] = (r - 12, g - 12, b - 14, 255)
    for i in range(14):
        fx = (seed_idx * 19 + i * 11 + 5) % 28 + 2
        fy = (seed_idx * 13 + i * 7 + 3) % 28 + 2
        d = 5 if (i % 2 == 0) else -4
        px[fx, fy] = (r + d, g + d, b + d, 255)
    return im


def audit_sprite_w3(mid: str, im: Image.Image) -> dict:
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
        assert 20 <= y_max <= 26, f"{mid}: hovering creature y_max={y_max} outside [20..26]"
    else:
        assert 26 <= y_max <= 31, f"{mid}: grounded creature y_max={y_max} outside [26..31]"

    fill = len(xs) / 1024.0
    mean_lum = sum(lit_lums) / max(1, len(lit_lums))
    sorted_lums = sorted(all_lums)
    p90_lum = sorted_lums[int(0.90 * (len(sorted_lums) - 1))]
    assert mean_lum >= 68.0, f"{mid}: too dark on festival floor (interior lum={mean_lum:.1f} < 68)"
    assert p90_lum >= 98.0, f"{mid}: weak highlight readability on festival floor (p90 lum={p90_lum:.1f} < 98)"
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

    sheet = Image.new("RGBA", (W, H), (18, 20, 30, 255))
    draw = ImageDraw.Draw(sheet)
    f_title = bm2.load_font(18)
    f_name = bm2.load_font(11)
    f_sub = bm2.load_font(10)

    draw.text((PAD, 12), "HoloCrawl (0.34.1) Wave 3: D:8-10 끝나지 않는 축제 — New Regular (12) + Named Uniques (14) · 6.3 Astra ultra 4x", fill=(235, 244, 255, 255), font=f_title)
    draw.text((PAD, 36), "6.3 Astra ultra Pure-1x v3 (32x32 RGBA, semi=0, cols<=18) · Classic DCSS silhouettes + Hololive festival motifs on twilight floor (#383444)", fill=(168, 178, 214, 255), font=f_sub)

    tier_cols = {
        "d8_regular": (56, 118, 168, 255),
        "d9_regular": (122, 76, 164, 255),
        "d10_regular": (166, 78, 52, 255),
        "d8_10_unique": (176, 44, 92, 255),
    }

    for idx, m in enumerate(mons):
        r, c = divmod(idx, COLS)
        cx0 = PAD + c * COL_W
        x = cx0 + (COL_W - PAD - CELL) // 2
        y = 58 + PAD + r * (CELL + LBL_H + PAD)
        is_uniq = m["category"] == "unique"
        tile4 = make_festival_tile(idx).resize((CELL, CELL), Image.Resampling.NEAREST)
        sheet.alpha_composite(tile4, (x, y))
        border_col = (242, 184, 72, 255) if is_uniq else (86, 94, 124, 255)
        draw.rectangle([x - 1, y - 1, x + CELL, y + CELL], outline=border_col, width=2 if is_uniq else 1)

        if shadow_im is not None and m["id"] not in HOVER_IDS:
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
        draw.text((cx0, y + CELL + 23), f"HP {hp_s} · Spd {m['speed']} · {dcss_short}", fill=(162, 178, 206, 255), font=f_sub)

    return sheet


def render_floor_lineup(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 2
    T = 32 * SCALE
    W_TILES, H_TILES = 16, 5
    im = Image.new("RGBA", (W_TILES * T, H_TILES * T + 44), (16, 18, 28, 255))
    draw = ImageDraw.Draw(im)
    f_title = bm2.load_font(15)
    f_sub = bm2.load_font(11)
    draw.text((12, 8), "D:8-10 끝나지 않는 축제 실전 2x 스케일 대조 — 1행 플레이어 8종 · 2~3행 일반 12종 · 4~5행 네임드 14종", fill=(235, 244, 255, 255), font=f_title)
    draw.text((12, 27), "실제 city-festival 야간 바닥(#383444) 기준 1:1 크기·실루엣·명암 가독성 검증", fill=(164, 178, 212, 255), font=f_sub)

    for ty in range(H_TILES):
        for tx in range(W_TILES):
            tile = make_festival_tile(tx * 3 + ty * 7).resize((T, T), Image.Resampling.NEAREST)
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

    regs = [m for m in roster["monsters"] if m["category"] == "regular"]
    uniqs = [m for m in roster["monsters"] if m["category"] == "unique"]

    for i, m in enumerate(regs):
        row = 1 + (i // 6)
        col = (i % 6) * 2 + 1 + (row % 2)
        px_x, px_y = col * T, 44 + row * T
        if shadow_im and m["id"] not in HOVER_IDS:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))

    for i, m in enumerate(uniqs):
        row = 3 + (i // 7)
        col = (i % 7) * 2 + 1
        px_x, px_y = col * T, 44 + row * T
        if shadow_im:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))

    return im


def main() -> None:
    REG_DIR.mkdir(parents=True, exist_ok=True)
    UNIQ_DIR.mkdir(parents=True, exist_ok=True)

    roster_raw = json.loads(DESIGN_JSON.read_text(encoding="utf-8"))
    w3_mons = [m for m in roster_raw["monsters"] if m.get("wave") == "W3"]
    roster = {**roster_raw, "monsters": w3_mons}
    verify_upstream_stats_w3(roster)

    shadow_path = PLAYER_EQUIP_DIR / "shadow.png"
    shadow_im = Image.open(shadow_path).convert("RGBA") if shadow_path.exists() else None

    sprites: dict[str, Image.Image] = {}
    metrics: dict[str, dict] = {}
    expected_paths: set[Path] = set()
    for m in w3_mons:
        mid = m["id"]
        in_path = OUT_DIR / m["sprite"]
        assert in_path.exists(), f"Missing committed 6.3 Astra W3 monster sprite: {in_path}"
        expected_paths.add(in_path.resolve())
        im = Image.open(in_path)
        assert im.mode == "RGBA", f"{mid}: on-disk mode {im.mode} != RGBA"
        stat = audit_sprite_w3(mid, im)
        sprites[mid] = im
        metrics[mid] = stat

    for folder in (REG_DIR, UNIQ_DIR):
        for p in folder.glob("*.png"):
            assert p.resolve() in expected_paths, f"Unexpected orphan W3 monster PNG: {p}"

    max_cols = max(v["colors"] for v in metrics.values())
    min_lum = min(v["mean_lum"] for v in metrics.values())
    min_p90 = min(v["p90_lum"] for v in metrics.values())
    print(f"[PASS] Gate 2-4 — {len(sprites)}/{len(w3_mons)} 6.3 Astra ultra Pure-1x v3 32x32 sprites passed (semi=0, cols<=18, bbox/ground OK)")
    print(f"       Max colors={max_cols}/18 | Min interior lum={min_lum:.1f} | Min p90 highlight={min_p90:.1f} (floor=56.2)")

    sheet = render_roster_sheet(roster, sprites, shadow_im)
    sheet.save(OUT_DIR / "roster-sheet.png")
    lineup = render_floor_lineup(roster, sprites, shadow_im)
    lineup.save(OUT_DIR / "floor-combat-lineup.png")

    dcss_map = bm2.build_dcss_tile_map()
    regs = [m for m in w3_mons if m["category"] == "regular"]
    uniqs = [m for m in w3_mons if m["category"] == "unique"]
    bm2.render_dcss_compare_sheet(
        "[구역 3] 8~10층 끝나지 않는 축제 — 신규 일반 몬스터 12종 (돌죽 원본 ▶ 홀로크롤)",
        "원작 DCSS 0.34.1 스탯·스펠 1:1 호환 · 6.3 Astra ultra 고밀도 18색 순정 1x (3x 확대 + 1x 실기 동시 비교)",
        regs, dcss_map, sprites, OUT_DIR / "compare-regular.png",
    )
    bm2.render_dcss_compare_sheet(
        "[구역 3] 8~10층 끝나지 않는 축제 — 네임드 유니크 14종 (돌죽 원본 ▶ 홀로크롤)",
        "나무위키 공식 한글명 적용 · 원작 명캐 실루엣 계승 + 홀로라이브 축제·복장·무기 강화 · 6.3 Astra ultra 18색 순정 1x",
        uniqs, dcss_map, sprites, OUT_DIR / "compare-uniques.png",
    )

    manifest = {
        "version": "1.0.0",
        "art_pipeline": "gpt-6.3-astra ultra + DCSS-master 1px 18-color Pure-1x (32x32 RGBA, semi=0, cols<=18)",
        "wave": "W3",
        "zone": "잔향도시 8–10층 (끝나지 않는 축제)",
        "engine": "0.34.1",
        "counts": {
            "total": len(w3_mons),
            "regular": len(regs),
            "unique": len(uniqs),
        },
        "policy": roster_raw["policy"],
        "campaign_waves": roster_raw["campaign_waves"],
        "monsters": [{**m, "metrics": metrics[m["id"]]} for m in w3_mons],
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "monsters-data.js").write_text(
        "// Auto-generated by scripts/build_monsters_d8_10.py — do not hand-edit.\n"
        "window.HOLOCRAWL_MONSTERS_W3 = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"[DONE] Audited {len(w3_mons)} W3 Astra ultra v3 sprites + sheets + manifest v1.0.0 -> {OUT_DIR}")


if __name__ == "__main__":
    main()
