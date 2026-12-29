#!/usr/bin/env python3
"""
HoloCrawl (DCSS 0.34.1) — Wave 1 Monster Bestiary Verifier & Exporter (D:1-3 공연장 앞 거리).

Audits & packages 26 committed 6.3 Astra Pure-1x 32x32 RGBA Hololive-themed D:1-3 monster sprites:
- 17 D:1-3 regular monsters -> preview/monsters-d1-3/assets/regular/*.png
- 9 D:2-3 early named uniques -> preview/monsters-d1-3/assets/unique/*.png
- Enforces automated quality gates:
    1. 1:1 full upstream stat, attack, flag, resist, holiness, habitat, energy, god & mon-spell.h parity
       against engine/upstream/crawl-ref/source/dat/mons/*.yaml + mon-spell.h
    2. Exact 32x32 RGBA dimensions, semi=0, colors<=18 per sprite (v3 restrained readability standard)
    3. Grounding, bounding-box sanity, and interior highlight contrast vs city-street granite floor (#313842)
- Renders labeled 4x showcase sheet (roster-sheet.png), real-floor scale lineup vs Plan A++ 6.3 Astra playable species
  (floor-combat-lineup.png), manifest.json (v2.1.0), and monsters-data.js.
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
PLAYER_BASE_DIR = ROOT / "preview" / "player-species01" / "assets" / "base"
PLAYER_EQUIP_DIR = ROOT / "preview" / "player-species01" / "assets" / "equip"
OUT_DIR = ROOT / "preview" / "monsters-d1-3"
REG_DIR = OUT_DIR / "assets" / "regular"
UNIQ_DIR = OUT_DIR / "assets" / "unique"


# ==============================================================================
# GATE 1 — 1:1 UPSTREAM DCSS 0.34.1 YAML + MON-SPELL.H PARITY
# ==============================================================================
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
        if re.fullmatch(r"-?\d+", v):
            out[k] = int(v)
        else:
            out[k] = v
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


def verify_upstream_stats(roster: dict) -> None:
    """Assert 100% full parity between Wave 1 entries in design/monsters0341.json and upstream DCSS 0.34.1 YAMLs + mon-spell.h."""
    mons = [m for m in roster["monsters"] if m.get("wave", "W1") == "W1"]
    ids = [m["id"] for m in mons]
    enums = [m["dcss_enum"] for m in mons]
    assert len(ids) == len(set(ids)), "Duplicate monster id in monsters0341.json"
    assert len(enums) == len(set(enums)), "Duplicate dcss_enum in monsters0341.json"
    reg_cnt = sum(1 for m in mons if m["category"] == "regular")
    uniq_cnt = sum(1 for m in mons if m["category"] == "unique")
    assert reg_cnt == 17 and uniq_cnt == 9 and len(mons) == 26, f"Expected 17 regular + 9 unique = 26, got {reg_cnt}+{uniq_cnt}"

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
            return mm.group(1).strip().strip('"') if mm else default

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
        assert m["flags"] == up_flags, f"{m['id']} flags mismatch: {m['flags']} != {up_flags}"

        rm = re.search(r"^resists:\s*(\{[^}]*\})", txt, re.M)
        up_resists = _parse_inline_dict(rm.group(1)) if rm else {}
        assert m.get("resists", {}) == up_resists, f"{m['id']} resists mismatch: {m.get('resists', {})} != {up_resists}"

        hm = re.search(r"^holiness:\s*(\[[^\]]*\])", txt, re.M)
        up_holiness = _parse_inline_list(hm.group(1)) if hm else []
        assert m.get("holiness", []) == up_holiness, f"{m['id']} holiness mismatch: {m.get('holiness', [])} != {up_holiness}"

        up_hab = get_str("habitat", "land")
        assert m.get("habitat", "land") == up_hab, f"{m['id']} habitat mismatch: {m.get('habitat', 'land')} != {up_hab}"

        em = re.search(r"^energy:\s*(\{[^}]*\})", txt, re.M)
        up_energy = _parse_inline_dict(em.group(1)) if em else {}
        assert m.get("energy", {}) == up_energy, f"{m['id']} energy mismatch: {m.get('energy', {})} != {up_energy}"

        up_god_raw = get_str("god", "")
        up_god = f"GOD_{up_god_raw.upper()}" if up_god_raw else ""
        assert m.get("dcss_god", "") == up_god, f"{m['id']} dcss_god mismatch: {m.get('dcss_god', '')} != {up_god}"

        sp_key = get_str("spells", "")
        if sp_key:
            mst_key = "MST_" + sp_key.upper()
            assert mst_key in spellbooks, f"{m['id']} spellbook {mst_key} missing from parsed mon-spell.h"
            up_spells = spellbooks[mst_key]
        else:
            up_spells = []
        assert m["spells"] == up_spells, f"{m['id']} spells mismatch: {m['spells']} != {up_spells}"

        checked += 1
    print(f"[PASS] Gate 1 — Full upstream DCSS 0.34.1 YAML+Spell parity: {checked}/{len(mons)} exact matches ({reg_cnt} regular + {uniq_cnt} unique)")


# ==============================================================================
# GATE 2-4 — 6.3 ASTRA PURE-1x SPRITE AUDIT
# ==============================================================================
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
                if lum >= 36.0:  # exclude dark outline pixels when computing interior brightness
                    lit_lums.append(lum)
    assert semi == 0, f"{mid}: semi-transparent pixels={semi}"
    assert len(colors) <= 18, f"{mid}: colors={len(colors)} > 18 (v3 restrained palette gate)"
    assert xs, f"{mid}: empty sprite!"
    w = max(xs) - min(xs) + 1
    h = max(ys) - min(ys) + 1
    y_max = max(ys)
    assert w >= 14 and h >= 12, f"{mid}: silhouette too tiny ({w}x{h})"
    if mid == "bat":
        assert y_max <= 26, f"{mid}: flying bat should hover (y_max={y_max})"
    else:
        assert 27 <= y_max <= 31, f"{mid}: grounded creature y_max={y_max} outside [27..31]"

    fill = len(xs) / 1024.0
    mean_lum = sum(lit_lums) / max(1, len(lit_lums))
    sorted_lums = sorted(all_lums)
    p90_lum = sorted_lums[int(0.90 * (len(sorted_lums) - 1))]
    # Street floor luminance (#313842) ~ 54.4; ensure clear readable highlights & interior contrast
    assert mean_lum >= 70.0, f"{mid}: too dark on street floor (interior lum={mean_lum:.1f} < 70)"
    assert p90_lum >= 100.0, f"{mid}: weak highlight readability on street floor (p90 lum={p90_lum:.1f} < 100)"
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
    for p in [
        r"C:\Windows\Fonts\malgunbd.ttf",
        r"C:\Windows\Fonts\malgun.ttf",
        r"C:\Windows\Fonts\consola.ttf",
    ]:
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                pass
    return ImageFont.load_default()


def make_street_tile(seed_idx: int) -> Image.Image:
    """Replicate city-street-dcss01 dark granite flagstone (#2f3640-#343b45) for honest floor contrast QA."""
    bases = [(49, 56, 66), (51, 58, 68), (47, 54, 64), (52, 59, 69)]
    r, g, b = bases[seed_idx % 4]
    im = Image.new("RGBA", (32, 32), (r, g, b, 255))
    px = im.load()
    for x in range(32):
        px[x, 0] = (r + 7, g + 8, b + 9, 255)
        px[x, 31] = (r - 12, g - 13, b - 14, 255)
    for y in range(32):
        px[0, y] = (r + 5, g + 6, b + 7, 255)
        px[31, y] = (r - 12, g - 13, b - 14, 255)
    for i in range(18):
        fx = (seed_idx * 17 + i * 11 + 3) % 28 + 2
        fy = (seed_idx * 13 + i * 7 + 5) % 28 + 2
        delta = 4 if (i % 2 == 0) else -4
        px[fx, fy] = (r + delta, g + delta, b + delta, 255)
    return im


def render_roster_sheet(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    SCALE = 4
    CELL = 32 * SCALE
    COLS = 6
    COL_W = CELL + 34
    PAD = 16
    LBL_H = 44
    mons = roster["monsters"]
    rows = (len(mons) + COLS - 1) // COLS
    W = COLS * COL_W + PAD
    H = 56 + rows * (CELL + LBL_H + PAD) + PAD

    sheet = Image.new("RGBA", (W, H), (18, 22, 30, 255))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(18)
    f_name = load_font(11)
    f_sub = load_font(10)

    draw.text(
        (PAD, 12),
        "HoloCrawl (0.34.1) Wave 1: D:1-3 공연장 앞 거리 — Regular (17) + Early Uniques (9) · 6.3 Astra 4x",
        fill=(235, 244, 255, 255),
        font=f_title,
    )
    draw.text(
        (PAD, 36),
        "6.3 Astra Pure-1x v3 (32x32 RGBA, semi=0, cols<=18) · Restrained high-readability Hololive motifs on granite floor (#313842)",
        fill=(152, 178, 204, 255),
        font=f_sub,
    )

    for idx, m in enumerate(mons):
        r, c = divmod(idx, COLS)
        cx0 = PAD + c * COL_W
        x = cx0 + (COL_W - PAD - CELL) // 2
        y = 56 + PAD + r * (CELL + LBL_H + PAD)
        is_uniq = m["category"] == "unique"
        tile = make_street_tile(idx)
        tile4 = tile.resize((CELL, CELL), Image.Resampling.NEAREST)
        sheet.alpha_composite(tile4, (x, y))
        border_col = (242, 184, 72, 255) if is_uniq else (76, 94, 118, 255)
        draw.rectangle([x - 1, y - 1, x + CELL, y + CELL], outline=border_col, width=2 if is_uniq else 1)

        if shadow_im is not None and m["id"] != "bat":
            sheet.alpha_composite(shadow_im.resize((CELL, CELL), Image.Resampling.NEAREST), (x, y))
        spr4 = sprites[m["id"]].resize((CELL, CELL), Image.Resampling.NEAREST)
        sheet.alpha_composite(spr4, (x, y))

        badge = "UNIQ" if is_uniq else (f"D:{m['spawn'][0]['min_depth']}+")
        bcol = (162, 42, 86, 255) if is_uniq else ((42, 92, 134, 255) if m["tier"] == "d1_starter" else (136, 74, 34, 255))
        draw.rectangle([cx0, y + CELL + 5, cx0 + 34, y + CELL + 19], fill=bcol)
        draw.text((cx0 + 4, y + CELL + 6), badge, fill=(255, 248, 232, 255), font=f_sub)

        title_str = f"{idx + 1:02d}. {m['name_ko']}"
        if len(title_str) > 13:
            title_str = title_str[:12] + "…"
        draw.text((cx0 + 38, y + CELL + 5), title_str, fill=(255, 224, 148, 255) if is_uniq else (232, 242, 252, 255), font=f_name)
        hp_s = f"{m['hp_10x']/10:.1f}".rstrip("0").rstrip(".")
        dcss_short = m["dcss_name"] if len(m["dcss_name"]) <= 12 else m["dcss_name"][:11] + "…"
        sub_str = f"HP {hp_s} · Spd {m['speed']} · {dcss_short}"
        draw.text((cx0, y + CELL + 23), sub_str, fill=(154, 174, 198, 255), font=f_sub)

    return sheet


def render_floor_lineup(roster: dict, sprites: dict[str, Image.Image], shadow_im: Image.Image | None) -> Image.Image:
    """Show Plan A++ fitted 6.3 Astra playable species vs 6.3 Astra D:1-3 monsters on authentic city-street floor at 2x."""
    W_TILES = 16
    H_TILES = 6
    SCALE = 2
    T = 32 * SCALE
    im = Image.new("RGBA", (W_TILES * T, H_TILES * T + 44), (18, 22, 30, 255))
    draw = ImageDraw.Draw(im)
    f_title = load_font(15)
    f_sub = load_font(11)
    draw.text((12, 8), "Scale & Style Harmony (2x): 6.3 Astra + Plan A++ Players (Row 0) vs 6.3 Astra D:1-3 Mobs & Uniques (Rows 1-5)", fill=(235, 244, 255, 255), font=f_title)
    draw.text((12, 27), "Real city-street-dcss01 dark granite floor (#313842) — verify unified 6.3 Astra pixel density & Plan A++ 3-tier armor fit", fill=(150, 176, 200, 255), font=f_sub)

    for ty in range(H_TILES):
        for tx in range(W_TILES):
            tile = make_street_tile(tx * 3 + ty * 7).resize((T, T), Image.Resampling.NEAREST)
            im.alpha_composite(tile, (tx * T, 44 + ty * T))

    # Row 0: Sample 6.3 Astra playable species composed with exact Plan A++ fit rules
    sp_list, fits = bps.load_species_config()
    player_bases = bps.load_species_bases(sp_list)
    player_equips = {p.stem: Image.open(p).convert("RGBA") for p in PLAYER_EQUIP_DIR.glob("*.png")}
    player_samples = [
        ("danin", dict(cloak="cloak_red", body="body_plate", boots="boots_iron", head="head_iron_helm", hand1="hand1_sword", hand2="hand2_shield")),
        ("watamate", dict(cloak="cloak_red", body="body_scale", boots="boots_iron", hand1="hand1_battleaxe", hand2="hand2_buckler")),
        ("nousagi", dict(cloak="cloak_dark", body="body_robe", head="head_cap", hand1="hand1_dagger")),
        ("35p", dict(body="body_robe", hand1="hand1_staff_magic")),
        ("poyoyo", dict(cloak="cloak_red", body="body_animal_skin", hand1="hand1_giant_club")),
        ("boros", dict(body="body_chain", boots="barding_plate", hand1="hand1_halberd", hand2="hand2_shield")),
        ("takodachi", dict(head="head_hat", hand1="hand1_trident", hand2="hand2_shield")),
        ("nekko", dict(cloak="cloak_red", body="body_leather", boots="boots_iron", hand1="hand1_katana", hand2="hand2_buckler")),
    ]
    for i, (sp, gear_kw) in enumerate(player_samples):
        tx = 1 + i * 2
        px_x, px_y = tx * T, 44 + 0 * T
        comp = bps.compose_doll(player_bases[sp], player_equips, fits[sp], **gear_kw)
        im.alpha_composite(comp.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))

    regs = [m for m in roster["monsters"] if m["category"] == "regular"]
    uniqs = [m for m in roster["monsters"] if m["category"] == "unique"]

    for i, m in enumerate(regs):
        row = 1 + (i // 8)
        col = (i % 8) * 2 + (1 if row % 2 == 0 else 0)
        px_x, px_y = col * T, 44 + row * T
        if shadow_im and m["id"] != "bat":
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))

    for i, m in enumerate(uniqs):
        row = 4 + (i // 5)
        col = (i % 5) * 3 + 1
        px_x, px_y = col * T, 44 + row * T
        if shadow_im:
            im.alpha_composite(shadow_im.resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))
        im.alpha_composite(sprites[m["id"]].resize((T, T), Image.Resampling.NEAREST), (px_x, px_y))

    return im


