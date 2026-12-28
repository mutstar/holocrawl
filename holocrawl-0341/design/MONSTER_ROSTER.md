# HoloCrawl (`0.34.1`) — Monster · Unique · Boss Bestiary & Spawn Architecture

> **Status**: **Master Policy LOCKED · Wave 1 (`D:1–3 공연장 앞 거리` · 17 Regular + 9 Early Uniques = 26 Entities) LOCKED & SPRITED**  
> **Engine Baseline**: Dungeon Crawl Stone Soup `0.34.1` (`engine/upstream/crawl-ref/source/mon-pick-data.h`, `dat/mons/*.yaml`, `dat/des/builder/uniques.des`, `mon-spell.h`, `mon-gear.cc`)  
> **Machine-Readable Data**: `design/monsters0341.json`  
> **Generator & Quality Gate**: `scripts/build_monsters_d1_3.py`  
> **Exported Pure-1× Assets & Bestiary Preview**: `preview/monsters-d1-3/` (`assets/regular/*.png` [17], `assets/unique/*.png` [9], `index.html`, `manifest.json`, `roster-sheet.png`, `floor-combat-lineup.png`)

---

## 1. Permanent Monster · Unique · Boss Design Policy (User-Approved)

1. **1:1 DCSS `0.34.1` Mechanical Parity (Regular Monsters)**:
   - Every HoloCrawl regular monster maps **1:1** to an active DCSS `0.34.1` `MONS_*` enum, preserving exact upstream `hd`, `hp_10x`, `ac`, `ev`, `speed`, `attacks`, `spells`, `flags`, `resists`, `uses`, `size`, `shape`, and `mon-pick-data.h` spawn depths/weights.
   - **Theme**: *"Distorted Concert-World Hybrid"* — each creature is re-themed into the distorted 3D-live / agency / branch universe (venue cable critters, scalper goblins, stage pyrotechnic beetles, clockwork bugs, static oozes) while keeping its **biological/combat silhouette 100% recognizable** to DCSS veterans at `1×` (`32×32`).
   - Playable fan mascots (`design/species0341.json`, 15 species) and Hololive talents (`design/gods0341.json` 22 Gods + 52 SD Statues) are **never** used as disposable regular cannon fodder.
2. **Named Uniques Policy**:
   - Inherit DCSS `0.34.1`'s iconic unique names, encounter rules (`uniques.des`, never spawning on `D:1`), and signature combat personalities — using canonical Korean unique spellings from Namuwiki (`던전 크롤/네임드/초반`: `제시카`, `테렌스`, `나타샤`, `로빈`, `지그문트`, `미치광이 이우프`, `퍼기`, `이지브`, `그라인더`, etc.) adapted seamlessly into HoloCrawl's distorted venue & backstage lore.
3. **Branch Rune Boss Policy**:
   - Branch finale & rune guardians are **rampaging giant mascots, runaway experiments, or architectural constructs** (never lethal boss fights against Hololive talents themselves).
4. **32×32 `6.3 Astra` Restrained 18-Color Pure-1× Pixel-Art Standard (v3 High-Readability)**:
   - Forged via `gpt-6.3-astra` (`scripts/sprite-forge/astra_batch.mjs`) + restrained `18`-color Pure-1× lattice extraction (`--master statue_angel.png`, `semi=0`, `colors<=18`), prioritizing classic DCSS silhouette clarity and 3-zone color hierarchy with one restrained Hololive live-venue/agency motif per creature (`▶` Cover chestplate emblem on Terence, Happi coat, concert penlight frill/darts/bands, LIVE STAFF vest, buffering `▶` tendril ooze, `긴테` ribbon, `ON AIR` clock, Akasupa orb, Polka jester cap, red `REC` eyes).
   - **Hard Automated Quality Gates** (`scripts/build_monsters_d1_3.py`):
     - Exact `32×32` RGBA dimensions, `semi = 0` (zero semi-transparent fringe pixels; contact shadow composited via shared `shadow.png`), `colors <= 18` per sprite (enforced directly in `audit_sprite`).
     - Automated 1:1 full stat, attack, flag, resist, holiness, habitat, energy, god, and `mon-spell.h` spellbook verification against upstream `engine/upstream/crawl-ref/source/dat/mons/*.yaml`.
     - Contrast & readability check at `1×` and `2×` directly on `city-street-dcss01` dark granite floor (`#2f3640`–`#343b45`) alongside the 15 upgraded `6.3 Astra` playable species.

---

## 2. Macro 67F · 12-Rune Campaign Bestiary Roadmap

