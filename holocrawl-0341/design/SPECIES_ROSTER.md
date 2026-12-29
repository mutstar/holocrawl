# HoloCrawl (`0.34.1`) — Player Species Roster & 32×32 Paper-Doll Standard (`6.3 Astra` · Plan A++)

> **Status**: **LOCKED & EXPORTED (15 Playable Species · `6.3 Astra` Native-1× Bases & 28 Gear + 20 Restyled Upstream DCSS `0.34.1` Hand1 Weapons + 1 HoloCrawl `8×30` Orb-Staff · 128 PNGs)**  
> **Engine Baseline**: Dungeon Crawl Stone Soup `0.34.1` (`engine/upstream/crawl-ref/source/dat/species/*.yaml`, `player-equip.cc`, `tilepick-p.cc`, `tiledoll.cc`)  
> **Machine-Readable Data**: `design/species0341.json` (`v2.3.0`)  
> **Generator & Quality Gate**: `scripts/build_player_species01.py`  
> **Exported Pure-1× Assets & Interactive Studio**: `preview/player-species01/` (`assets/base/*.png` [15 `6.3 Astra` Native-1×], `assets/equip/*.png` [113 = 28 `6.3 Astra` Native-1× wearables/shields + 20 color/size-restyled DCSS `0.34.1` weapons + 1 original HoloCrawl `8×30` orb-staff + `shadow` + `head_hat_tako` + 9 `_slim` + 9 `_wide` body + 2 `_wide` cloak + 21 `_magic` + 21 `_randart`], `index.html`, `manifest.json` `v4.0.0`, `doll-fit-data.js`, `equip-catalog.png`)

---

## 1. Design Principles
1. **Authentic DCSS `0.34.1` Mechanics**: Every HoloCrawl species maps 1:1 to a real active DCSS `0.34.1` species (`SP_*`) preserving genuine equipment slot restrictions, mutations, aptitudes, and distinct playstyles.
2. **Biological & Lore Alignment**: Every mascot's physical biology (ram horns, bunny speed, duck beak/talons, oni horns/club, snake tail, octopus tentacles, feline claws, plant root, clockwork automaton, ghost) directly matches its DCSS base species traits.
3. **32×32 `6.3 Astra` Pure-1× Bases + Plan A++ 3-Tier Adaptive Paper-Doll Fit Standard**:
   - All **15 playable species bases** are forged via `gpt-6.3-astra` (`scripts/sprite-forge/astra_batch.mjs`) + `pixel_look.py cast --colors 32` Pure-1× (`15/15 NATIVE <= 32×32`) with surgical pixel-exact eye cleanup (`watamate`, `duck`, `poyoyo`, `nekko`, `danin`) and horizontal face-centering onto `cx = 15.5`, including official-reference faithful silhouettes for `chattini` (`preview/player-species01/references/official_chattini_front_side.png`) and `nekko` (`preview/player-species01/references/official_nekko_carrot.png`).
   - **Plan A++ 3-Tier Adaptive Equipment Fit (`design/species0341.json` → `doll_fit` / `preview/player-species01/doll-fit-data.js`)**:
     - **Three-tier torso silhouette (`slim` / `standard` / `wide`) + curved U-neckline with cast neck shadow**:
       - **`_slim` (`9 body_*_slim.png`, `14–16px` tucked shoulders, zero floating bat-wing sleeves)** for the 6 slender/petite/low-collar wearable species (`sukonbu`, `35p`, `nousagi`, `boros`, `otomo`, `nekko`).
       - **`standard`** for `human`.
       - **`_wide` (`9 body_*_wide.png` + `2 cloak_*_wide.png`, `+4px` broad wrapped torso)** for the 5 plump/broad wearable species (`watamate`, `danin`, `pebble`, `duck`, `poyoyo`).
       - Every body armor features a curved U-collar + 1px cast chin shadow so character faces/chins rest naturally above the neckline rather than looking pasted on.
     - **Per-species centerline alignment (`body_x`)**: Aligns armor/cloak/hat/boots/barding dead-center directly beneath odd-centered (`x=15.0`) mascot faces (`watamate`, `danin`, `sukonbu`, `nousagi`, `otomo` `body_x: -1`).
     - **Split Left/Right alignment (`boots`, `gloves`)**: `boots` split around `x=16` by `(-boots_spread + body_x, +boots_spread + body_x, boots_y)`; `gloves` split by `(hand1_x, hand2_x, min(body_y, 1))`.
     - **Edge-clamped safe shift (`cloak`, `barding`, `body`, `scarf_cyan`, `head`, `hand1`, `hand2`)**: Clamped strictly against each sprite's tight bounding box (`0px` outer outline clipping).
   - **Hard Automated Quality Gates** (enforced by `scripts/build_player_species01.py`):
     - Exact `32×32` RGBA dimensions, `semi = 0` (except translucent `shadow.png`), `colors <= 32` per sprite across all 15 bases + 113 equips (with orphan PNG guards on both `base/` and `equip/`).
     - All **49** committed base equipment PNGs (28 `6.3 Astra` Native-1× wearables/shields + 20 color/size-restyled upstream DCSS `0.34.1` `rltiles/player/hand1` weapons + 1 original HoloCrawl `8×30` orb-staff, all with unbroken `#000000` outer borders) preserved byte-identical by the exporter, with all **64** derived overlays (`_slim`/`_wide` center-10px locked, `_magic`/`_randart` HSV-remapped, `head_hat_tako`, `shadow`) generated deterministically.
     - **Slot & tier parity**: non-empty L/R split halves (`x<16` & `x>=16`) on all `boots_*` and `gloves_*`; body armors centered within `|cx - 15.5| <= 2.0` below `y >= 14`; all `21 × 3 = 63` weapon PNGs inside `x <= 14` with exact `normal == magic == randart` bounding-box and opaque-pixel parity.

