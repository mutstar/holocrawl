# HoloCrawl (`0.34.1`) — Player Background (Job) Roster & 22-God Zealot Mapping

> **Status**: **LOCKED (All 26 Active DCSS `0.34.1` Backgrounds · 5 Official Groups · Plan A 1:1 Engine Parity)**  
> **Engine Baseline**: `engine/upstream/crawl-ref/source/job-data.h`, `job-groups.h`, `jobs.cc`, `ng-setup.cc`  
> **Machine-Readable Data**: `design/backgrounds0341.json`  
> **Linked Specs**: `design/species0341.json` (15 Species), `design/gods0341.json` (22 Hololive Gods)

---

## 1. Design Principles (Approved Plan A)
1. **1:1 DCSS `0.34.1` Parity (26 Active Backgrounds)**: Preserve all 26 active DCSS `0.34.1` backgrounds across the 5 official selection groups (`Warrior 5`, `Zealot 3`, `Warrior-mage 4`, `Mage 10`, `Adventurer 4`) with exact upstream starting stats, spells, equipment, and skill weights so C++ engine migration needs zero balance rewrites.
2. **Intuitive RPG Names + Hololive World Flavor**: Keep immediately readable RPG job titles (`전사`, `검투사`, `화염술사`, `대장장이 술사` 등) with concise HoloCrawl subtitles so both DCSS veterans and Hololive fans recognize every archetype instantly.
3. **22-God Zealot Linkage**: Map the 3 starting-god Zealot jobs (`Be`, `CA`, `CK`) directly onto their closest mechanical counterparts in `design/gods0341.json`:
   - **`Be` 광전사 (Berserker · `GOD_TROG`) → `korone` (코로네 · 꺾이지 않는 근성)**: Starting piety `35` (Tier 1 `꺾이지 않는 근성` active from Turn 1) + melee grit snowballing + `+2` Armour/Dodge setup bonus.
   - **`CA` 불씨 신도 (Cinder Acolyte · `GOD_IGNIS`) → `mela` (메라 · 불조심의 가호·불씨 반격)**: Starting piety `150` + `-1 Flaming` weapon + `Scorch` — 1:1 mechanical match with Mela's Ember (`불씨`) counter-flame design.
   - **`CK` 혼돈 기사 (Chaos Knight · `GOD_XOM`) → `polka` (폴카 · 오늘의 공연)**: Starting piety `100` + `+0 Chaos` weapon + `+2` Leather Armour + `Scroll of Butterflies` — unpredictable circus performance & applause mechanics.
4. **15-Species Recommendation Remap**: Every background's `recommended_species` list is strictly constrained to the 15 locked HoloCrawl species (`design/species0341.json`), removing unmapped vanilla species.

---

## 2. Complete 26-Background Roster (`5 Groups`)

### 2-1. Warrior — 전사 계열 (5)
| Abbrev | Background | Stats (`S/I/D`) | Weapon Choice | Starting Equipment | Starting Skills | Recommended HoloCrawl Species |
| :-: | :--- | :-: | :-: | :--- | :--- | :--- |
| `Fi` | **전사 (Fighter)** | `+8 / 0 / +4` | Good | Scale mail, buckler, might ×2 | Armour 3, Fighting 3, Shields 3, Weapon 2 | 백은기사단원, 와타메이트, 페블, 인간 |
| `Gl` | **검투사 (Gladiator)** | `+6 / 0 / +6` | Good | Leather armour, helmet, throwing net ×3 (+ammo) | Dodging 3, Fighting 2, Throwing 2, Weapon 3 | 백은기사단원, 와타메이트, 페블, 오토모, 넥코 |
| `Mo` | **수도승 (Monk)** | `+3 / +2 / +7` | Plain | Robe, ambrosia, orb of light (**first god bonus piety**) | Dodging 3, Fighting 3, Weapon 3 | 백은기사단원, 페블, 인간, 와타메이트, 포요요 |
| `Hu` | **사냥꾼 (Hunter)** | `+3 / +1 / +8` | None | Shortbow *(Otomo: dual slings)*, leather armour, butterflies | Dodging 2, Fighting 2, Stealth 1, Weapon 4 | 와타메이트, 노우사기, 오토모, 보로스, 인간 |
| `Br` | **암살자 (Brigand)** | `+3 / +3 / +6` | None | +2 dagger, robe, cloak, poisoned dart ×9, curare ×3 | Dodging 1, Fighting 2, Stealth 4, Throwing 2, Weapon 2 | 노우사기, 넥코, 요릭, 보로스 |