| Wave | HoloCrawl Zone (`dungeon-route01.json`) | DCSS `0.34.1` Equivalent | Floors | Upstream Pool | HoloCrawl Enemy Theme & Branch Boss Policy | Status |
| :-: | :--- | :--- | :-: | :--- | :--- | :-: |
| **W1** | **잔향도시 1–3층 (공연장 앞 거리)** | `Dungeon D:1–3` | 3F | **17 Regular + 9 Early Uniques** | 공연장 배선/네온 변이수, 암표상 고블린/코볼트, 경비 놀, 폭죽/태엽 갑충, 초반 유니크 9인 | **`[x]` Locked & Sprited** |
| **W2** | **잔향도시 4–7층 (굿즈 상점가)** | `Dungeon D:4–7` | 4F | +33 New Regular + 12 Uniques | 폭주 굿즈 마네킹, 골목 오우거·오크 사제·하운드·와이번·벌레, `Blorkula`/`Duvessa & Dowan`/`Edmund`/`Pikel`/`Prince Ribbit` | `[ ] Planned` |
| **W3** | **잔향도시 8–10층 (끝나지 않는 축제)** | `Dungeon D:8–10` | 3F | +12 New Regular + 14 Uniques | 야타이 요괴, 축제 가면 켄타우로스/트롤/사이클롭스/야크, `Erica`/`Erolcha`/`Gastronok`/`Harold`/`Snorg` | `[ ] Planned` |
| **W4** | **잔향도시 11–14층 (뒤틀린 방송 거리)** | `Dungeon D:11–14` | 4F | +23 New Regular + 9 Uniques | 송출 노이즈 거신, 방송국 강령술사/용/언시엔 호러, `Azrael`/`Frances`/`Jorgrun`/`Kirke`/`Roxanne` | `[ ] Planned` |
| **W5** | **방송 지하무대 (Branch Hub)** | `Lair` | 5F | 35 Regular | 지하 리허설 변이야수(히드라·블링크 프로그·데스 야크·코끼리·볼더 비틀 등) | `[ ] Planned` |
| **W6** | **홀로그라 상점가 (Farming)** | `Orcish Mines + Elven Halls` | 3F | 17 Orc + 22 Elf | 1–2F 상점가 오크 전사단/군주 + 3F 소품 전당 춤추는 무기·마도사·데몬올로지스트 | `[ ] Planned` |
| **W7** | **JP 4대 위험 분기 (4→2택 · 각 1룬)** | `Shoals` / `Swamp` / `Snake` / `Spider` | 3F×4 | 22 / 23 / 14 / 22 | **호쇼 난파 해변**: 유령 해적수·인어 + 보스 **유령선장 도쿠로 거신**(`Ilsuiw`)<br>**수몰 신사**: 탁류 히드라·이끼 악령 + 보스 **시든 벚나무 대히드라**<br>**페코랜드 지하 요새**: 사암 나가·가디언 서펀트 + 보스 **당근포대 나가 대장군**(`Vashnia`)<br>**태엽 서커스**: 태엽 거미·오토마타 벌레 + 보스 **태엽 꼭두각시 거미왕**(`Xak'krixis`) | `[ ] Planned` |
| **W8** | **코요리의 비밀 연구소 (1룬)** | `Slime Pits` | 3F | 18 Regular + 2 Bosses | 삼원 시약 슬라임·산성 블롭·아주르 젤리 + 최심부 고정 보스 **폭주 로열 마요 젤리**(`The Royal Jelly`) & **용해 시약 거인**(`Dissolution`) | `[ ] Planned` |
| **W9** | **특수 3대 분기 (각 3F · 각 1룬)** | `Vaults` / `Abyss` / `Crypt+Tomb` | 9F | 58 / 138 / 26+13 | **백귀성**: 전국시대 철갑 수호병·야크타우르 + 보스 **천수각 철갑 오니 거신**<br>**이나의 고대 심연**: 차원 촉수·스타커스드 매스 + 수호자 **심연의 성좌 촉수 수호자**<br>**미오의 황천 고대 능묘**: 고분 언데드·베누 미라 + 보스 **황금 하토타우로스 스핑크스 왕**(`Khufu`/`Royal Mummy`) | `[ ] Planned` |
| **W10** | **ID 지옥 전실 & 1–3기수 (10F · 3룬)** | `Vestibule + Dis/Geh/Coc/Tar` | 10F | 23 + 9/10/9/10 | 전실 보스 **게리온 거신** / `AREA 15`: **월식 무나비토 골렘** / `holoro`: **진홍 크리스 거신·우딘 대군주** / `holoh3ro`: **용암·폭풍 대장간 거신** | `[ ] Planned` |
| **W11** | **EN 판데모니움 3기수 (9F · 3룬)** | `Pandemonium` | 9F | 47 + Pan Lords | `Promise`: **혼돈 시계·별빛 대마신**(`Mnoleg`/`Cerebov`) / `Advent`: **파놉티콘 철창 수호견**(`Gloorx Vloq`) / `Justice`: **백아·진홍 천칭 거신**(`Lom Lobon`) | `[ ] Planned` |
| **W12** | **커튼콜 (5F) & 끝나지 않는 앙코르 (3F)** | `Depths` + `Realm of Zot` | 8F | 48 Depths + 25 Zot | 백스테이지 거인·고위술사 + 최종전 **폭주 앙코르 코어**(`Orb of Fire`) · **스포트라이트 오브 가디언** · **초고압 앰프 골렘** · **고대 리치** · **드라코니안** | `[ ] Planned` |
| **W13** | **특수 포탈 11종 전용 풀** | `Sewer`..`WizLab` | 1F×11 | 2–11 each | 각 포탈 전용 소규모 변이 몹 + 포탈별 시그니처 가디언 | `[ ] Planned` |