---

## 2. Locked 15-Species Roster (`5 / 5 / 5`)

### Simple / Starter Tier (5 Species)
| # | Species Name | Talent / Motif | DCSS `0.34.1` Base (`enum`) | HP / MP / XP / Size | Equipment Restrictions | Core Mechanics & Playstyle | Doll Group |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **인간 (Human)** | 일반 리스너 (홀로 팬) | Human (`SP_HUMAN`) | `0 / 0 / 0` · Medium | None (Full slots) | Balanced `8/8/8` all-rounder + `MUT_EXPLORE_REGEN` (fast HP/MP regen while exploring) | **Group A** (`Standard` fit) |
| 2 | **와타메이트 (Watamate)** | 츠노마키 와타메 (JP 4기 · 뿔 양) | Minotaur (`SP_MINOTAUR`) | `+1 / -1 / -1` · Medium | **No hard helmets** (`MUT_HORNS 2`, hats OK) | `MUT_REFLEXIVE_HEADBUTT` (horned ram counter-headbutt) + top martial aptitudes | **Group A** (Horns preserved) |
| 3 | **백은 기사단원 (Danin)** | 시로가네 노엘 (JP 3기 · 기사단 햄스터) | Mountain Dwarf (`SP_MOUNTAIN_DWARF`) | `+1 / 0 / -1` · Medium | None (Full slots) | `MUT_ARTEFACT_ENCHANTING` (enchant artefact gear) + `MUT_RUNIC_MAGIC` (low heavy-armor spell penalty) | **Group A** (`Wide` fit) |
| 4 | **페블 (Pebble)** | 코세키 비쥬 (EN Advent · 돌멩이) | Gargoyle (`SP_GARGOYLE`) | `-2 / 0 / 0` · Medium | None (Full slots, `no_hair`) | `MUT_STONE_BODY` (scaling innate AC, rPois, petrify/sickness immune) + `rElec` + `rN+` + torment resist + Lv14 `MUT_BIG_WINGS` | **Group A** (Forehead diamond gem) |
| 5 | **스콘부 (Sukonbu)** | 시라카미 후부키 (JP 1기/게이머즈 · 신사 여우) | Deep Elf (`SP_DEEP_ELF`) | `-2 / +2 / -1` · Medium | None (typically robe + staff) | `MUT_MANA_REGENERATION` + top magic aptitudes across all schools (pure mage) | **Group A** (`Slim` fit · `body_y:+3`) |

