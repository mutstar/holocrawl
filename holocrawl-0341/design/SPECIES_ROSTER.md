# HoloCrawl (`0.34.1`) — Player Species Roster & 32×32 Mochi Paper-Doll Standard

> **Status**: **LOCKED (15 Playable Species · 5×3 Grid: Simple 5 / Intermediate 5 / Advanced 5)**  
> **Engine Baseline**: Dungeon Crawl Stone Soup `0.34.1` (`engine/upstream/crawl-ref/source/dat/species/*.yaml`, `player-equip.cc`, `tilepick-p.cc`, `tiledoll.cc`)  
> **Machine-Readable Data**: `design/species0341.json`

---

## 1. Design Principles
1. **Authentic DCSS `0.34.1` Mechanics**: Every HoloCrawl species maps 1:1 to a real active DCSS `0.34.1` species (`SP_*`) preserving genuine equipment slot restrictions, mutations, aptitudes, and distinct playstyles.
2. **Biological & Lore Alignment**: Every mascot's physical biology (ram horns, bunny speed, duck beak/talons, oni horns/club, snake tail, octopus tentacles, feline claws, plant root, clockwork automaton, ghost) directly matches its DCSS base species traits.
3. **32×32 Mochi Paper-Doll Production Efficiency**:
   - Native DCSS `32×32` RGBA paper-doll layer stack (`Shadow → Cloak → Base → Boots → Body → Gloves → Helm/Hat → Hand1 → Hand2`), requiring zero tile-size engine refactoring.
   - **Unified 1.5-Head Mochi Anchor Standard (`cx = 15.5`)**:
     - Head/Signature Prop Zone: `y = 0..8` (ears, carrots, gyudon bowl, wind-up key, cap, halo, horns, sprout)
     - Round Face Zone: `y = 9..17`
     - Chubby Mochi Belly / Body Armor Zone: `x = 9..22` (14px wide), `y = 18..26`
     - Feet / Boots Zone: `x = 10..14` & `x = 17..21`, `y = 26..29`
     - Weapon Grip Anchors: `Hand1 = (6, 22)` ↔ `Hand2 = (25, 22)` (`31 - 6 = 25` exact mirror symmetry for Coglin offhand `mirror_weapon`!)
   - **Hard Automated Quality Gate**: Every front-facing symmetric base sprite and symmetric equipment overlay MUST pass **0-mismatch pixel-for-pixel mirror symmetry** (`px[x, y] == px[31 - x, y]`) to guarantee zero face/body tilt when layering equipment.

---

## 2. Locked 15-Species Roster (`5 / 5 / 5`)

### Simple / Starter Tier (5 Species)
| # | Species Name | Talent / Motif | DCSS `0.34.1` Base (`enum`) | HP / MP / XP / Size | Equipment Restrictions | Core Mechanics & Playstyle | Doll Group |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **인간 (Human)** | 일반 리스너 (홀로 팬) | Human (`SP_HUMAN`) | `0 / 0 / 0` · Medium | None (Full slots) | Balanced `8/8/8` all-rounder + `MUT_EXPLORE_REGEN` (fast HP/MP regen while exploring) | **Group A** (Standard Mochi) |
| 2 | **와타메이트 (Watamate)** | 츠노마키 와타메 (JP 4기 · 뿔 양) | Minotaur (`SP_MINOTAUR`) | `+1 / 0 / -1` · Medium | **No hard helmets** (`MUT_HORNS 2`, hats OK) | `MUT_REFLEXIVE_HEADBUTT` (horned ram counter-headbutt) + top martial aptitudes | **Group A** (Horns preserved) |
| 3 | **백은 기사단원 (Danin)** | 시로가네 노엘 (JP 3기 · 기사단 햄스터) | Mountain Dwarf (`SP_MOUNTAIN_DWARF`) | `+1 / 0 / -1` · Medium | None (Full slots) | `MUT_ARTEFACT_ENCHANTING` (enchant artefact gear) + `MUT_RUNIC_MAGIC` (low heavy-armor spell penalty) | **Group A** (Reference Mannequin) |
| 4 | **페블 (Pebble)** | 코세키 비쥬 (EN Advent · 돌멩이) | Gargoyle (`SP_GARGOYLE`) | `-2 / 0 / 0` · Medium | None (Full slots, `no_hair`) | `MUT_STONE_BODY` (scaling innate AC, rPois, petrify/sickness immune) + `rElec` + `rN+` + torment resist + Lv14 `MUT_BIG_WINGS` | **Group A** (No hair/beard) |
| 5 | **스콘부 (Sukonbu)** | 시라카미 후부키 (JP 1기/게이머즈 · 신사 여우) | Deep Elf (`SP_DEEP_ELF`) | `-2 / 0 / -1` · Medium | None (typically robe + staff) | `MUT_MANA_REGENERATION` + top magic aptitudes across all schools (pure mage) | **Group A** (Standard Mochi) |