def main() -> None:
    REG_DIR.mkdir(parents=True, exist_ok=True)
    UNIQ_DIR.mkdir(parents=True, exist_ok=True)

    roster_raw = json.loads(DESIGN_JSON.read_text(encoding="utf-8"))
    roster = {**roster_raw, "monsters": [m for m in roster_raw["monsters"] if m.get("wave", "W1") == "W1"]}
    verify_upstream_stats(roster)

    shadow_path = PLAYER_EQUIP_DIR / "shadow.png"
    shadow_im = Image.open(shadow_path).convert("RGBA") if shadow_path.exists() else None

    sprites: dict[str, Image.Image] = {}
    metrics: dict[str, dict] = {}
    expected_paths: set[Path] = set()
    for m in roster["monsters"]:
        mid = m["id"]
        in_path = OUT_DIR / m["sprite"]
        assert in_path.exists(), f"Missing committed 6.3 Astra monster sprite: {in_path}"
        expected_paths.add(in_path.resolve())
        im = Image.open(in_path).convert("RGBA")
        stat = audit_sprite(mid, im)
        sprites[mid] = im
        metrics[mid] = stat

    # Guard against orphan PNGs in assets/regular or assets/unique
    for folder in (REG_DIR, UNIQ_DIR):
        for p in folder.glob("*.png"):
            assert p.resolve() in expected_paths, f"Unexpected orphan monster PNG: {p}"

    total = len(roster["monsters"])
    max_cols = max(v["colors"] for v in metrics.values())
    min_lum = min(v["mean_lum"] for v in metrics.values())
    min_p90 = min(v["p90_lum"] for v in metrics.values())
    print(f"[PASS] Gate 2-4 — {len(sprites)}/{total} 6.3 Astra Pure-1x v3 32x32 sprites passed (semi=0, cols<=18, bbox/ground OK)")
    print(f"       Max colors={max_cols}/18 | Min interior lum={min_lum:.1f} | Min p90 highlight={min_p90:.1f} (floor=54.4)")

    sheet = render_roster_sheet(roster, sprites, shadow_im)
    sheet.save(OUT_DIR / "roster-sheet.png")
    lineup = render_floor_lineup(roster, sprites, shadow_im)
    lineup.save(OUT_DIR / "floor-combat-lineup.png")

    manifest = {
        "version": "2.1.0",
        "art_pipeline": "gpt-6.3-astra + restrained 18-color Pure-1x (32x32 RGBA, semi=0, cols<=18)",
        "wave": "W1",
        "zone": "잔향도시 1–3층 (공연장 앞 거리)",
        "engine": "0.34.1",
        "counts": {
            "total": len(roster["monsters"]),
            "regular": sum(1 for m in roster["monsters"] if m["category"] == "regular"),
            "unique": sum(1 for m in roster["monsters"] if m["category"] == "unique"),
        },
        "policy": roster["policy"],
        "campaign_waves": roster["campaign_waves"],
        "monsters": [
            {**m, "metrics": metrics[m["id"]]}
            for m in roster["monsters"]
        ],
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "monsters-data.js").write_text(
        "// Auto-generated by scripts/build_monsters_d1_3.py — do not hand-edit.\n"
        "window.HOLOCRAWL_MONSTERS_W1 = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"[DONE] Audited 26 Astra v3 sprites + rendered sheets + manifest v2.1.0 -> {OUT_DIR}")


if __name__ == "__main__":
    main()