---

## 3. Wave 1 Locked Roster — `D:1–3 공연장 앞 거리` (17 Regular + 9 Early Uniques = 26)

### 3-1. D:1 Starter Tier — 12 Regular Monsters
| # | HoloCrawl Name | DCSS `0.34.1` Enum | Depth (Weight) | HD | Avg HP | AC / EV | Spd | Attacks & Spells | Combat Role & Visual Cue |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| 1 | **음파 박쥐** *(Echo Bat)* | `MONS_BAT` | `D:1–3` (1000) | 1 | `3.5` | `1 / 14` | `30` | Hit 1 · Flies, Batty, SeeInvis | 초고속(30) 교란 비행 몹 · `▶` 음파 날개 + 방송 헤드셋 마이크 |
| 2 | **배선 쥐** *(Cable Rat)* | `MONS_RAT` | `D:1–3` (1000) | 1 | `2.5` | `1 / 10` | `10` | Bite 3 | 최약체 1층 기본 잡몹 · 시안·핑크 무대 전원 케이블 갉는 들쥐 |
| 3 | **펜라이트 목도리도마뱀** *(Penlight Frilled Lizard)* | `MONS_FRILLED_LIZARD` | `D:1–3` (640) | 1 | `2.0` | `0 / 15` | `10` | Bite 3 · Amphibious | 극고회피(EV 15) 1층 몹 · 펜라이트 배색 부채 목도리 |
| 4 | **XLR 케이블 비단뱀** *(XLR Cable Python)* | `MONS_BALL_PYTHON` | `D:1–4` (1000) | 1 | `3.5` | `0 / 9` | `12` | Bite 2 + **Constrict** 1 · Amphibious (`swim: 6`) | 초반 조르기(이동봉쇄) 학습 몹 · 오디오 케이블 비늘 + XLR 플러그 꼬리 |
| 5 | **암표 하피 고블린** *(Scalper Happi Goblin)* | `MONS_GOBLIN` | `D:1–4` (1000) | 1 | `4.0` | `0 / 12` | `10` | Hit 1 + Dagger/Club (D:2+ 1/12 Sling) | 기본 무기 장비 인간형 · 홀로 시안 하피(법피) + 황금 VIP 티켓 + 단검 |
| 6 | **악성 스태프 코볼트** *(Rogue Staff Kobold)* | `MONS_KOBOLD` | `D:1–4` (1000) | 1 | `3.5` | `2 / 12` | `10` | Hit 1 + Dagger/Short Sword/Club/Whip · D:3+ 1/10 **Poison Darts**, else 2/5 Stones (36% net) | 견인형 암살/투척 몹 · LIVE STAFF 재킷 + `▶` 목걸이 + 헤드셋 |
| 7 | **바리케이드 난동 홉고블린** *(Barricade Riot Hobgoblin)* | `MONS_HOBGOBLIN` | `D:1–4` (1000) | 1 | `5.5` | `2 / 10` | `10` | Hit 5 (맨손 출현 · 바닥 무기/방어구 줍기 가능) | 1층 중견 근접 브롤러 · `▶` 굿즈 후드 + 주의 테이프 대기열 쇠기둥 |
| 8 | **오프라인 글리치 슬라임** *(Offline Glitch Endoplasm)* | `MONS_ENDOPLASM` | `D:1–4` (1000) | 1 | `6.0` | `1 / 3` | `10` | Hit 3 + **`Freeze`** (AC 무시 한기) · **`rCorr+++`** | 1층 원소 피해 학습 몹 · 버퍼링 `▶` 링 + RGB 방송 노이즈 점액 |
| 9 | **펜라이트 침민달팽이** *(Penlight Dart Slug)* | `MONS_DART_SLUG` | `D:1–5` (375) | 1 | `10.0` | `1 / 1` | `7` | Bite 3 + **`Slug Dart`** (원거리) · **`rPois-`** | 느린(Spd 7) 원거리 포탑 · 등에 꽂힌 시안 미니 펜라이트 침 |
| 10 | **폭주 굿즈 인형 쿼카** *(Runaway Plush Quokka)* | `MONS_QUOKKA` | `D:1–5` (500) | 1 | `5.5` | `2 / 13` | `12` | Bite 5 | 귀여운 외형 + 아픈 근접(5) 빠른(12) 함정 몹 · 바느질 자국 + `▶` 가격표 + 송곳니 |
| 11 | **뒷골목 굿즈 사냥개** *(Alley Merch Jackal)* | `MONS_JACKAL` | `D:1–5` (175) | 1 | `5.5` | `2 / 12` | `14` | Bite 3 · Pack | 무리 추격 고속(14) 팩 사냥꾼 · 시안·코랄 콘서트 팔찌 목걸이 + 찢긴 리본 |
| 12 | **폭주 경비대장 놀** *(Rogue Security Gnoll)* | `MONS_GNOLL` | `D:1–8` (200) | 2 | `13.0` | `2 / 9` | `10` | Hit 6 + **Halberd/Spear/Whip/Flail/Club** (`D:1` halberd→club, `D:2+` 1/20 Net) | 초반 최고 위협 무기병 · LIVE SECURITY 조끼 + 이어피스 + 트러스 미늘창 |