### Intermediate Tier (5 Species)
| # | Species Name | Talent / Motif | DCSS `0.34.1` Base (`enum`) | HP / MP / XP / Size | Equipment Restrictions | Core Mechanics & Playstyle | Doll Group |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 6 | **35P (Mikopi)** | 사쿠라 미코 (JP 0기 · 용암/방화 엘리트 무녀팬) | Djinni (`SP_DJINNI`) | `-1 / 0 / +1` · Medium | **No boots / legs** (`no_feet`, `MUT_FLOAT`) | `rF++`, `rC-`, `MUT_INNATE_CASTER` (auto random spells on level-up), `MUT_HP_CASTING`, sickness immunity | **Group B** (Boots/Legs HIDE, Body CUT_BOTTOM) |
| 7 | **스바루도 오리 (Subarudo Duck)** | 오오조라 스바루 (JP 2기 · 오리) | Tengu (`SP_TENGU`) | `-2 / 0 / 0` · Medium | **No hard helmets** (`MUT_BEAK`, hats OK) + **No boots** (`MUT_TALONS 3`) | Beak + talons aux attacks + `MUT_ACROBATIC` + Lv7 permanent `MUT_TENGU_FLIGHT` | **Group B** (Cap/Beak/Feet preserved) |
| 8 | **노우사기 (Nousagi)** | 우사다 페코라 (JP 3기 · 야생 토끼) | Spriggan (`SP_SPRIGGAN`) | `-3 / +1 / -1` · Little | **No heavy/normal body armor, no large weapons, no helmets/gloves/boots** (robes/light hides/hats/cloaks/light weapons only) | `MUT_FAST 3` (1.6× sprint speed) + `MUT_ACUTE_VISION` (see invisible) + elite stealth/kiting | **Group B** (Ears & carrots preserved) |
| 9 | **포요요 (Poyoyo)** | 나키리 아야메 (JP 2기 · 오니 도깨비) | Oni (`SP_ONI`) | `+3 / 0 / 0` · Large | **No normal armor, no helmets/gloves/boots** (robes/dragon scales/hats/cloaks + **Giant Clubs** & large rocks) | `MUT_DOUBLE_POTION_HEAL` + `MUT_DRUNKEN_BRAWLING` (AoE cleave on quaff) + `MUT_TOUGH_SKIN` + `MUT_HORNS 1` | **Group B** (Large minimal gear) |
| 10 | **보로스 (Boros)** | 오로 크로니 (EN Promise · 시간 뱀) | Naga (`SP_NAGA`) | `+2 / 0 / 0` · Large (`small_torso`) | **No boots/legs**, wears **Barding** (`SLOT_BARDING`) | `MUT_SPIT_POISON` + `rPois` + `MUT_CONSTRICTING_TAIL` + `MUT_ACUTE_VISION` + stealth `+5` | **Group B** (Boots/Legs HIDE, Body CUT_BOTTOM) |