### 2-2. Zealot — 신앙 시작 계열 (3 · Linked to `design/gods0341.json`)
| Abbrev | Background | Stats (`S/I/D`) | Starting God (`Piety`) | Starting Equipment & Weapon Ego | Starting Skills | Recommended HoloCrawl Species |
| :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `Be` | **광전사 (Berserker)** | `+9 / -1 / +4` | **코로네 (`korone`, `35`)** *(Trog)* | Animal skin, plain weapon (+2 Armour/Dodge hook) | Dodging 2, Fighting 3, Weapon 3 | 백은기사단원, 포요요, 와타메이트, 페블 |
| `CA` | **불씨 신도 (Cinder Acolyte)** | `+6 / +6 / 0` | **메라 (`mela`, `150`)** *(Ignis)* | Robe, `-1 Flaming` plain weapon, `Scorch` | Fighting 3, Fire Magic 3, Spellcasting 1, Weapon 3 | 백은기사단원, 포요요, 35P, 인간 |
| `CK` | **혼돈 기사 (Chaos Knight)** | `+4 / +4 / +4` | **폴카 (`polka`, `100`)** *(Xom)* | +2 leather armour, `+0 Chaos` plain weapon, butterflies (+1 Armour/Dodge) | Armour 1, Dodging 1, Fighting 3, Weapon 3 | 노우사기, 와타메이트, 인간, 포요요 |

### 2-3. Warrior-mage — 마검사 계열 (4)
| Abbrev | Background | Stats (`S/I/D`) | Starting Spells | Starting Equipment | Starting Skills | Recommended HoloCrawl Species |
| :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `Wr` | **공간술사 (Warper)** | `+3 / +5 / +4` | Blink, Beckoning, Teleport Other, Piledriver, Electric Charge | Leather armour, plain weapon, blink scroll, disjunction dart ×4 | Armour 1, Dodging 2, Fighting 2, Spellcasting 2, Throwing 1, Translocations 3, Weapon 2 | 챠티니, 노우사기, 오토모, 인간 |
| `Hs` | **저주사수 (Hexslinger)** | `0 / +5 / +7` | Jinxbite, Sigil of Binding, Inner Flame, Cause Fear, Dimensional Bullseye | Robe, poison scroll, +1 sling | Dodging 2, Fighting 1, Fire 1, Hexes 3, Spellcasting 1, Weapon 2 | 스콘부, 노우사기, 인간, 요릭 |
| `En` | **현혹술사 (Enchanter)** | `0 / +7 / +5` | Hibernation, Confusing Touch, Tukima's Dance, Gloom | +1 dagger, robe, invisibility ×2 | Dodging 2, Hexes 3, Spellcasting 2, Stealth 3, Weapon 1 | 스콘부, 챠티니, 노우사기, 보로스, 요릭 |
| `Re` | **약탈마검사 (Reaver)** | `+4 / +5 / +3` | Kiss of Death, Momentum Strike, Hailstorm, Rending Blade | Leather armour, plain weapon | Conjurations 3, Dodging 2, Fighting 2, Spellcasting 2, Weapon 3 | 스바루도 오리, 백은기사단원, 넥코, 인간 |