### 3-2. D:2–3 Escalation Tier — 5 Regular Monsters *(Never spawn on `D:1`)*
| # | HoloCrawl Name | DCSS `0.34.1` Enum | Depth (Weight) | HD | Avg HP | AC / EV | Spd | Attacks & Spells | Combat Role & Visual Cue |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| 13 | **긴테 리본벌레** *(Ginte Ribbon Worm)* | `MONS_RIBBON_WORM` | `D:2–5` (500) | 4 | `18.0` | `1 / 5` | `8` | Bite 9 + **`Ensnare`** · Fast Regen | 2층 고속재생 + 그물 속박 강적 · 공연 피날레 은테이프(긴테) 휘감긴 마젠타 지렁이 |
| 14 | **펜라이트 독사** *(Penlight Adder)* | `MONS_ADDER` | `D:2–6` (1000) | 2 | `11.0` | `1 / 15` | `13` | Bite 4 (**Poison**) · Amphibious (`swim: 6`) | 2층 상징적 독 킬러(Spd 13, EV 15) · 시안 펜라이트 띠 무늬 에메랄드 독사 |
| 15 | **굿즈 약탈 오크** *(Merch Looter Orc)* | `MONS_ORC` | `D:3–8` (1000) | 1 | `7.0` | `0 / 10` | `10` | Hit 2 + Orc Weapons · 2/5 Leather/Ring/Scale/Chain (1/20 Boomerang) | 3층 팩 전사단(`홀로그라 상점가` 복선) · 시안·적색 하치마키 + `▶` 굿즈 박스 견갑 + 도끼 |
| 16 | **특효 폭죽 딱정벌레** *(Stage Pyro Bombardier Beetle)* | `MONS_BOMBARDIER_BEETLE` | `D:3–7` (400) | 2 | `17.0` | `4 / 7` | `6` | Bite 5 + **`Pyre Arrow`** (화염) · **`rPois-`** | 3층 중장갑(AC 4) 저속(6) 화염 포격수 · 홀로 시안 갑각 + 등 위 무대 특효 폭죽 발사관 |
| 17 | **태엽 방송시계 클락로치** *(On-Air Clockroach)* | `MONS_CLOCKROACH` | `D:3–6` (250) | 1 | `11.0` | `3 / 10` | `12` | Bite 4 + **`Sandblast`** · **`Warded`** (`rPois-`) | 3층 고속(12) 마법내성 갑충(`태엽 서커스` 복선) · 황동 톱니 + ON-AIR 방송 카운트다운 시계 |