### Intermediate Tier (5 Species)
| # | Species Name | Talent / Motif | DCSS `0.34.1` Base (`enum`) | HP / MP / XP / Size | Equipment Restrictions | Core Mechanics & Playstyle | Doll Group |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 6 | **35P (Mikopi)** | 사쿠라 미코 (JP 0기 · 용암/방화 엘리트 무녀팬) | Djinni (`SP_DJINNI`) | `-1 / 0 / +1` · Medium | **No boots / legs** (`no_feet`, `MUT_FLOAT`) | `rF++`, `rC-`, `MUT_INNATE_CASTER` (auto random spells on level-up), `MUT_HP_CASTING`, sickness immunity | **Group B** (Boots HIDE, Body `cut_bottom(22)`) |
| 7 | **스바루도 오리 (Subarudo Duck)** | 오오조라 스바루 (JP 2기 · 오리) | Tengu (`SP_TENGU`) | `-2 / +1 / 0` · Medium | **No hard helmets** (`MUT_BEAK`, hats OK) + **No boots** (`MUT_TALONS 3`) | Beak + talons aux attacks + `MUT_ACROBATIC` + Lv7 permanent `MUT_TENGU_FLIGHT` | **Group B** (Cap/Beak/Feet preserved) |
| 8 | **노우사기 (Nousagi)** | 우사다 페코라 (JP 3기 · 야생 토끼) | Spriggan (`SP_SPRIGGAN`) | `-3 / +1 / -1` · Little | **No normal body armor (robes/animal skin/dragon scales only), no large melee weapons, no kite/tower shields, no helmets/gloves/boots** | `MUT_FAST 3` (1.6× sprint speed) + `MUT_ACUTE_VISION` (see invisible) + elite stealth/kiting | **Group B** (Ears & carrots preserved) |
| 9 | **포요요 (Poyoyo)** | 나키리 아야메 (JP 2기 · 오니 도깨비) | Oni (`SP_ONI`) | `+3 / 0 / 0` · Large | **No normal armor, no bucklers, no helmets/gloves/boots** (robes/animal skin/dragon scales/hats/cloaks + **Giant Clubs** & kite/tower shields) | `MUT_DOUBLE_POTION_HEAL` + `MUT_DRUNKEN_BRAWLING` (AoE cleave on quaff) + `MUT_TOUGH_SKIN` + `MUT_HORNS 1` | **Group B** (Large minimal gear) |
| 10 | **보로스 (Boros)** | 오로 크로니 (EN Promise · 시간 뱀) | Naga (`SP_NAGA`) | `+2 / 0 / 0` · Large (`small_torso`) | **No boots/legs**, wears **Barding** (`SLOT_BARDING`) | `MUT_SPIT_POISON` + `rPois` + `MUT_CONSTRICTING_TAIL` + `MUT_ACUTE_VISION` + stealth `+5` | **Group B** (Boots HIDE, Body `cut_bottom(21)`, S-curve snake tail) |

### Advanced / Exotic Tier (5 Species)
| # | Species Name | Talent / Motif | DCSS `0.34.1` Base (`enum`) | HP / MP / XP / Size | Equipment Restrictions | Core Mechanics & Playstyle | Doll Group |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 11 | **오토모 (Otomo)** | 세실리아 이머그린 (EN Justice · 태엽 인형) | Coglin (`SP_COGLIN`) | `0 / 0 / 0` · Medium | **No rings / amulets** (`MUT_NO_JEWELLERY`); gains **Offhand Weapon** + **1 Gizmo slot** | Dual-wielding (`MUT_WIELD_OFFHAND`) + `MUT_WARMUP_STRIKES` + Lv14 Gizmo choice | **Group A** (Offhand auto-mirrored) |
| 12 | **타코다치 (Takodachi)** | 니노마에 이나니스 (EN Myth · 덤보문어) | Octopode (`SP_OCTOPODE`) | `-1 / 0 / 0` · Medium | **No body armor, cloak, gloves, boots, or hard helmets** (hats/weapon/shield only); **8 Ring slots** | 8-ring synergy + tentacle constriction + `MUT_CAMOUFLAGE` + `MUT_GELATINOUS_BODY` + amphibious | **Group C** (0 armor overlays, `hat_y=+2`) |
| 13 | **챠티니 (Chattini)** | 라오라 판테라 (EN Justice · 파란 표범) | Felid (`SP_FELID`) | `-3 / +1 / -1` · Little | **No weapons, shields, or any armor** (2 rings + 1 amulet only) | `MUT_MULTILIVED` (extra lives) + `MUT_CLAWS` + `MUT_FANGS 3` + `MUT_SHAGGY_FUR` + `MUT_ACUTE_VISION` | **Group C** (0 equipment overlays!) |
| 14 | **요릭 (Yorick)** | 시오리 노벨라 (EN Advent · 잉크 유령) | Poltergeist (`SP_POLTERGEIST`) | `-1 / 0 / 0` · Medium (Undead) | **No body armor**; **6 Haunted Aux slots** (any mix of hats/gloves/boots/cloaks) | Insubstantial (`MUT_FORMLESS`, `MUT_FLOAT`, petrify/net/fire immune, `rN+++`, `rC+`, torment resist) + `MUT_TRICKSTER` | **Group C** (Armor auto-HIDE!) |
| 15 | **넷코 (Nekko)** | 모모스즈 네네 (JP 5기 · 뿌리채소 요정) | Vine Stalker (`SP_VINE_STALKER`) | `-3 / +1 / 0` · Medium | None (`no_ears`, full slots) | `MUT_NO_POTION_HEAL 2`, compensated by `MUT_REGENERATION` + `MUT_MANA_SHIELD` + `MUT_ANTIMAGIC_BITE` + `MUT_FANGS` | **Group A** (`Slim` belly fit · `body_y:+5`, `cut_bottom:24`, vivid carrot orange) |