### 2-4. Mage — 순수 마법사 계열 (10)
| Abbrev | Background | Stats (`S/I/D`) | Starting Spells | Starting Equipment | Core Skill Focus | Recommended HoloCrawl Species |
| :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| `HW` | **만능 마법사 (Hedge Wizard)** | `+2 / +6 / +4` | Magic Dart, Blink, Call Imp, Grave Claw, Mephitic Cloud | Dagger, robe, hat, magic potion | Spellcasting 3, Conjurations 2, multi-school | 스콘부, 보로스, 타코다치, 인간, 35P |
| `Cj` | **파괴술사 (Conjurer)** | `-1 / +10 / +3` | Magic Dart, Searing Ray, Fulminant Prism, Mystic Blast | Robe, magic potion | Conjurations 4, Spellcasting 2 | 스콘부, 보로스, 스바루도 오리, 35P |
| `Su` | **소환술사 (Summoner)** | `0 / +7 / +5` | Small Mammal, Call Imp, Canine Familiar, Crocodile, Seismosaurus Egg | Robe, magic potion | Summonings 4, Spellcasting 2 | 스콘부, 포요요, 넥코, 스바루도 오리 |
| `Fw` | **대장장이 술사 (Forgewright)** | `+2 / +7 / +3` | Kinetic Grapnel, Spike Launcher, Clockwork Bee, Blazeheart Golem, Lightning Spire | Hammer (mace), robe, magic potion | Forgecraft 4, Spellcasting 2 | 백은기사단원, 오토모, 인간, 넥코 |
| `Ne` | **강령술사 (Necromancer)** | `0 / +7 / +5` | Soul Splinter, Grave Claw, Vampiric Draining, Animate Dead, Curse of Agony | Dagger, robe, magic potion | Necromancy 4, Spellcasting 2 | 스콘부, 35P, 백은기사단원, 요릭 |
| `FE` | **화염술사 (Fire Elementalist)** | `0 / +7 / +5` | Foxfire, Scorch, Blastmote, Inner Flame, Flame Wave | Robe, magic potion | Fire Magic 3, Conjurations 1, Spellcasting 2 | 스콘부, 백은기사단원, 보로스, 스바루도 오리, 페블, 35P |
| `IE` | **냉기술사 (Ice Elementalist)** | `0 / +7 / +5` | Freeze, Frozen Ramparts, Ozocubu's Armour, Summon Ice Beast | Robe, magic potion | Ice Magic 4, Spellcasting 2 | 페블, 35P, 스콘부, 보로스 |
| `AE` | **바람술사 (Air Elementalist)** | `0 / +7 / +5` | Shock, Discharge, Swiftness, Airstrike | Robe, magic potion | Air Magic 3, Conjurations 1, Spellcasting 2 | 스콘부, 스바루도 오리, 보로스, 넥코, 35P |
| `EE` | **대지술사 (Earth Elementalist)** | `0 / +7 / +5` | Sandblast, Passwall, Stone Arrow, Petrify, Boulder | Robe, magic potion | Earth Magic 3, Conjurations 1, Spellcasting 2 | 스콘부, 노우사기, 페블, 타코다치 |
| `Al` | **연금술사 (Alchemist)** | `0 / +7 / +5` | Poisonous Vapours, Mercury Arrow, Mephitic Cloud, Toxic Radiance, Sticky Flame | Robe, magic potion | Alchemy 3, Conjurations 1, Spellcasting 2 | 스콘부, 노우사기, 보로스, 타코다치, 35P |

### 2-5. Adventurer — 모험가 · 변칙 계열 (4)
| Abbrev | Background | Stats (`S/I/D`) | Starting Equipment & Special Hooks | Starting Skills | Recommended HoloCrawl Species |
| :-: | :--- | :-: | :--- | :--- | :--- |
| `Ar` | **마도공학자 (Artificer)** | `+4 / +3 / +5` | Club, leather armour, Wands (Flame:15, Charming:15, Iceblast:5), +1 Armour/Dodge | Evocations 3, Armour 1, Dodging 1, Fighting 1, Stealth 1 | 노우사기, 오토모, 인간, 백은기사단원 |
| `Sh` | **변신술사 (Shapeshifter)** | `+6 / +2 / +4` | Animal skin, flux bauble ×3, lignification, quill & protean talismans | Shapeshifting 3, Unarmed Combat 3, Dodging 2, Fighting 2 | 보로스, 타코다치, 챠티니, 포요요 |
| `Wn` | **방랑자 (Wanderer)** | Random | Procedural stats, gear, spells & skills (`create_wanderer()`) | Randomized | 백은기사단원, 인간, 와타메이트, 넥코 |
| `De` | **심층 탐험가 (Delver)** | `+4 / +2 / +6` | **Starts on `D:5` (굿즈 상점가)** · Leather, plain weapon, Fog, Revelation, Fear, Haste, Digging:3 | Stealth 5, Fighting 3, Dodging 2, Weapon 2 | 챠티니, 노우사기, 요릭, 보로스 |

---

## 3. Sprite & Engine Dependencies Raised by the 26 Backgrounds
1. **Shared Starting-Gear & Full Equipment Kit (`[x]` Complete — `preview/player-species01/`, `93` PNGs)**:
   - All 26 backgrounds' Turn 1 starting gear (`animal_skin`, `leather`, `scale`, `robe`, `cloak`, `helmet`/`hat`, `club`, `hammer` for `Forgewright`, `shortbow` for `Hunter`, `sling` for `Hexslinger` & `Otomo Hunter`, `dagger`, `sword`, `spear`, `battleaxe`, `buckler`, `orb_light`) plus mid/end-game upgrades and DCSS `0.34.1` 3-tier weapon enchant sprites (`normal` / `_magic` / `_randart`) are exported and wired into the interactive studio (`preview/player-species01/index.html`, driven from `design/backgrounds0341.json`).
2. **Shapeshifter (`Sh`) Talisman Form Tiles (`~8` standalone `32×32` form sprites)**:
   - Quill / Flux / Beast / Maw / Granite / Blade / Storm / Dragon / Death talisman forms replace the species paper-doll base while transformed (scheduled alongside monster/creature sprites).
3. **Engine Integration Hook (`ng-setup.cc`)**:
   - Replace `GOD_TROG → holo:korone`, `GOD_IGNIS → holo:mela`, `GOD_XOM → holo:polka` when binding the 22-god framework to `you.religion`.