### 3-3. D:2–3 Early Named Uniques — 9 Iconic Uniques *(DCSS Rule: Never spawn on `D:1`)*
| # | HoloCrawl Name | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Gear · Spells · Encounter Identity |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 18 | **노이즈 음향견습 제시카** *(Jessica)* | `MONS_JESSICA` | `D:2–3` | 1 | `9.5` | `0 / 10` | 로브 + 단검/몽둥이 · **`Pain`, `Slow`, `Haste`, `Blink`** · 고양이귀 헤드셋 + `▶` 발광 마도 태블릿 |
| 19 | **암표 보디가드 테렌스** *(Terence)* | `MONS_TERENCE` | `D:2–3` | 2 | `20.0` | `0 / 10` | 링/스케일/체인메일 + **철퇴/도끼/숏소드/메이스/삼지창/팔시온/별퇴** (1% Throatcutter) · 커버 로고(`▶`) 판금 갑옷 + 시안 망토 + 마이크 철퇴 |
| 20 | **분장실 요괴고양이 나타샤** *(Natasha)* | `MONS_NATASHA` | `D:2–4` | 3 | `15.0` | `2 / 12` | **목숨 3개(2회 부활!)** · 고속 이동(`move: 8`) · Claw 10 · **`Magic Dart`, `Call Imp`, `Slow`** · 아이돌 미니 실크햇 + 아카스파 슈퍼챗 구슬 |
| 21 | **암표단 굿즈두목 로빈** *(Robin)* | `MONS_ROBIN` | `D:2–4` | 2 | `16.0` | `1 / 8` | 대규모 암표 고블린 밴드(10–13) 동반 · **`Battlecry`, `Throw Ally`** · 뿔투구 + 중갑 조끼 + 철퇴 |
| 22 | **무대 사신 지그문트** *(Sigmund)* | `MONS_SIGMUND` | `D:2–6` | 3 | `27.0` | `0 / 11` | **거대 대낫(Scythe · `attack: 15`)** · **`Magic Dart`, `Throw Flame`, `Confuse`, `Invisibility`** · 진홍 연미복 + 은빛 대낫 + 불꽃 |
| 23 | **폴카 광신도 미치광이 이우프** *(Crazy Yiuf)* | `MONS_CRAZY_YIUF` | `D:2–7` | 3 | `19.5` | `2 / 9` | 전용 오두막 볼트(망치·덤불) · **혼돈 장봉(Chaos Quarterstaff)** + 망토 · **폴카(`holo:polka` / `GOD_XOM`)** 서커스 광대모자·망토 + 마이크스탠드 장봉 |
| 24 | **폭주 장비반장 퍼기** *(Pargi)* | `MONS_PARGI` | `D:3–4` | 5 | `35.0` | `1 / 12` | 희귀 출현(`weight: 1`) · 대형(Large) · **Fast Regen** · Bite 9 + Claw 4×2 · 이끼초록 트롤 + 깨진 LIVE CREW 안전모 |
| 25 | **개조 펜라이트광 이지브** *(Ijyb)* | `MONS_IJYB` | `D:3–5` | 3 | `24.0` | `2 / 12` | **항상 랜덤 비-굴착(non-digging) 마법 완드(`M_ALWAYS_WAND`) 휴대** + 가죽/링/스케일/체인메일 · 고글 후드 + 개조 시안 펜라이트 완드 |
| 26 | **암전 송출마 그라인더** *(Grinder)* | `MONS_GRINDER` | `D:3–6` | 6 | `39.0` | `3 / 11` | 악마(Shadow Imp · `rPois+`, `rC++`) · Pain 타격 5 + **`Pain`, `Paralyse`, `Blink`** · 원작 `GOD_MAKHLEB` *(22신 매핑 M3 보류)* · 붉은 REC 눈 CRT 에러 가면 + 끊어진 케이블 + 식칼 |

---

## 4. Engine Integration Notes (For M3 `0.34.1` Native Merge)
1. **Direct Tile Replacement (`rltiles/dc-mon.txt`)**: All 26 PNGs are `32×32` Pure-1× RGBA matching `TILEP_MONS_*` directly with zero tile-size patching.
2. **Name & Flavor Localization (`dat/mons/*.yaml`, `dat/database/monspeak.txt`)**: Keep internal `MONS_*` enums unchanged for 100% save/vault/spell compatibility; localize display names, descriptions, and unique speech lines into Korean/English HoloCrawl lore.
3. **Unique God Binding (`mon-data.h`)**: `MONS_CRAZY_YIUF` binds `GOD_XOM → holo:polka`; `MONS_GRINDER` (`GOD_MAKHLEB`) preserves upstream Makhleb behavior until the 22-god destructive-deity slot is finalized in M3.