---

## 3. Paper-Doll Asset Production Status (`100% Complete` — `6.3 Astra` Bases & Wearables + Restyled DCSS Weapons · 128 PNGs)
- **Exported & Verified (`preview/player-species01/`, `manifest.json` `v4.0.0`)**:
  - **Base Sprites (`15/15` Complete — `6.3 Astra` Pure-1× NATIVE · Eyes Cleaned & Face-Centered)**: `preview/player-species01/assets/base/*.png`
  - **Shared Hybrid Plan A++ 3-Tier Equipment Kit (`28` `6.3 Astra` Native-1× Wearables/Shields + `20` Color/Size-Restyled DCSS `0.34.1` Hand1 Weapons + `1` HoloCrawl `8×30` Orb-Staff + `64` Zero-Resize Derived = `113` PNGs Complete)**:
    - **Shadow (`1`)**: `shadow`
    - **Body Armor (`9` Standard + `9` `_slim` + `9` `_wide` = `27`)**: `body_animal_skin`, `body_leather`, `body_scale`, `body_chain`, `body_plate`, `body_crystal_plate`, `body_dragon_red`, `body_dragon_gold`, `body_robe` (+ zero-resize `_slim` for `sukonbu`/`35p`/`nousagi`/`boros`/`otomo`/`nekko` and `_wide` for `watamate`/`danin`/`pebble`/`duck`/`poyoyo`; center chest/buckle interior `x=11..20` locked 1:1 untouched)
    - **Cloaks & Scarves (`3` Standard + `2` `_wide` = `5`)**: `cloak_red`, `cloak_dark`, `scarf_cyan` (+ zero-resize `cloak_red_wide`, `cloak_dark_wide`)
    - **Headgear (`7`)**: `head_cap`, `head_crown`, `head_hat`, `head_hat_tako` (shifted `+3y` legacy compat), `head_iron_helm`, `head_helm`, `head_horned_helm`
    - **Boots, Gloves & Naga Barding (`6`)**: `boots_leather`, `boots_iron`, `gloves_leather`, `gloves_gauntlet`, `barding_leather`, `barding_plate` *(split left/right shift adapts boots via `±boots_spread + body_x` & gloves via `hand1_x`/`hand2_x`, `min(body_y, 1)`)*
    - **Hand2 Shields & Orb (`4`)**: `hand2_buckler`, `hand2_shield`, `hand2_tower_shield`, `hand2_orb_light` *(Coglin 1H offhand weapons auto-mirror `Hand1` via engine `mirror_weapon` / studio `mirror_hand1`)*
    - **Hand1 Weapons (`21 × 3 DCSS Tiers = 63` PNGs)**: `hand1_dagger`, `hand1_rapier`, `hand1_katana`, `hand1_sword`, `hand1_greatsword`, `hand1_battleaxe`, `hand1_club`, `hand1_hammer`, `hand1_morningstar`, `hand1_giant_club`, `hand1_spear`, `hand1_trident`, `hand1_halberd`, `hand1_scythe`, `hand1_quarterstaff`, `hand1_staff`, `hand1_bow`, `hand1_arbalest`, `hand1_hand_cannon`, `hand1_sling`, `hand1_whip` — each exported in DCSS `0.34.1` `%enchant_variation` 3-tier parity: **Normal**, **`_magic`** (arcane cobalt steel + ruby haft + bright gold; emerald orb on `hand1_staff`), and **`_randart`** (radiant sun-gold + emerald guard + royal amethyst haft; ruby orb on `hand1_staff`).
- **Art & Alignment Gates Locked**:
  - `6.3 Astra` Native-1× bases (`15/15 NATIVE <= 32×32`) + `28` `6.3 Astra` Native-1× wearables/shields + `20` color/size-restyled DCSS `0.34.1` weapons + `1` HoloCrawl `8×30` orb-staff + `64` zero-resize derivatives (`128/128` native RGBA `32×32`, `semi=0` except `shadow.png`, `colors<=32`, unbroken `#000000` outer borders across all 49 committed equips, non-empty L/R split halves on boots/gloves, exact normal/magic/randart weapon bbox & opaque-pixel parity, edge-clamped zero-clip offsets).
  - Interactive live studio (`preview/player-species01/index.html`) integrates all 15 species, all 113 equipment PNGs, `doll-fit-data.js`, and all 26 DCSS `0.34.1` background starting-gear presets (`design/backgrounds0341.json`).