### Advanced / Exotic Tier (5 Species)
| # | Species Name | Talent / Motif | DCSS `0.34.1` Base (`enum`) | HP / MP / XP / Size | Equipment Restrictions | Core Mechanics & Playstyle | Doll Group |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 11 | **오토모 (Otomo)** | 세실리아 이머그린 (EN Justice · 태엽 인형) | Coglin (`SP_COGLIN`) | `0 / 0 / 0` · Medium | **No rings / amulets** (`MUT_NO_JEWELLERY`); gains **Offhand Weapon** + **1 Gizmo slot** | Dual-wielding (`MUT_WIELD_OFFHAND`) + `MUT_WARMUP_STRIKES` + Lv14 Gizmo choice | **Group A** (Offhand auto-mirrored) |
| 12 | **타코다치 (Takodachi)** | 니노마에 이나니스 (EN Myth · 덤보문어) | Octopode (`SP_OCTOPODE`) | `-1 / 0 / 0` · Medium | **No body armor, cloak, gloves, boots, or hard helmets** (hats/weapon/shield only); **8 Ring slots** | 8-ring synergy + tentacle constriction + `MUT_CAMOUFLAGE` + `MUT_GELATINOUS_BODY` + amphibious | **Group C** (0 armor overlays!) |
| 13 | **챠티니 (Chattini)** | 라오라 판테라 (EN Justice · 파란 표범) | Felid (`SP_FELID`) | `-3 / 0 / -1` · Little | **No weapons, shields, or any armor** (2 rings + 1 amulet only) | `MUT_MULTILIVED` (extra lives) + `MUT_CLAWS` + `MUT_FANGS 3` + `MUT_SHAGGY_FUR` + `MUT_ACUTE_VISION` | **Group C** (0 equipment overlays!) |
| 14 | **요릭 (Yorick)** | 시오리 노벨라 (EN Advent · 잉크 유령) | Poltergeist (`SP_POLTERGEIST`) | `-1 / 0 / 0` · Medium (Undead) | **No body armor**; **6 Haunted Aux slots** (any mix of hats/gloves/boots/cloaks) | Insubstantial (`MUT_FORMLESS`, `MUT_FLOAT`, petrify/net/fire immune, `rN+++`, `rC+`, torment resist) + `MUT_TRICKSTER` | **Group C** (Armor auto-HIDE!) |
| 15 | **넥코 (Nekko)** | 모모스즈 네네 (JP 5기 · 뿌리채소 요정) | Vine Stalker (`SP_VINE_STALKER`) | `-3 / +1 / 0` · Medium | None (`no_ears`, full slots) | `MUT_NO_POTION_HEAL 2`, compensated by `MUT_REGENERATION` + `MUT_MANA_SHIELD` + `MUT_ANTIMAGIC_BITE` + `MUT_FANGS` | **Group A** (Standard Mochi) |

---

## 3. Paper-Doll Asset Production Budget (MVP)
- **Base Sprites**: `15` PNGs (`32×32` RGBA, 1 per species).
- **Shared Equipment Kit (Category MVP)**: ~`35–45` PNGs (`32×32` RGBA) shared across all Group A & Group B species:
  - Body Armor (`6`): Robe, Leather, Ring/Scale, Chain, Plate, Dragon Scales
  - Headgear (`5`): Wizard Hat, Cap/Crown, Iron Helmet, Knight Full Helm, Horned/Decorated Helm
  - Cloak/Scarf (`3`): Red Cloak, Dark Cloak, Scarf
  - Boots & Gloves (`4`): Leather Boots, Iron Boots, Gloves, Gauntlets
  - Hand1 Weapons (`12`): Dagger, Short Sword, Long/Great Sword, Hand/Battle Axe, Club/Mace, Giant Club, Spear/Halberd, Quarterstaff, Magic Staff, Bow/Crossbow, Whip, Wand/Sling
  - Hand2 Shields (`3`): Buckler, Kite Shield, Tower Shield *(Coglin offhand weapons auto-mirror `Hand1` via engine `mirror_weapon`!)*
  - Naga Barding (`2`): Leather Barding, Plate Barding
- **Total MVP Player Sprite Workload**: ~`50–60` PNGs total for all 15 species with full real-time visual equipment reflection.
