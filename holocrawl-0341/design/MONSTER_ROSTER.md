# HoloCrawl (`0.34.1`) — Monster · Unique · Boss Bestiary & Spawn Architecture

> **Status**: **Master Policy LOCKED · Main Dungeon `D:1–14` + `Lair 1–5F` + `홀로그라 상점가 (Orc+Elf)` + 4대 S분기(`Shoals` · `Swamp` · `Snake` · `Spider`) + `코요리의 비밀 연구소 (Slime Pits)` + `백귀성 (Vaults)` + `이나의 고대 심연 (Abyss)` 100% Complete — Wave 1 (`D:1–3` 26) + Wave 2 (`D:4–7` 46) + Wave 3 (`D:8–10` 26) + Wave 4 (`D:11–14` 32) + Wave 5 (`Lair 1–5F` 21) + Wave 6 (`Orc+Elf` 32) + Wave 7-A (`Shoals` 20) + Wave 7-B (`Swamp` 24) + Wave 7-C (`Snake` 16) + Wave 7-D (`Spider` 20) + Wave 8 (`Slime` 18) + Wave 9-A (`Vaults` 30) + Wave 9-B (`Abyss` 29) = 총 340종 LOCKED & SPRITED**  
> **Engine Baseline**: Dungeon Crawl Stone Soup `0.34.1` (`engine/upstream/crawl-ref/source/mon-pick-data.h`, `dat/mons/*.yaml`, `dat/des/builder/uniques.des`, `mon-spell.h`, `mon-gear.cc`)  
> **Machine-Readable Data**: `design/monsters0341.json`  
> **Generators & Quality Gates**: `scripts/build_monsters_d1_3.py` (W1) · `scripts/build_monsters_d4_7.py` (W2) · `scripts/build_monsters_d8_10.py` (W3) · `scripts/build_monsters_d11_14.py` (W4) · `scripts/build_monsters_lair.py` (W5) · `scripts/build_monsters_orc_elf.py` (W6) · `scripts/build_monsters_shoals.py` (W7-A) · `scripts/build_monsters_swamp.py` (W7-B) · `scripts/build_monsters_snake.py` (W7-C) · `scripts/build_monsters_spider.py` (W7-D) · `scripts/build_monsters_slime.py` (W8) · `scripts/build_monsters_vaults.py` (W9-A) · `scripts/build_monsters_abyss.py` (W9-B)  
> **Exported Pure-1× Assets & Bestiary Previews**: `preview/monsters-d1-3/` (W1 26종) · `preview/monsters-d4-7/` (W2 46종) · `preview/monsters-d8-10/` (W3 26종) · `preview/monsters-d11-14/` (W4 32종) · `preview/monsters-lair/` (W5 21종) · `preview/monsters-orc-elf/` (W6 32종) · `preview/monsters-shoals/` (W7-A 20종) · `preview/monsters-swamp/` (W7-B 24종) · `preview/monsters-snake/` (W7-C 16종) · `preview/monsters-spider/` (W7-D 20종) · `preview/monsters-slime/` (W8 18종) · `preview/monsters-vaults/` (W9-A 30종) · `preview/monsters-abyss/` (W9-B 29종: `assets/regular/*.png` [29], `index.html`, `manifest.json`, `roster-sheet.png`, `compare-regular.png`, `floor-combat-lineup.png`)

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
   - **Hard Automated Quality Gates** (`scripts/build_monsters_d1_3.py`..`scripts/build_monsters_abyss.py`):
     - Exact `32×32` RGBA dimensions, `semi = 0` (zero semi-transparent fringe pixels; contact shadow composited via shared `shadow.png`), `colors <= 18` per sprite with **4–5 tone volumetric mid-tone pixel shading** (disciplined 2–3 hue ramps per sprite anchored to sculpted left rulers; zero flat 2-tone blocks), **default left-facing gaze**, full `30–31px` grounded stance for legged creatures/dragons/tengu, centered vertical float for Abyssal floaters (`11 <= cy <= 18`), plus `c8 == 1` single connected silhouette enforced on Wave 4+.
     - Automated 1:1 full stat, attack, flag, resist, holiness, habitat, energy, god, and `mon-spell.h` spellbook verification against upstream `engine/upstream/crawl-ref/source/dat/mons/*.yaml`.
     - Contrast & readability check at `1×` and `2×` directly on dark, coastal, marsh, fortress, circus, lab, castle & void-abyss dungeon floors (`city-street-dcss01`..`hyakki-vaults01`, `ina-abyss01` `#241d3b` / `#312954`) alongside the 15 upgraded `6.3 Astra` playable species.
5. **Permanent Shared-Species Family Master Rule (DCSS-Style Class Variants)**:
   - Whenever multiple monsters share a humanoid/intelligent or tiered beast species family (**Orc**, **Gnoll**, **Kobold**, **Centaur**, **Tengu**, **Deep Elf**, **Elephant**, **Merfolk**, **Faun**, **Snapping Turtle**, **Spriggan**, **Swamp Drake**, **Naga**, **Salamander**, **Deep Troll**, **Draconian**, etc.), lock **one `32×32` Family Master PNG** first (e.g., Orc → `orc_wizard.png`, Gnoll → `gnoll_sergeant.png`, Kobold → `kobold_geomancer.png`, Centaur → `centaur.png`, Tengu → `tengu_warrior.png`, Deep Elf → `deep_elf_fire_mage.png`, Elephant → `elephant.png`, Merfolk → `merfolk.png`, Faun → `faun.png`, Snapping Turtle → `snapping_turtle.png`, Spriggan → `spriggan_druid.png`, Swamp Drake → `swamp_drake.png`, Naga → `naga.png`, Salamander → `salamander.png`) and pass that locked Family Master directly as `pixel_look.py ask-cast --master` for every class/tier variant.
   - Every class variant MUST preserve identical head/face/ear/skin/fur tone, proportions, height, and stance — changing **only** class outfit, headgear, and equipment so players recognize both species and class role instantly at `1×`.

---

## 2. Macro 67F · 12-Rune Campaign Bestiary Roadmap

| Wave | HoloCrawl Zone (`dungeon-route01.json`) | DCSS `0.34.1` Equivalent | Floors | Upstream Pool | HoloCrawl Enemy Theme & Branch Boss Policy | Status |
| :-: | :--- | :--- | :-: | :--- | :--- | :-: |
| **W1** | **잔향도시 1–3층 (공연장 앞 거리)** | `Dungeon D:1–3` | 3F | **17 Regular + 9 Early Uniques** | 공연장 배선/네온 변이수, 암표상 고블린/코볼트, 경비 놀, 폭죽/태엽 갑충, 초반 유니크 9인 | **`[x]` Locked & Sprited** |
| **W2** | **잔향도시 4–7층 (굿즈 상점가)** | `Dungeon D:4–7` | 4F | **+33 New Regular + 13 Uniques** | 아크릴 이구아나·경비견 러피안·광폭 안키모·글룸&블룸·비비·설수 유키민·도약 우파오·오우거·캡슐 젤리·켄타우로스·스팀룡·와이번·말벌 + 나무위키명 네임드 13인(`듀베사&도완·에드먼드·유스타키오·멘카우레·피켈·블로큘라·개굴 왕자·제레마이어·매기·조셉·모리스·스프로즈`) | **`[x]` Locked & Sprited** |
| **W3** | **잔향도시 8–10층 (끝나지 않는 축제)** | `Dungeon D:8–10` | 3F | **+12 New Regular + 14 Uniques** | 축제 가마 야크·시약 산성룡·쌍두 오우거·섀도우개스트·악마소환 코볼트(패밀리 마스터)·축제 트롤·뱀파이어·레이스·코모도왕도마뱀·눈알 유령 노벨라이트·노멘 가고일·네온 모기 + 나무위키명·홀로 강화 네임드 14인(`아마에몬·에리카·그룸·가스트로녹·해롤드·에롤차·카산드라·판나르·네르갈·소냐·우룩·조세핀·로덜·스노그`) | **`[x]` Locked & Sprited** |
| **W4** | **잔향도시 11–14층 (뒤틀린 방송 거리)** | `Dungeon D:11–14` | 4F | **+23 New Regular + 9 Uniques** | 아사코코 도마뱀·네네치 장수풍뎅이·3D 카메라안 거인·보탄 SSRB 백사자·무장 데드비츠 기사·하아차마 괴식 호러·후레아풍 엘프 화염술사(엘프 마스터)·코요리 시약 슬라임·크로니 등 시계태엽 마도사·노엘 백은 규동 황소·홀로 백은 켄타우로스·KFP 불사조 정령·5색 펜라이트 히드라·아야메 오니 한냐 가면·펜라이트 여왕벌·HoloX 환영마·Live2D 글리치 변신수·제일버드 텐구 전사(텐구 마스터)→술사·시오코 마녀모자 요괴·키류카이 화염룡·설야월 빙령·혜성 홀로그램 + 홀로 풀코스튬 네임드 9인(`아즈라엘[키아라]·프란시스[토와]·요르그룬[비쥬]·키르케[하아톤]·네소스[라플러스]·루퍼트[코로네]·아그네스[세실리아]·루이즈[이나]·록산느[스이세이]`) | **`[x]` Locked & Sprited** |
| **W5** | **방송 지하무대 (Branch Hub)** | `Lair` | 5F | **+21 New Regular** *(기존 W1–W4 14종+네임드 20인 재사용 = 풀 100%)* | 광섬유 블랙 맘바·설야월 빙결 드레이크·미오파 늑대·글리치 점멸 청개구리·아카스파 독두꺼비·벨즈 카오스 화염쥐·광폭 다이후쿠 백곰·제일버드 흉조 까마귀·명계 데드비츠 야크·우퍼 스피커 코끼리(코끼리 마스터)→황금 아레나 다이어 코끼리·아키로제 변이 가시장미 오클롭·버퍼링 둔화 달팽이·불사조 화염 린드부름·구라 하늘상어·황금뿔 자장가 수면양·해적 불꽃 대게·비쥬 자수정 지진거북·수몰 배수구 악어·트러스 케이블 아나콘다·하아차마 타란툴라 거미 | **`[x]` Locked & Sprited** |
| **W6** | **홀로그라 상점가 (Farming)** | `Orcish Mines + Elven Halls` | 3F | **+28 New Regular + 4 Uniques** *(기존 W1–W4 9종+네임드 20인 재사용 = Orc 17/17 + Elf 22/22 100%)* | 1–2F 상점가(루나 기사단·야고 대사제·가챠 술사·홀로페스 대군주 오크·버바 와르그·클로에 범고래 흑요석 박쥐·페코라 당근폭탄 코볼트·로보코 마도 오우거·쌍둥이뿔 에틴·카나타 돌거인) + 3F 소품전당(후레아 엘프 마스터 11종[코보·ERB·루이·아메·지지·초코·AZKi·레이네·올리·이로하·무메이] + 아냐 크리스검·에비후라이온/라미워터/코보강풍/비부자수정 4원소·후레아×라미 발전기·이오피 변신수) + 네임드 4인(`세인트 로카·도널드·위글라프·제나타`) | **`[x]` Locked & Sprited** |
| **W7-A** | **호쇼 난파 해변 (마린 · 1룬)** | `Shoals` | 3F | **+18 New Regular + 2 Uniques** *(기존 W1–W5 5종+네임드 재사용 = Shoals 22/22 + 수역 전기뱀장어 100%)* | 인어 마스터 6종(선원·창병·작살수·우미세아 세이렌·파도술사·대항해 아바타) + 파운 마스터 2종(황금 양뿔 해변 파운·호쇼 연회장 사티로스) + 늑대거북 마스터 2종(보물상자 늑대거북·함포 악어거북) + 해변·심해 8종(아쿠아 파도정령·해적 앵무새 하피·돛날개 폭풍비룡·세일러 바다뱀·고압 마이크선 전기뱀장어·네온 심해 해파리·라오라 갓아이즈 스핑크스·심해 대왕 문어 크라켄) + 전용 네임드 2인(`호쇼 포병거인 폴리페모스` · `심해 해적여왕 일수이브`) | **`[x]` Locked & Sprited** |
| **W7-B** | **수몰 신사 (미코 · 1룬)** | `Swamp` | 3F | **+21 New Regular + 3 Uniques** *(기존 W3–W5 3종+네임드 재사용 = Swamp 23/23 + 수역 늪지렁이 100%)* | 스프리건 마스터 4종(사쿠라 무녀 드루이드·말벌 기수·뇌신 부적 바람술사·마츠리 광전사) + 늪지 비룡 마스터 2종(이끼 등불 늪비룡·시든벚꽃 사령비룡) + 수몰 도리이 늪룡 + 망령·마녀 5종(팽창 망령·고분 이끼시체·황천 주홍구울·신사 여우불·까마귀발 무녀 마녀) + 신목·괴수 9종(파우나 숲정령·진홍 벚꽃가시 덩굴·신목 맹그로브·아카스파 황소개구리·백옥 유령게·도깨비 물개 버닙·흡혈 대거머리·수역 작살 늪지렁이·금기 촉수괴수) + 네임드 3인(`수몰 요괴 믈리오글로틀` · `주홍 신사 수호사 아이줄` · `백사 신룡 선녀 백소정`) | **`[x]` Locked & Sprited** |
| **W7-C** | **페코랜드 지하 요새 (페코라 · 1룬)** | `Snake` | 3F | **+13 New Regular + 3 Uniques** *(기존 W5 2종·W7-A 수역 2종+네임드 재사용 = Snake 육상 14/14 + 수역 2/2 + 용암 4/4 100%)* | **전원 16/16 이족보행 페코랜드 토끼수인(분홍 귓속 통일)** — 나가 마스터 6종 + 화염토끼 샐러맨더 마스터 3종 + 원소·수호 토끼수인 4종(고압 번개토끼·안티매직 마나토끼·코브라망토 수호토끼·용암 해자 화염토끼) + 네임드 3인(`페코랜드 명궁 여왕 바슈니아` · `지하 요새 뿔토끼 아스테리온` · `전격 토끼 발명가 니콜라`) | **`[x]` Locked & Sprited** |
| **W7-D** | **태엽 서커스 (CC×폴카 · 1룬)** | `Spider` | 3F | **+18 New Regular + 2 Uniques** *(기존 W4–W5 4종+네임드 재사용 = Spider 22/22 100%)* | **전원 20/20 오리지널 CC 태엽 오토마톤 × 폴카 서커스 인형극단** — 곡예·장난감 5종(깜짝상자 삐에로·에메랄드 용수철 곡예인형·광대 방울 댄서·저글링 오브 광대·태엽 수리공 도자기 인형) + 인형·오토마톤 7종(4팔 마리오네트 인형사·에메랄드 오르골 발레리나·외발자전거 철갑 광대·과부하 네온 동력로 인형·백자 호두까기 병정·강철 톱니바퀴 회전인형·서커스 천막 마트료시카 여왕) + 비행 무대인형 4종(광란 날개 삐에로·자수정 유령 마리오네트·스포트라이트 프리즘 요정·초고압 태엽 다트 요정) + 중장갑/고속 병기 2종(황동 제국 태엽 거신병·태엽 폭주 팽이광대) + 네임드 2인(`태엽 마도인형사 자크릭시스`[CC] · `환영 서커스 대단장 마라`[폴카]) | **`[x]` Locked & Sprited** |
| **W8** | **코요리의 비밀 연구소 (1룬)** | `Slime Pits` | 3F | **+16 New Regular + 2 Bosses** *(기존 W4 `slime_creature`·W7-A `formless_jellyfish`·W6 `donald` 재사용 = Slime 100%)* | **오리지널 마요 슬라임 패밀리 마스터 리디자인 + 동일 규격 마요네즈 통 11종 + holoX 감시드론·두뇌 7종** — 마요 슬라임 9종(마요 거대 아메바·마요 변형 점액·마요 포자 플라스모디움·와사비 마요 산성 블롭·프로즌 마요 아주르 젤리[패밀리 마스터]·암석 마요 록슬라임·암흑 마요 보이드 우즈·별빛 마요 스타 젤리·마요 슬라임드라) + 비행 감시드론·두뇌 7종(코요리 변이 스캐너·황금 마요 플래시·holoX 레이저 포탑·다안 감시코어·배양 캡슐 주황 두뇌·프리즘 현미경·보라 진공 흡입 드론) + 2대 보스(**로열 마요 젤리** `The Royal Jelly` · **용해 마요 디솔루션** `Dissolution`) | **`[x]` Locked & Sprited** |
| **W9-A** | **백귀성 (나키리 아야메 · 1룬)** | `Vaults` | 3F | **+26 New Regular + 4 Uniques** *(기존 W1–W8 공용 몹·네임드 재사용 = Vaults 100%)* | **전원 30/30 나키리 아야메 백귀성 오니 무사군단 & 요괴·귀신룡** — 오니 무사단 8종(창병 마스터·경보 오니·천수각 흑칠 대장·여우불 음양사·주홍 방패 호위무사·시라누이 빙결술사·뇌신 북 오니거인·카라쿠리 공병) + 오니 기마궁수 2종 + 성채 요괴·석상 6종(빙의 주홍 오니갑옷·백귀성 아훔 인왕석상·황금 코마이누·오니기와 석상·라세츠 검무기고·봉인 주홍 가마괴수) + 거인·정예 5종(적귀 거인·청귀 거인·뇌신 오니 거신·대지 트롤술사·텐구 검호) + 5대 귀신룡(흑철·흑야·뇌운·황금·수은) + 상징 네임드 4인(`마저리` · `멘나스` · `엑스타후아` · `소조보`) | **`[x]` Locked & Sprited** |
| **W9-B** | **이나의 고대 심연 (니노마에 이나니스 · 1룬)** | `Abyss` | 3F | **+29 New Abyss-Native** *(기존 W1–W9A 공용 몹 재사용 = Abyss 고유 풀 100%)* | **전원 29/29 이나 오리지널 AO-chan·먹물·황금 헤일로 심연군단 (4톤 입체 중간색 도트 통일)** — 핵심 심연 공포 9종(중앙배치 금기 헤일로 성좌체·고대 먹물 심연촉수수·군집 성좌 먹물덩어리·광란 먹물 덩굴수·그림자 잉크 지뢰·고대 심연 포자구름·황금 성좌 거신게·차원 잉크 소용돌이·성좌 프리즘 거울체) + 서기관·변이체 9종(성좌 결속사·AO-chan 심연 서기관·소/대형 먹물 변이체·다색 팔레트 혼돈수·거대 잉크 변이괴·먹물 뇌충·눈물 잉크 해골·전격 성좌 라이주) + **4대 걷는 AO-chan 금서 마스터**(성광·빙결·대지·수정) + 최심부 중장갑·수호자 7종(자수정 성좌 골렘·수정 가시 성좌수·은빛 잉크 정령·고대 비석 나르군·심연 틈새 아귀·**성좌 진주룡**·**타락 황금 헤일로 사도**) | **`[x]` Locked & Sprited** |
| **W9-C** | **미오의 황천 고대 능묘 (1룬)** | `Crypt + Tomb` | 3F | **27 Regular + 4 Uniques** | 1–2F 이끼 고분 언데드·3F 황금 사암 미라·베누 + 네임드 4인(`쿠푸` · `보리스` · `이름 없는 망령` · `머레이`) | `[ ] Planned` |
| **W10** | **ID 지옥 전실 & 1–3기수 (10F · 3룬)** | `Vestibule + Dis/Geh/Coc/Tar` | 10F | 23 + 9/10/9/10 | 전실 보스 **게리온 거신** / `AREA 15`: **월식 무나비토 골렘** / `holoro`: **진홍 크리스 거신·우딘 대군주** / `holoh3ro`: **용암·폭풍 대장간 거신** | `[ ] Planned` |
| **W11** | **EN 판데모니움 3기수 (9F · 3룬)** | `Pandemonium` | 9F | 47 + Pan Lords | `Promise`: **혼돈 시계·별빛 대마신**(`Mnoleg`/`Cerebov`) / `Advent`: **파놉티콘 철창 수호견**(`Gloorx Vloq`) / `Justice`: **백아·진홍 천칭 거신**(`Lom Lobon`) | `[ ] Planned` |
| **W12** | **커튼콜 (5F) & 끝나지 않는 앙코르 (3F)** | `Depths` + `Realm of Zot` | 8F | 48 Depths + 25 Zot | 백스테이지 거인·고위술사 + 최종전 **폭주 앙코르 코어**(`Orb of Fire`) · **스포트라이트 오브 가디언** · **초고압 앰프 골렘** · **고대 리치** · **드라코니안** | `[ ] Planned` |
| **W13** | **특수 포탈 11종 전용 풀** | `Sewer`..`WizLab` | 1F×11 | 2–11 each | 각 포탈 전용 소규모 변이 몹 + 포탈별 시그니처 가디언 | `[ ] Planned` |

---

## 3. Wave 1 Locked Roster — `D:1–3 공연장 앞 거리` (17 Regular + 9 Early Uniques = 26)

### 3-1. D:1 Starter Tier — 12 Regular Monsters
| # | HoloCrawl Name | DCSS `0.34.1` Enum | Depth (Weight) | HD | Avg HP | AC / EV | Spd | Attacks & Spells | Combat Role & Visual Cue |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| 1 | **날개 악마견 페로** *(Pero)* | `MONS_BAT` | `D:1–3` (1000) | 1 | `3.5` | `1 / 14` | `30` | Hit 1 · Flies, Batty, SeeInvis | 초고속(30) 교란 비행 몹 · 후와모코 공식 마스코트 페로(`hBP03-100`, 설백 구형 + 보라 뿔·박쥐날개) |
| 2 | **미스터 스퀴크스** *(Mr. Squeaks)* | `MONS_RAT` | `D:1–3` (1000) | 1 | `2.5` | `1 / 10` | `10` | Bite 3 | 최약체 1층 기본 잡몹 · 하코스 벨즈 공식 마스코트 쥐(진홍 털 + 시안 불꽃 무늬 + 노란 X반창고) |
| 3 | **펜라이트 목도리도마뱀** *(Penlight Frilled Lizard)* | `MONS_FRILLED_LIZARD` | `D:1–3` (640) | 1 | `2.0` | `0 / 15` | `10` | Bite 3 · Amphibious | 극고회피(EV 15) 1층 몹 · 펜라이트 배색 부채 목도리 |
| 4 | **XLR 케이블 비단뱀** *(XLR Cable Python)* | `MONS_BALL_PYTHON` | `D:1–4` (1000) | 1 | `3.5` | `0 / 9` | `12` | Bite 2 + **Constrict** 1 · Amphibious (`swim: 6`) | 초반 조르기(이동봉쇄) 학습 몹 · 오디오 케이블 비늘 + XLR 플러그 꼬리 |
| 5 | **암표 하피 고블린** *(Scalper Happi Goblin)* | `MONS_GOBLIN` | `D:1–4` (1000) | 1 | `4.0` | `0 / 12` | `10` | Hit 1 + Dagger/Club (D:2+ 1/12 Sling) | 기본 무기 장비 인간형 · 홀로 시안 하피(법피) + 황금 VIP 티켓 + 단검 |
| 6 | **악성 스태프 코볼트** *(Rogue Staff Kobold)* | `MONS_KOBOLD` | `D:1–4` (1000) | 1 | `3.5` | `2 / 12` | `10` | Hit 1 + Dagger/Short Sword/Club/Whip · D:3+ 1/10 **Poison Darts**, else 2/5 Stones (36% net) | 견인형 암살/투척 몹 · LIVE STAFF 재킷 + `▶` 목걸이 + 헤드셋 |
| 7 | **바리케이드 난동 홉고블린** *(Barricade Riot Hobgoblin)* | `MONS_HOBGOBLIN` | `D:1–4` (1000) | 1 | `5.5` | `2 / 10` | `10` | Hit 5 (맨손 출현 · 바닥 무기/방어구 줍기 가능) | 1층 중견 근접 브롤러 · `▶` 굿즈 후드 + 주의 테이프 대기열 쇠기둥 |
| 8 | **오프라인 글리치 슬라임** *(Offline Glitch Endoplasm)* | `MONS_ENDOPLASM` | `D:1–4` (1000) | 1 | `6.0` | `1 / 3` | `10` | Hit 3 + **`Freeze`** (AC 무시 한기) · **`rCorr+++`** | 1층 원소 피해 학습 몹 · 버퍼링 `▶` 링 + RGB 방송 노이즈 점액 |
| 9 | **펜라이트 침민달팽이** *(Penlight Dart Slug)* | `MONS_DART_SLUG` | `D:1–5` (375) | 1 | `10.0` | `1 / 1` | `7` | Bite 3 + **`Slug Dart`** (원거리) · **`rPois-`** | 느린(Spd 7) 원거리 포탑 · 등에 꽂힌 시안 미니 펜라이트 침 |
| 10 | **야생 포코베** *(Wild Pokobe)* | `MONS_QUOKKA` | `D:1–5` (500) | 1 | `5.5` | `2 / 13` | `12` | Bite 5 | 귀여운 외형 + 아픈 근접(5) 빠른(12) 함정 몹 · 카자마 이로하 공식 너구리 마스코트 포코베(`hSD06-012`) |
| 11 | **무리 조수군** *(Pack Joshu-kun)* | `MONS_JACKAL` | `D:1–5` (175) | 1 | `5.5` | `2 / 12` | `14` | Bite 3 · Pack | 무리 추격 고속(14) 팩 사냥꾼 · 하쿠이 코요리 공식 코요테 마스코트 조수군(`hBP04-105`) |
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
| 18 | **노이즈 음향견습 제시카** *(Jessica)* | `MONS_JESSICA` | `D:2–3` | 1 | `9.5` | `0 / 10` | 로브 + 단검/몽둥이 · **`Pain`, `Slow`, `Haste`, `Blink`** · 시안 고양이귀 헤드셋 + 발광 `▶` 마도서 |
| 19 | **암표 보디가드 테렌스** *(Terence)* | `MONS_TERENCE` | `D:2–3` | 2 | `20.0` | `0 / 10` | 링/스케일/체인메일 + **철퇴/도끼/숏소드/메이스/삼지창/팔시온/별퇴** (1% Throatcutter) · 커버 로고(`▶`) 판금 갑옷 + 시안 망토 + 마이크 철퇴 |
| 20 | **분장실 요괴고양이 나타샤** *(Natasha)* | `MONS_NATASHA` | `D:2–4` | 3 | `15.0` | `2 / 12` | **목숨 3개(2회 부활!)** · 고속 이동(`move: 8`) · Claw 10 · **`Magic Dart`, `Call Imp`, `Slow`** · 아이돌 미니 실크햇 + 아카스파 슈퍼챗 구슬 |
| 21 | **암표단 굿즈두목 로빈** *(Robin)* | `MONS_ROBIN` | `D:2–4` | 2 | `16.0` | `1 / 8` | 대규모 암표 고블린 밴드(10–13) 동반 · **`Battlecry`, `Throw Ally`** · `▶` 깃발 뿔투구 + 시안 조끼 + 굿즈 박스 철퇴 |
| 22 | **무대 사신 지그문트** *(Sigmund)* | `MONS_SIGMUND` | `D:2–6` | 3 | `27.0` | `0 / 11` | **거대 대낫(Scythe · `attack: 15`)** · **`Magic Dart`, `Throw Flame`, `Confuse`, `Invisibility`** · 진홍 연미복 + 칼리오페풍 핑크·골드 대낫 + 데드비츠 브로치 |
| 23 | **폴카 광신도 미치광이 이우프** *(Crazy Yiuf)* | `MONS_CRAZY_YIUF` | `D:2–7` | 3 | `19.5` | `2 / 9` | 전용 오두막 볼트(망치·덤불) · **혼돈 장봉(Chaos Quarterstaff)** + 망토 · **폴카(`holo:polka` / `GOD_XOM`)** 서커스 광대모자·망토 + 마이크스탠드 장봉 |
| 24 | **폭주 장비반장 퍼기** *(Pargi)* | `MONS_PARGI` | `D:3–4` | 5 | `35.0` | `1 / 12` | 희귀 출현(`weight: 1`) · 대형(Large) · **Fast Regen** · Bite 9 + Claw 4×2 · 이끼초록 트롤 + 깨진 LIVE CREW 안전모 |
| 25 | **개조 펜라이트광 이지브** *(Ijyb)* | `MONS_IJYB` | `D:3–5` | 3 | `24.0` | `2 / 12` | **항상 랜덤 비-굴착(non-digging) 마법 완드(`M_ALWAYS_WAND`) 휴대** + 가죽/링/스케일/체인메일 · 고글 후드 + 개조 시안 펜라이트 완드 |
| 26 | **암전 송출마 그라인더** *(Grinder)* | `MONS_GRINDER` | `D:3–6` | 6 | `39.0` | `3 / 11` | 악마(Shadow Imp · `rPois+`, `rC++`) · Pain 타격 5 + **`Pain`, `Paralyse`, `Blink`** · 원작 `GOD_MAKHLEB` *(22신 매핑 M3 보류)* · 붉은 REC 눈 CRT 에러 가면 + 끊어진 케이블 + 식칼 |

---

## 4. Wave 2 Locked Roster — `D:4–7 굿즈 상점가` (33 New Regular + 13 Named Uniques = 46)

### 4-1. D:4–7 New Regular Monsters — 33 Entities (`D:4` 14 · `D:5` 9 · `D:6` 7 · `D:7` 3)
- **D:4 (14종)**: `아크릴 이구아나`(iguana), `경비견 러피안`(hound · 후와모코 `hBP03-109`), `바코드 전갈`(scorpion), `암표 술사 오크`(orc wizard), `매대 파괴 오우거`(ogre), `캡슐 젤리`(jelly), `광폭 안키모`(black bear · 토키노 소라 `hBP01-118`), `확성기 고함원숭이`(howler monkey), `가챠 우페투부스`(ufetubus), `품절 망령`(phantom), `아로마 수면버섯`(sleepcap), `어둠 임프 글룸`(shadow imp · IRyS), `호객 무당 놀`(gnoll bouda), `팬덤 사제 오크`(orc priest)
- **D:5 (9종)**: `택배 궁수 켄타우로스`(centaur), `설수 유키민`(ice beast · 라미 `hBP04-106`), `배수관 물독사`(water moccasin), `악몽 모자 비비`(drude · 토와 `hBP03-101`), `빛 임프 블룸`(white imp · IRyS), `상점가 보안반장 놀`(gnoll sergeant), `보석 진열 코볼트 술사`(kobold geomancer · `LRD`), `해골 어류 마로우쿠다`(marrowcuda), `노이즈 기생충 베스 켐와르`(bes kemwar · `Diminish Spells`)
- **D:6 (7종)**: `도약 우파오`(bullfrog · 카나타 `hBP01-116`), `중장갑 오크 전사`(orc warrior), `암시장 강도 코볼트`(kobold brigand), `풍선 구름수`(sky beast), `폐점 망령 와이트`(wight), `스팀 가습룡`(steam dragon · `Steam Ball`), `암석 피규어어`(rock fish · AC 11)
- **D:7 (3종)**: `배달 드론 살인벌`(killer bee · Spd 20/EV 18), `아케이드 와이번`(wyvern), `경보 말벌`(hornet · Paralysing Poison)

### 4-2. D:4–7 Named Uniques — 13 Iconic Namuwiki Uniques
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Role · Spells |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **쌍둥이 검희 듀베사** *(Duvessa)* | `MONS_DUVESSA` | `D:4–7` | 4 | `36` | `2 / 9` | 도완과 쌍둥이 밴드 · 도완 사망 시 광폭화 · 후와와 하늘색 귀 헤어밴드·쌍둥이 재킷 |
| 2 | **쌍둥이 마도사 도완** *(Dowan)* | `MONS_DOWAN` | `D:4–7` | 3 | `24` | `0 / 13` | `Throw Flame`, `Throw Frost`, `Blink`, `Corona`, `Haste Other` · 모코코 분홍 귀 헤어밴드·쌍둥이 코트 |
| 3 | **상점가 철퇴병 에드먼드** *(Edmund)* | `MONS_EDMUND` | `D:4–6` | 4 | `44` | `0 / 10` | 도리깨(Flail) 근접 폭딜러 · 노엘 백은 기사단 견갑·은빛 도리깨·규동 주머니 |
| 4 | **허세 마술사 유스타키오** *(Eustachio)* | `MONS_EUSTACHIO` | `D:4–6` | 4 | `40` | `0 / 13` | `Summon Small Mammal`, `Summon Minor Demon`, `Blink` · 시안 `▶` 실크햇 + 황금 `▶` 가챠 지휘봉 |
| 5 | **고대 전시관 미라 멘카우레** *(Menkaure)* | `MONS_MENKAURE` | `D:4–7` | 3 | `24` | `3 / 6` | `Pain`, `Haste`, `Symbol of Torment` · 시안 `▶` 파라오 관 + 붉은 아카스파 성배 |
| 6 | **강매단 두목 피켈** *(Pikel)* | `MONS_PIKEL` | `D:4–9` | 6 | `39` | `4 / 12` | 채찍 + 부하 무리 밴드 통솔 · KFP 유주얼 룸 매니저 캡·주황 앞치마 + 불꽃 채찍 |
| 7 | **오크 흡혈귀 블로큘라** *(Blorkula the orcula)* | `MONS_BLORKULA_THE_ORCULA` | `D:5–8` | 5 | `31.5` | `0 / 9` | `Sandblast`, `Sting`, `Shock`, `Throw Frost/Flame`, `Haste` + 페로 보라 날개망토·`▶` 브로치 |
| 8 | **저주받은 개굴 왕자** *(Prince Ribbit)* | `MONS_PRINCE_RIBBIT` | `D:5–9` | 6 | `39` | `0 / 16` | 고속(14) · `Blink` · 시안 `▶` 보석 황금 왕관 + 진홍 왕실 망토 |
| 9 | **무대 선교사 제레마이어** *(Jeremiah)* | `MONS_JEREMIAH` | `D:6–9` | 8 | `45` | `2 / 12` | 바라치 선교사 · `Blink Range`, `Smiting` · 시안 `▶` 영대·소라 별핀 + 황금 `▶` 성물 |
| 10 | **오만방자한 매기** *(Maggie)* | `MONS_MAGGIE` | `D:6–10` | 5 | `60` | `0 / 10` | 지옥 기사 수련생 · `Bolt of Fire`, `Mesmerise` · 키아라 불사조 주황·민트 깃털 망토 |
| 11 | **사냥꾼 모자 조셉** *(Joseph)* | `MONS_JOSEPH` | `D:7–10` | 6 | `66` | `0 / 10` | 고체력(HP 66) 슬링·근접 용병 · 마린풍 진홍 깃털 해적 사냥모자·안대 |
| 12 | **소매치기 모리스** *(Maurice)* | `MONS_MAURICE` | `D:7–12` | 5 | `60` | `1 / 13` | `Invisibility`, `Blink` + 소모품 절도 · holoX `X` 문장 괴도 망토 + 당근·`▶` 굿즈 보따리 |
| 13 | **태엽 공학자 스프로즈** *(Sprozz)* | `MONS_SPROZZ` | `D:7–11` | 5 | `66` | `0 / 10` | 코글린 대장장이 술사 · `Clockwork Bee`, `All-Purpose Tempering` · 세실리아 에메랄드 코트·황금 태엽열쇠 + 카엘라 망치 |

---

## 5. Wave 3 Locked Roster — `D:8–10 끝나지 않는 축제` (12 New Regular + 14 Named Uniques = 26)

### 5-1. D:8–10 New Regular Monsters — 12 Entities (`D:8` 3 · `D:9` 5 · `D:10` 4)
- **D:8 (3종)**: `축제 가마 야크`(yak), `시약 산성룡`(acid dragon · `Spit Acid`), `쌍두 야타이 오우거`(two-headed ogre)
- **D:9 (5종)**: `암전 영혼 섀도우개스트`(shadowghast · `Invisibility`), `악마 소환 코볼트`(kobold demonologist · 코볼트 패밀리 마스터), `축제 가판대 트롤`(troll · `Fast Regen`), `야간 무대 뱀파이어`(vampire · `Vampiric Draining`), `잔향 악령 레이스`(wraith · `Drain Speed`)
- **D:10 (4종)**: `야타이 코모도왕도마뱀`(komodo dragon), `눈알 유령 노벨라이트`(unseen horror · 시오리 노벨라이트 오마주 · Spd 30), `노멘 석상 가고일`(gargoyle · 라덴 노멘 석상 · AC 18), `네온 흡혈 모기`(vampire mosquito · Spd 19)

### 5-2. D:8–10 Named Uniques — 14 Iconic Namuwiki Uniques (홀로 복장·무기 강화)
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth (Wt) | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **맹독 술사 아마에몬** *(Amaemon)* | `MONS_AMAEMON` | `D:8–11` (5) | 7 | `87.5` | `3 / 12` | `Concentrate Venom`, `Summon Scorpions` · 토와×코요리 황금 뿔링·맹독 플라스크 |
| 2 | **불꽃검 문어 에리카** *(Erica)* | `MONS_ERICA` | `D:8–11` (10) | 9 | `63` | `0 / 13` | `Venom Bolt`, `Slow`, `Invisibility` · 0.34.1 옥토포드 + 이나 황금 헤일로 왕관·불꽃 언월도 |
| 3 | **사냥개 조련사 그룸** *(Grum)* | `MONS_GRUM` | `D:8–11` (10) | 4 | `40` | `2 / 9` | 러피안 전투견 무리 동반 · 후와모코 하늘·분홍 쌍둥이 조련사 스카프 |
| 4 | **대마도사 달팽이 가스트로녹** *(Gastronok)* | `MONS_GASTRONOK` | `D:8–12` (5) | 20 | `150` | `2 / 1` | `Airstrike`, `Summon Small Mammal`, `Slow`, `Fleetfoot` · 별빛 시안 `▶` 대마도사 모자 |
| 5 | **현상금 사냥꾼 해롤드** *(Harold)* | `MONS_HAROLD` | `D:9–11` (10) | 9 | `76.5` | `0 / 8` | `Harpoon Shot`, `Sentinel's Mark` · 오오조라 경찰 황금 별 `▶` 배지·초록 후드 |
| 6 | **추방 마녀 오우거 에롤차** *(Erolcha)* | `MONS_EROLCHA` | `D:9–13` (10) | 6 | `54` | `3 / 7` | `Fireball`, `Invisibility`, `Banishment`, `Blink` · 별빛 보라 숄·시안/마젠타 추방 화염구 |
| 7 | **예언의 무녀 카산드라** *(Cassandra)* | `MONS_CASSANDRA` | `D:9–14` (10) | 7 | `43` | `0 / 11` | `GOD_ASHENZARI` · `Doomsaying`, `Doom Bolt`, `Fleetfoot` · 아쉔자리 눈가리개·진홍 오미쿠지 띠 |
| 8 | **설빙 마도사 판나르** *(Fannar)* | `MONS_FANNAR` | `D:10–12` (10) | 10 | `80` | `4 / 15` | `Bolt of Cold`, `Ozocubu's Refrigeration`, `Summon Ice Beast`(유키민 소환!), `Blink` · 라미 유키민 체크 망토·눈꽃 티아라 |
| 9 | **영혼 주술사 네르갈** *(Nergalle)* | `MONS_NERGALLE` | `D:10–12` (10) | 10 | `60` | `9 / 11` | `Bolt of Draining`, `Vanquished Vanguard`, `Haste Other` · 시안 영혼 구슬·황금 축제 판초 |
| 10 | **암살자 코볼트 소냐** *(Sonja)* | `MONS_SONJA` | `D:10–13` (10) | 6 | `30` | `2 / 24` | Spd 14 · `Blink` · 맹독/왜곡 단검 · 청록 닌자 후드·시안 `▶` 단검 장식 |
| 11 | **척안 전사 우룩** *(Urug)* | `MONS_URUG` | `D:10–13` (10) | 9 | `67.5` | `2 / 13` | 투창·근접 오크 여걸 · 안대·진홍 철갑 흉갑·시안 `▶` 어깨 장식 |
| 12 | **강령술사 조세핀** *(Josephine)* | `MONS_JOSEPHINE` | `D:10–14` (10) | 10 | `70` | `0 / 10` | `Vampiric Draining`, `Ghostly Fireball`, `Dispel Undead Range` · 와인 로브·분홍 해골 목걸이 |
| 13 | **번개 전사 로덜** *(Lodul)* | `MONS_LODUL` | `D:10–14` (10) | 6 | `70` | `3 / 7` | `Call Down Lightning` · 스이세이풍 로열블루 별 견갑·전격 시안 대검 |
| 14 | **광폭 트롤 스노그** *(Snorg)* | `MONS_SNORG` | `D:10–14` (10) | 8 | `96` | `0 / 10` | `Berserker Rage` · `Fast Regen` · 진홍·금빛 축제 머리띠·붉은 땋은 머리 |

---

## 6. Wave 4 Locked Roster — `D:11–14 뒤틀린 방송 거리` (23 New Regular + 9 Named Uniques = 32 · Main Dungeon 100% Complete!)

### 6-1. D:11–14 New Regular Monsters — 23 Entities (`D:11` 6 · `D:12` 2 · `D:13` 11 · `D:14` 4)
- **D:11 (6종)**: `아사코코 석화 도마뱀`(basilisk · `Petrify`), `네네치 장수풍뎅이`(boulder beetle · AC 20 · `Roll`, `Blink Away`), `3D 카메라안 거인`(cyclops · `LIVE STAFF`), `보탄 SSRB 백사자`(manticore · `Throw Barbs`), `무장 데드비츠 기사`(skeletal warrior · 칼리오페 데드비츠 · AC 15), `하아차마 괴식 호러`(ugly thing)
- **D:12 (2종)**: `후레아풍 엘프 화염술사`(deep elf fire mage · 딥 엘프 패밀리 마스터 · `Pyre Arrow`, `Bolt of Fire`, `Fire Elementals`, `Blink`), `코요리 폭주 시약 슬라임`(slime creature)
- **D:13 (11종)**: `크로니 시계 전파 마도사`(arcanist · 등 황금 시계 태엽 광배 · `Bolt of Cold`, `Searing Ray`, `Vitrify`, `Haste`), `백은 규동 황소`(catoblepas · 노엘 백은 마갑 · `Petrifying Cloud`), `홀로 백은 켄타우로스 전사`(centaur warrior · 풀사이즈 · Spd 15), `KFP 불사조 화염 정령`(efreet · 키아라 KFP · `Bolt of Fire`, `Fireball`), `5색 펜라이트 히드라`(hydra · 초기 4~8두 다중 연타), `오니 한냐 부유가면`(laughing skull · 나키리 아야메 오니 한냐 · Spd 15 · `Bolt of Draining`), `펜라이트 여왕벌 멜리아이`(meliai · Spd 20 · `Smiting`, `Heal Other`), `홀로X 가면 환영마`(rakshasa · `Force Lance`, `Phantom Mirror`, `Blink`), `Live2D 글리치 변신수`(shapeshifter · `▶` 버퍼링), `제일버드 까마귀 전사`(tengu warrior · 네리사 제일버드 · 텐구 패밀리 마스터 · EV 17), `제일버드 까마귀 술사`(tengu conjurer · 텐구 패밀리 마스터 · `Battlesphere`, `Lightning Bolt`, `Force Lance`)
- **D:14 (4종)**: `시오코 마녀모자 요괴`(boggart · 무라사키 시온 시오코 · `Shadow Creatures`, `Invisibility`, `Blink`), `키류카이 황금 화염룡`(fire dragon · HP 90 · `Fire Breath`), `설야월 만년설 빙령`(freezing wraith · 유키하나 라미), `혜성 별빛 홀로그램`(simulacrum · 호시마치 스이세이)

### 6-2. D:12–14 Named Uniques — 9 Iconic Namuwiki Uniques (홀로 풀코스튬 강화)
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth (Wt) | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **화염 군주 아즈라엘** *(Azrael)* | `MONS_AZRAEL` | `D:12–15` (10) | 11 | `88` | `10 / 5` | `Bolt of Fire`, `Fireball`, `Hurl Damnation`, `Call Down Damnation` · **키아라 KFP 불사조 모자·민트아쿠아 깃털** |
| 2 | **악마 기사 프란시스** *(Frances)* | `MONS_FRANCES` | `D:12–14` (10) | 14 | `133` | `0 / 10` | `Throw Icicle`, `Iron Shot`, `Summon Demon`, `Haste` · **토와 비비 뿔 모자·연보라 헤어·악마검** |
| 3 | **대지 술사 요르그룬** *(Jorgrun)* | `MONS_JORGRUN` | `D:12–15` (10) | 15 | `120` | `2 / 15` | `LRD`, `Grasping Roots`, `Iron Shot`, `Petrify`, `Dig` · **비쥬 자수정 크리스탈 왕관·어깨 결정** |
| 4 | **변이 마녀 키르케** *(Kirke)* | `MONS_KIRKE` | `D:12–15` (10) | 16 | `112` | `0 / 10` | `Porkalator`, `Slow`, `Monstrous Menagerie`, `Invisibility` · **하아차마 빨간 리본·분홍 하아톤 돼지 구슬** |
| 5 | **화독 궁수 네소스** *(Nessos)* | `MONS_NESSOS` | `D:12–15` (10) | 9 | `72` | `4 / 8` | Spd 15 · `Blink Range`, `Haste` · **라플러스 대형 검은 뿔·HoloX 보라 마갑·화독 복합궁** |
| 6 | **광폭 전사 루퍼트** *(Rupert)* | `MONS_RUPERT` | `D:12–15` (10) | 16 | `120` | `0 / 10` | `Paralyse`, `Confuse`, `Berserker Rage` · **코로네 DOOG 노랑·빨강 머리띠·복싱 글러브** |
| 7 | **봉술 달인 아그네스** *(Agnes)* | `MONS_AGNES` | `D:14–15` (10) | 11 | `99` | `0 / 20` | Spd 18 · **세실리아 에메랄드 헤어·황금 태엽·시안 쌍날 라자탕** |
| 8 | **차원 마도사 루이즈** *(Louise)* | `MONS_LOUISE` | `D:14–15` (10) | 13 | `104` | `0 / 10` | `Stone Arrow`, `Lightning Bolt`, `Banishment`, `Blink` · **이나 황금 헤일로·AO-chan 심연 로브** |
| 9 | **청금석 석상 록산느** *(Roxanne)* | `MONS_ROXANNE` | `D:14–15` (10) | 14 | `182` | `20 / 0` | `Bolt of Magma`, `Iron Shot`, `Lehudib's Crystal Spear`, `Blink Other Close` · **스이세이 황금 별 장식·푸른 혜성 석상** |

---

## 7. Wave 5 Locked Roster — `Lair 1–5F 방송 지하무대` (21 New Regular · Lair Pool 35/35 + 20 Uniques 100% Complete!)

### 7-1. Lair:1–5 New Regular Monsters — 21 Entities *(Reuses 14 Regulars + 20 Uniques already sprited in W1–W4)*
- **초반 `Lair:1+` (8종)**: `광섬유 블랙 맘바`(black mamba · Spd 18 · EV 15 · Poison Bite 20), `설야월 빙결 드레이크`(rime drake · rC+ · `Flash Freeze`), `미오파 늑대`(wolf · 오오카미 미오 · Spd 17 · SeeInvis), `글리치 점멸 청개구리`(blink frog · EV 16 · 타격 시 자가 점멸 + `Blink`), `아카스파 독두꺼비`(cane toad · rPois+ · Poison Sting 26), `벨즈 카오스 화염쥐`(hell rat · Drain Bite 20), `광폭 다이후쿠 백곰`(polar bear · 라미 다이후쿠 `hBP04-101` · rC+ · `Berserker Rage`), `제일버드 흉조 까마귀`(raven · 네리사 야생 까마귀 · Spd 20 · `Ill Omen`)
- **중층 `Lair:1–2+` (6종)**: `명계 데드비츠 야크`(death yak · 칼리오페 데드비츠 · Herd · HD 14 · HP 77 · Gore 30), `우퍼 스피커 코끼리`(elephant · 코끼리 패밀리 마스터 · HP 67.5 · Trample 20), `아키로제 변이 가시장미 오클롭`(oklob plant · 아키 로젠탈 · 고정 · rCorr+++ · `Spit Acid`), `버퍼링 둔화 달팽이`(torpor snail · Spd 7 · Torpor Aura), `불사조 화염 린드부름`(lindwurm · 키아라 날개 없는 화염룡 · `Fire Breath`), `구라 하늘상어`(skyshark · 가우르 구라 · 비행 · HP 75 · Bloodzerk Bite 20)
- **심층 `Lair:3+` (3종)**: `황금뿔 자장가 수면양`(dream sheep · 황금 나선 뿔 · Herd · `Dream Dust`), `해적 불꽃 대게`(fire crab · 호쇼 마린 · rF+++ · `Flaming Cloud`), `비쥬 자수정 지진거북`(mountainshell · 코세키 비쥬 · 원거리 방벽 Warded · `Landbreaker`)
- **최심부 / OOD `Lair:5` (4종)**: `수몰 배수구 악어`(alligator · 기습 · Drag Bite 27), `트러스 케이블 아나콘다`(anaconda · Spd 18 · EV 16 · Constrict Crush), `황금 아레나 다이어 코끼리`(dire elephant · 코끼리 마스터 계승 · HD 15 · HP 112.5 · AC 13 · Trample 40), `하아차마 타란툴라 거미`(wolf spider · 하아차마 빨간 리본 · Spd 15 · Poison Bite)

---

## 8. Wave 6 Locked Roster — `홀로그라 상점가 (Orc + Elf · 1–3F)` (28 New Regular + 4 Iconic Uniques = 32 · Orc 17/17 + Elf 22/22 100% Complete!)

### 8-1. 1–2F 홀로그라 상점가 (`Orcish Mines`) — 10 New Regulars *(Reuses 7 Regulars + Orc Uniques from W1–W4)*
- **오크 패밀리 4종** (`orc_warrior`/`orc_priest`/`orc_wizard` 마스터 1:1 통일): `루나 기사단 오크`(orc knight · HD 9 · `Battlecry`), `야고 성화 대사제 오크`(orc high priest · Orc+Elf · `Pain/Smiting/Summon Demon`), `가챠 폭사 마도사 오크`(orc sorcerer · Orc+Elf · `Fire/Drain/Summon Demon`), `홀로페스 대군주 오크`(orc warlord · HD 15 · HP 112.5 · `Battlecry`)
- **상점가 야수·폭파·거인 6종**: `버바 탐정견 와르그`(warg · AC 9 · Spd 15 · rPois+), `범고래 가면 흑요석 박쥐`(obsidian bat · 클로에 가면 · 비행 · Spd 30 · AC 13 · `Hell Hunt` 지옥 야수 소환 물기), `페코라 당근폭탄 코볼트`(kobold blastminer · 코볼트 마스터 · `Bombard`), `로보코 배터리 마도 오우거`(ogre mage · 오우거 마스터 · `Magma/Haste Other/Paralyse`), `쌍둥이 뿔 바위거인 에틴`(ettin · 좌 시안/우 핑크 뿔 · AC 9 · Hit 40×2), `카나타 50kg 악력 돌거인`(stone giant · HD 16 · HP 88 · AC 12 · Hit 45)

### 8-2. 3F 홀로그라 소품 전당 (`Elven Halls`) — 18 New Regulars *(Reuses `deep_elf_fire_mage` & `shapeshifter` from W4)*
- **소품 전당 딥엘프 수호단 11종** *(전원 W4 `후레아풍 엘프 화염술사` 마스터 1:1 통일)*: `코보 우산 바람술사 엘프`(deep elf zephyrmancer · `Lightning/Blink`), `엘리자베스 파란불꽃 엘프 기사`(deep elf knight · `Icicle/Force Lance/Haste`), `루이 매깃털 엘프 궁수`(deep elf archer · `Slow/Confuse/Deflect`), `아메 회중시계 차원술사 엘프`(deep elf sorcerer · `Corrosive/Banishment/Haste`), `지지 건틀릿 파괴술사 엘프`(deep elf annihilator · `Lightning/Poison Arrow/Iron Shot`), `초코 악마술사 엘프`(deep elf demonologist · `Summon Greater Demon`), `AZKi 디바 대사제 엘프`(deep elf high priest · `Prayer/Damnation`), `레이네 공작부채 원소술사 엘프`(deep elf elementalist · `Hoarfrost/Fireball/LRD`), `올리 붕대 사령술사 엘프`(deep elf death mage · HD 17 · `Drain/Lost Souls`), `이로하 닌자 검성 엘프`(deep elf blademaster · Elf:3 · EV 25 · Spd 15), `무메이 올빼미 명궁 엘프`(deep elf master archer · Elf:3 · HD 15)
- **3F 소품 · 4원소 · 변신수 7종**: `춤추는 아냐 크리스검`(dancing weapon · 비행 · EV 20 · Hit 30), `에비후라이온 불꽃 정령`(fire elemental · rF+++ · Pure Fire), `라미 워터 성수 정령`(water elemental · Flood Engulf 22), `코보 폭우 강풍 정령`(air elemental · 비행 · Spd 25 · `Stunning Burst`), `비부 자수정 대지 정령`(earth elemental · AC 14 · Hit 36), `후레아×라미 열냉 발전기`(thermic dynamo · 비행 · `Rebounding Blaze/Chill`), `이오피 외계물감 광채 변신수`(glowing shapeshifter · W4 변신수 마스터 · HD 10)

### 8-3. Orc + Elf 간판 네임드 4인 *(나무위키 공식명 + 홀로 풀코스튬)*
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Branch | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **야고 성광 대군주 세인트 로카** *(Saint Roka)* | `MONS_SAINT_ROKA` | `Orc:$` | 18 | `198` | `3 / 10` | `GOD_BEOGH` · `Battlecry`, `Smiting` · **오크 마스터 + 황금 YAGOO 성광 후광·`▶` 성전 대도끼** |
| 2 | **오오조라 경찰 기사 도널드** *(Donald)* | `MONS_DONALD` | `Orc:$, Elf` | 14 | `84` | `3 / 10` | `Might`, `Haste` · **스바루 오오조라 경찰모 + `O.P.D.` 시안 카이트 실드 + 브로드소드** |
| 3 | **카엘라 대장간 드워프 위글라프** *(Wiglaf)* | `MONS_WIGLAF` | `Elf` | 15 | `157` | `4 / 7` | `Might`, `Hellfire Mortar` · **카엘라 선글라스·황금 챙모자(조셉 연계) + 용암 모루망치** |
| 4 | **무나 월식 검무 지휘자 제나타** *(Zenata)* | `MONS_ZENATA` | `Elf` | 15 | `180` | `10 / 10` | `Resonance Strike`, `Sheza's Dance` · **무나 보라·황금 초승달 드레스 + 등 뒤 춤추는 초승달 검날 2자루** |

---

## 9. Wave 7-A Locked Roster — `호쇼 난파 해변 (Shoals · 1–3F)` (18 New Regular + 2 Shoals-Exclusive Uniques = 20 · Shoals 22/22 + Water 100% Complete!)

### 9-1. Shoals New Regular Monsters — 18 Entities *(Reuses 5 Regulars + S-Branch Uniques from W1–W5)*
- **인어 패밀리 6종** (`merfolk.png` 마스터 1:1 통일 · 원본 3/4 왼쪽 질주): `호쇼 선원 인어`(merfolk · HD 10 · HP 55), `호쇼 창병 인어`(merfolk impaler · EV 18 · 장대 삼지창), `호쇼 작살수 인어`(merfolk javelineer · HD 13 · 투척 작살), `우미세아 세이렌 인어`(merfolk siren · `Siren Song`), `심해 파도술사 인어`(merfolk aquamancer · `Primal Wave/Steam Ball/Throw Icicle/Blink`), `대항해 아바타 인어`(merfolk avatar · `Avatar Song`)
- **파운·거북 패밀리 4종** (`faun.png` · `snapping_turtle.png` 마스터 1:1 통일): `황금 양뿔 해변 파운`(faun · `Corona/Strip Willpower`), `호쇼 연회장 양뿔 사티로스`(satyr · `Battlecry/Cause Fear/Sleep`), `난파선 보물상자 늑대거북`(snapping turtle · AC 16 · Reach Bite 35), `호쇼 함포 중장 악어거북`(alligator snapping turtle · HD 16 · HP 144 · AC 19 · Reach Bite 50)
- **해변·심해 괴수 8종**: `아쿠아 메이드 파도 정령`(water nymph · Drown Touch + `Waterstrike`), `호쇼 해적 앵무새 하피`(harpy · 비행 · Spd 25 · Claw 19+14), `해적 돛날개 폭풍 비룡`(wind drake · 비행 · `Wind Blast/Airstrike/Deflect Missiles`), `세일러 줄무늬 바다뱀`(sea snake · EV 15 · Strong Poison Bite 24), `고압 마이크선 전기뱀장어`(electric eel · 수중 전용 · D:5–16/Lair/Snake 수역 · rElec+++ · `Electrical Bolt`), `네온 아쿠아 심해 해파리`(formless jellyfish · HP 120 · rCorr+++ · `Blink Close` + Minipara Sting + Constrict), `라오라 갓아이즈 해변 스핑크스`(sphinx marauder · 비행 · `Confuse/Vex` + Airstrike Pounce), `심해 대왕 문어 크라켄`(kraken · 심해 · HP 208 · AC 20 · `Create Tentacles/Ink Cloud` + Bite 50)

### 9-2. Shoals 전용 네임드 2인 *(나무위키 공식명 + 홀로 풀코스튬)*
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **호쇼 포병거인 폴리페모스** *(Polyphemus)* | `MONS_POLYPHEMUS` | `Shoals:2–4` | 16 | `152` | `10 / 3` | `Throw Ally` · Hit 45+30 · **호쇼 마린 진홍 선장 망토·황금 견장·외눈 황동 망원경 렌즈·닻 벨트** |
| 2 | **심해 해적여왕 일수이브** *(Ilsuiw)* | `MONS_ILSUIW` | `Shoals:2–3` | 16 | `152` | `5 / 18` | `Throw Icicle`, `Water Elementals`, `Call Tide`, `Invisibility`, `Blink` · **인어 마스터 + 마린 삼각모 왕관·보라 해적여왕 예복** |

---

## 10. Wave 7-B Locked Roster — `수몰 신사 (Swamp · 1–3F)` (21 New Regular + 3 Swamp/S-Branch Uniques = 24 · Swamp 23/23 + Water 100% Complete!)

### 10-1. Swamp New Regular Monsters — 21 Entities *(Reuses 3 Regulars [`vampire_mosquito`, `hydra`, `alligator`] + S-Branch Uniques from W3–W5)*
- **스프리건 패밀리 4종** (`spriggan_druid.png` 마스터 1:1 통일 · `energy.move: 6`): `사쿠라 무녀 스프리건 드루이드`(spriggan druid · `Stone Arrow/Druid's Call/Awaken Forest/Minor Healing`), `말벌 기수 신사 스프리건`(spriggan rider · 비행 · Hit 27 · `rPois-`), `뇌신 부적 바람술사 스프리건`(spriggan air mage · OOD 5–7/볼트 · 비행 · EV 20 · `Lightning Bolt/Airstrike/Deflect Missiles`), `마츠리 폭주 스프리건 광전사`(spriggan berserker · OOD 5–7/볼트 · `GOD_TROG` · `Brothers in Arms/Berserker Rage/Trog's Hand`)
- **늪 비룡 · 늪룡 3종** (`swamp_drake.png` 마스터 1:1 통일): `이끼 등불 늪지 비룡`(swamp drake · 비행 · `Noxious Cloud`), `황천 시든벚꽃 사령 비룡`(death drake · OOD 5–7/볼트 · 비행 · Spd 13 · `rMiasma+` · `Miasma Breath`), `수몰 도리이 고목 늪룡`(swamp dragon · 비행 · `Poisonous Cloud` + Bite/Claw/Trample)
- **망령 · 영혼 · 마녀 5종**: `수몰 신사 팽창 망령`(bloated husk · Spd 14 · 광역 충격파 자폭), `수몰 고분 이끼 시체`(bog body · Cold Touch 20 · `Bolt of Cold/Slow`), `황천 주홍 구울`(ghoul · OOD 5–7/볼트 · HP 147 · Claw 30×2), `신사 여우불 도깨비불`(will-o'-the-wisp · 비행 · `rF++` · `Marshlight/Blink`), `수몰 까마귀발 무녀 마녀`(fenstrider witch · Spd 13 · `Paralyse/Agonising Touch/Hurl Sludge`)
- **신목 · 숲정령 3종**: `파우나 벚꽃덩굴 숲정령`(eleionoma · `Splinterspray/Woodweal`), `진홍 벚꽃가시 덩굴괴물`(thorn hunter · `Thorn Volley/Wall of Brambles`), `수몰 신사 신목 맹그로브`(shambling mangrove · AC 13 · Hit 41 · `Grasping Roots`)
- **늪지 괴수 · 수역 스폰 6종**: `아카스파 붉은 황소개구리`(goliath frog · EV 16 · Reach Tongue 27), `수몰 신사 백옥 유령게`(ghost crab · Drain Bite/Claw · `Spectral Cloud`), `수몰 연못 도깨비 물개`(bunyip · Spd 15 · `Warning Cry` + Claw 40×3 [`attack: 45`]), `주홍 제단 흡혈 대거머리`(tyrant leech · 육상·수역 · Vampiric Bite 35), `수몰 배수구 작살 늪지렁이`(swamp worm · 수역 스폰 · 양서 · `Harpoon Shot` + Bite 26), `수몰 금기 촉수괴수`(tentacled monstrosity · Swamp:1–4 희귀 / OOD 5–7 · HD 23 · HP 126.5 · 3연타 촉수 + Constrict)

### 10-2. Swamp / S-Branch 네임드 3인 *(나무위키 공식명 + 홀로 풀코스튬)*
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **수몰 요괴 믈리오글로틀** *(Mlioglotl)* | `MONS_MLIOGLOTL` | `Swamp:1–4` (S분기) | 15 | `140` | `10 / 5` | `GOD_LUGONU` · `Might`, `Cause Fear`, `Corrupt Locale` · Trample 25 · **보라·주홍 신사 요괴 갑주·이마 황금 외눈** |
| 2 | **주홍 신사 수호사 아이줄** *(Aizul)* | `MONS_AIZUL` | `Swamp:1–4` (S분기·Elf·Vaults:1–2) | 14 | `140` | `8 / 18` | Spd 15 · `Venom Bolt`, `Poison Arrow`, `Sleep` · **수몰 신사 주홍·황금 코브라 후드·순백 시메나와 목걸이** |
| 3 | **백사 신룡 선녀 백소정** *(Bai Suzhen)* | `MONS_BAI_SUZHEN` | `Swamp:3–4` (S분기 심층·Elf:$·Depths:1–2·Vaults:2+) | 20 | `205` | `14 / 8` | `rElec+++` · `Summon Hydra` (위기 시 폭풍룡 각성) · **순백·벚꽃핑크·황금 신사 선녀 예복·청룡 두상** |

---

## 11. Wave 7-C Locked Roster — `페코랜드 지하 요새 (Snake · 1–3F)` (13 New Regular + 3 Snake/S-Branch Uniques = 16 · Snake 14/14 Land + 2/2 Water + 4/4 Lava 100% Complete!)

### 11-1. Snake Pit New Regular Monsters — 13 Entities *(Reuses `anaconda` & `black_mamba` from W5 + `electric_eel` & `sea_snake` from W7-A + S-Branch Uniques)*
- **나가 패밀리 6종** (`naga.png` 이족보행 장신 토끼수인 마스터 1:1 통일 · `energy.move: 14`): `페코랜드 위병 나가`(naga · `Spit Poison` + Constrict), `페코랜드 철갑 나가 전사`(naga warrior · HP 75 · `Spit Poison/Battlecry`), `당근비술 나가 마도사`(naga mage · `Venom Bolt/Concentrate Venom/Haste`), `페코랜드 의식사 나가`(naga ritualist · `Olgreb's Toxic Radiance/Virulence`), `당근화살 나가 저격수`(naga sharpshooter · `Portal Projectile`), `페코랜드 사완 대장군 나가라자`(nagaraja · 4팔 · `Poison Arrow/Dimension Anchor/Haste`)
- **샐러맨더 패밀리 3종** (`salamander.png` 이족보행 화염 토끼수인 마스터 1:1 통일 · `amphibious_lava` · `rF+++`): `화약고 용암 샐러맨더`(salamander · Fire Hit), `페코 화염 비술 샐러맨더`(salamander mystic · `Force Lance/Bolt of Magma/Haste Other`), `용광로 폭군 샐러맨더`(salamander tyrant · `Eruption/Pyroclastic Surge/Weakening Gaze`)
- **원소·수호 토끼수인 4종** *(이족보행 페코랜드 토끼수인 · 분홍 귓속 통일)*: `고압 송전 번개토끼`(shock serpent · Spd 15 · `rElec+++` · `Electrical Bolt`), `안티매직 보라 마나토끼`(mana viper · Spd 14 · Antimagic Bite 23), `페코랜드 수호 토끼방패병`(guardian serpent · Spd 15 · 코브라 문양 수호 망토 · `Venom Bolt/Slow/Blink Allies Encircle`), `용암 해자 화염토끼`(lava snake · 용암 전용 · 소형 황금 화염토끼 · EV 17 · `rF+++` · `Spit Lava`)

### 11-2. Snake / S-Branch 네임드 3인 *(나무위키 공식명 + 페코랜드 토끼종족 풀코스튬 · 분홍 귓속 통일)*
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **페코랜드 명궁 여왕 바슈니아** *(Vashnia)* | `MONS_VASHNIA` | `Snake:2–4` (전용 · wt 50) | 16 | `160` | `6 / 18` | `Spit Poison`, `Portal Projectile`, `Blink Other/Allies Away/Range` · **이족보행 토끼수인 + 페코라 하늘·순백 왕실 튜닉·분홍 귓속 토끼귀·당근 화살** |
| 2 | **지하 요새 뿔토끼 아스테리온** *(Asterion)* | `MONS_ASTERION` | `Snake:1–4` (Spider·Elf·Vaults·Depths) | 15 | `127.5` | `4 / 4` | `GOD_MAKHLEB` · `Major Destruction`, `Greater Servant of Makhleb`, `Haste` · **굽은 상아 뿔 + 순백·분홍 페코라 토끼귀 자칼로프 뿔토끼 투사·보라 제국 망토·전투도끼** |
| 3 | **전격 토끼 발명가 니콜라** *(Nikola)* | `MONS_NIKOLA` | `Snake:1–4` (S분기·Elf·Vaults·Depths) | 18 | `189` | `1 / 9` | `Lightning Bolt`, `Chain Lightning`, `Blink` · **순백 토끼종족 발명가·분홍 귓속 토끼귀·시안 고글·연구가운·보라 망토·전격 아크** |

---

## 12. Wave 7-D Locked Roster — `태엽 서커스 (Spider · 1–3F · CC × 폴카)` (18 New Regular + 2 Spider/S-Branch Uniques = 20 · Spider Nest 22/22 & 4대 S분기 100% Complete!)

### 12-1. Spider Nest New Regular Monsters — 18 Original Clockwork Doll & Circus Troupe Entities *(Reuses `boulder_beetle`, `meliai` from W4 + `wolf_spider`, `torpor_snail` from W5 + S-Branch Uniques)*
- **곡예·장난감 인형 5종** (`redback` 폴카 광대 마스터 & `jumping_spider` CC 도자기 인형 마스터): `독침 깜짝상자 삐에로`(redback · Spd 15), `에메랄드 용수철 곡예인형`(jumping spider · `Blink Close/Range`), `광대 방울 댄서 인형`(tarantella · 혼란), `저글링 오브 광대`(orb spider · `IOOD`), `태엽 수리공 도자기 인형`(culicivora · `Heal Other`)
- **인형극단 · 중장갑 오토마톤 7종**: `황금 실타래 마리오네트 인형사`(entropy weaver · 4팔 · `Entropic Weave`), `에메랄드 오르골 발레리나`(jorogumo · `Bolt of Draining/Ensnare`), `외발자전거 철갑 광대인형`(demonic crawler · AC 10), `과부하 네온 동력로 인형`(radroach · AC 13 · `Irradiate`), `백자 태엽 호두까기 병정`(pharaoh ant · Spd 14 · 언데드), `강철 톱니바퀴 회전인형`(steelbarb worm · AC 11), `서커스 천막 마트료시카 여왕`(broodmother · HP 140 · `Summon Spiders`)
- **비행 태엽 무대인형 4종 (`FLY`) + 중장갑/고속 병기 2종**: `광란의 태엽 날개 삐에로`(moth of wrath · `Berserk Other`), `자수정 유령 마리오네트`(ghost moth · 투명 · `Antimagic Gaze`), `스포트라이트 프리즘 요정`(sun moth · `Pyre Arrow`), `초고압 태엽 다트 요정`(spark wasp · Spd 15 · `Blinkbolt`), `황동 제국 태엽 거신병`(emperor scorpion · HP 109 · AC 18), `태엽 폭주 팽이광대`(death scarab · OOD 5–7 · Spd 30)

### 12-2. Spider / S-Branch 네임드 2인 *(나무위키 공식명 + CC × 폴카 풀코스튬)*
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **태엽 마도인형사 자크릭시스** *(Xak'krixis)* | `MONS_XAKKRIXIS` | `Spider:2–4` (전용 · wt 40) | 17 | `165` | `3 / 10` | `Venom Bolt`, `Ignite Poison` · **CC 에메랄드·황금 수석 단복·대형 황동 태엽 열쇠·독성 오르골 마법서** |
| 2 | **환영 서커스 대단장 마라** *(Mara)* | `MONS_MARA` | `Spider:3–4` (S분기·Elf:$·Vaults:2+·Depths) | 18 | `144` | `10 / 14` | `Bolt of Fire`, `Fake Mara Summon` · **폴카 크림슨·순백·황금 4팔 서커스 대단장·광대 왕관·화염 지휘봉** |

---

## 13. Wave 8 Locked Roster — `코요리의 비밀 연구소 (Slime Pits · 1–3F · 하쿠이 코요리)` (16 New Regular + 2 Bosses/Uniques = 18 · Slime Pits 100% Complete!)

### 13-1. Slime Pits New Regular Monsters — 16 Koyori Mayonnaise Slimes & holoX Drones *(Reuses `slime_creature` from W4, `formless_jellyfish` from W7-A & `donald` from W6)*
- **마요네즈 슬라임 9종 (`GROUND` · 원작 슬라임 실루엣 + 머리 빨간 뚜껑 마요네즈 통 + 크림 마요 소용돌이 혼합)**: `마요 거대 아메바`(colossal amoeba · HP 140 · Engulf Drag), `마요 변형 점액`(morphogenic ooze · EV 23 · Slimify), `마요 포자 플라스모디움`(creeping plasmodium · AC 17 · `Launch Sporangium`), `와사비 마요 산성 블롭`(acid blob · HD 18 · `Spit Acid`), `프로즌 마요 아주르 젤리`(azure jelly · 4연타 냉기 · rC+ rF-), `암석 마요 록슬라임`(rockslime · AC 27 · Trample 50 · rF++), `암흑 마요 보이드 우즈`(void ooze · Dim + Flood Engulf), `별빛 마요 스타 젤리`(star jelly · 전 원소 내성 · Antimagic Engulf), `마요 슬라임드라`(slymdra · 0.34.1 신규 다두 산성 히드라)
- **holoX 비행 감시드론 · 배양 두뇌 7종 (`FLY`)**: `코요리 변이 스캐너 드론`(shining eye · `Mutagenic Gaze`), `황금 마요 플래시 드론`(golden eye · EV 20 · `Confusion Gaze`/`Blink`), `holoX 중장갑 레이저 드론`(eye of devastation · AC 16 · `Bolt of Devastation`), `다안 중앙 감시코어`(great orb of eyes · Bite 20 · `Vitrify/Mindburst/Polymorph/Confuse`), `배양 캡슐 초능력 두뇌`(glowing orange brain · `Cause Fear/Shadow Creatures/Mass Confusion`), `프리즘 현미경 렌즈 드론`(glass eye · `Vitrifying Gaze`), `보라 진공 흡입 드론`(eye of draining · `Draining Gaze`)

### 13-2. Slime Pits 최종 보스 & 전용 네임드 2종
| # | HoloCrawl Name | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Role · Spells · Hololive Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **로열 마요 젤리** *(The Royal Jelly)* | `MONS_ROYAL_JELLY` | `Slime:$` (최심부 고정) | 21 | `231` | `8 / 4` | 피격 시 마요 슬라임 분열 소환 · 강산 50+30 연타 · **원작 로열 젤리 거대 황금 실루엣 + 황금 왕관·코요리 핑크 리본 + 빨간 뚜껑 마요네즈 통·크림 마요 소용돌이** |
| 2 | **용해 마요 디솔루션** *(Dissolution)* | `MONS_DISSOLUTION` | `Slime:2–5` (전용 네임드) | 16 | `176` | `10 / 1` | `Summon Eyeballs` · 강산 50+30 연타 · **원작 디솔루션 진홍·보라 용해 실루엣 + 머리 마요네즈 통 + 크림 마요·강산 흘러내림** |

---

## 14. Wave 9-A Locked Roster — `백귀성 (Hyakki Castle · Vaults · 1–3F · 나키리 아야메 오니 무사군단)` (26 New Regular + 4 Iconic Uniques = 30 · Vaults 100% Complete!)

### 14-1. Vaults New Regular Monsters — 26 Hyakki Castle Oni Legion, Castle Yokai, Giants & Demon Dragons *(Reuses shared early/mid Dungeon & S-Branch monsters + uniques from W1–W8)*
- **백귀성 오니 무사단 8종 (`vault_guard` 마스터 1:1 통일 · 전원 왼쪽 시선 · 30–31px 풀 키)**: `백귀성 오니 창병`(vault guard · 마스터), `백귀성 경보 오니`(vault sentinel · `Warning Cry/Sentinel's Mark`), `천수각 흑칠 오니 대장`(vault warden · 쌍도 · `Seal Doors/Lock Doors`), `백귀 여우불 음양사`(ironbound convoker · `Word of Recall/Might Other`), `주홍 방패 호위무사`(ironbound preserver · `Injury Bond/Minor Healing`), `시라누이 빙결 술사`(ironbound frostheart · `Creeping Frost`), `뇌신 북 오니거인`(ironbound thunderhulk · 어깨 양옆 에넬 흰 뇌신북 · `Call Down Lightning/Blink Range`), `카라쿠리 공병 오니`(ironbound mechanist · `Phalanx Beetle/All-Purpose Tempering`)
- **야크타우르 기마궁수 2종 (`yaktaur` 마스터)**: `백귀야행 오니 기마궁수`(yaktaur · HD 8), `백귀야행 오니 중궁수 대장`(yaktaur captain · HD 14 · HP 77)
- **성채 요괴 · 석상 · 무기고 6종**: `빙의 주홍 오니갑옷`(polterguardian · 부유 · `Force Lance`), `백귀성 아훔 인왕석상`(peacekeeper · 31×31 풀 체격 상아석 아훔 인왕상 · AC 20 · `Throw Barbs/Battlecry`), `백귀 황금 코마이누`(guardian sphinx · 착지 · `Confuse/Slow/Paralyse`), `귀와 오니기와 석상`(war gargoyle · 부유 · AC 25 · `Metal Splinters`), `부유 라세츠 검무기고`(undying armoury · 부유 · `Bestow Arms/Flashing Balestra`), `봉인 주홍 가마괴수`(crawling flesh cage · AC 16)
- **오니 거인 · 트롤 · 텐구 정예 5종 (`fire_giant` 마스터 · 전원 31px 풀 키 착지)**: `카르마 적귀 거인`(fire giant · `Bolt of Fire/Fireball`), `시라누이 청귀 거인`(frost giant · `Bolt of Cold`), `천수각 뇌신 오니 거신`(titan · 어깨 양옆 에넬 흰 뇌신북 · `Lightning Bolt/Minor Healing/Airstrike`), `석축 대지 트롤술사`(deep troll earth mage · `LRD/Dig`), `백귀 텐구 검호`(tengu reaver · 27×31 착지 · `Venom/Fire/Cold Bolt`)
- **5대 귀신룡 (`iron_dragon` 마스터 1:1 크기 통일 · 전원 30–31px 착지)**: `아수라 흑철 귀신룡`(iron dragon · 마스터 · AC 20 · `Metal Splinters`), `흑야 귀신룡`(shadow dragon · `Bolt of Draining`), `뇌운 귀신룡`(storm dragon · `Lightning Bolt`), `황금 쇼군 귀신룡`(golden dragon · `Fire/Cold/Poison Cloud`), `은빛 수은 요룡`(quicksilver dragon · `Quicksilver Bolt`)

### 14-2. Vaults 상징 네임드 4인 *(나무위키 공식명 · 전원 왼쪽 시선 · 풀 31px 착지)*
| # | HoloCrawl Name (나무위키 공식명) | DCSS `0.34.1` Enum | Depth | HD | Avg HP | AC / EV | Signature Role · Spells · Hyakki Castle Motif |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| 1 | **홍련 쌍검희 마저리** *(Margery)* | `MONS_MARGERY` | `Vaults:2–3` | 22 | `165` | `0 / 10` | `Bolt of Fire`, `Fireball` · **양손 홍련 화염 쌍검 + 백발 하카마 전국시대 여검희** |
| 2 | **백의 침묵 천사 멘나스** *(Mennas)* | `MONS_MENNAS` | `Vaults:2–3` | 19 | `152` | `15 / 28` | `Mass Confusion`, `Silence`, `Minor Healing` · **순백 깃털 대날개 + 황금 후광·대검 백의 수호천사** |
| 3 | **천수각 홍련 고룡 엑스타후아** *(Xtahua)* | `MONS_XTAHUA` | `Vaults:2–3` | 20 | `235` | `18 / 7` | `Searing Breath`, `Paralyse` · **흑철 귀신룡 마스터 1:1 풀사이즈 홍련·황금 고룡** |
| 4 | **백귀 대텐구 소조보** *(Sojobo)* | `MONS_SOJOBO` | `Vaults:2–3` | 20 | `150` | `2 / 22` | `Wind Blast`, `Lightning Bolt`, `Airstrike` · **백발·홍금 쇼군 하오리·붉은 텐구 부채 31px 대텐구 쇼군** |

---

## 15. Wave 9-B Locked Roster — `이나의 고대 심연 (Ina's Ancient Abyss · 1–3F · 니노마에 이나니스 B안)` (29 Abyss-Native Regulars & Guardians · Abyss Native Pool 100% Complete!)

### 15-1. Abyss New Native Monsters — 29 Ina AO-chan, Ink Tentacle, Golden Halo & Starlight Entities *(4-Tone Volumetric Mid-Tone Pixel Shading · Centered Floaters · Grounded Guardians)*
- **핵심 심연 공포 9종 (`abyss_horror`)**: `금기 헤일로 성좌체`(wretched star · 정중앙 부유 `y=2..29` · 5각 성좌 + 보라·금 빨판 문어다리 4개 · `Force Lance/Corrupting Pulse`), `고대 먹물 심연촉수수`(tentacled starspawn · 4톤 촉수 마스터 · `Create Tentacles`), `군집 성좌 먹물덩어리`(starcursed mass · HP 150 · 5톤 성운 잉크), `광란 먹물 덩굴수`(thrashing horror · `Might`), `그림자 잉크 지뢰`(lurking horror · 정중앙 부유 18색 구체 6안), `고대 심연 포자구름`(ancient zyme · 마젠타 키 · 정중앙 부유), `황금 성좌 거신게`(apocalypse crab · 3분할 입체 진주·청동금 갑각/집게 · `Chaos Breath`), `차원 잉크 소용돌이`(spatial maelstrom · 5톤 우주 잉크 와류), `성좌 프리즘 거울체`(screaming refraction · `Injury Mirror/LRD`)
- **심연 서기관 · 변이체 · 요수 9종 (`abyss_spawn`)**: `성좌 결속사`(worldbinder · 5톤 은빛 성좌 소용돌이 + 촉수손 · `Forceful Invitation`), `AO-chan 심연 서기관`(occultist · 펼쳐진 AO-chan 금서 · `Fireball/Poison Arrow/Invisibility`), `소형 먹물 심연변이체`(abomination small · HD 6), `대형 먹물 심연변이체`(abomination large · 직립 31×28 · 황금 족쇄·문어촉수), `다색 팔레트 혼돈수`(chaos spawn · 5톤 진홍·금 입체 외눈), `거대 잉크 변이괴`(very ugly thing · HD 18 · HP 99), `심연 먹물 뇌충`(brain worm · `Brain Bite`), `눈물 잉크 해골`(weeping skull · 5톤 사파이어·빙백 입체 해골 + 깨진 황금 헤일로 · `Mourning Wail`), `전격 성좌 라이주`(raiju · 5톤 청백 전격 늑대 + 황금 헤일로 목걸이 · `Blinkbolt`)
- **4대 걷는 AO-chan 금서 (`abyss_tome` · `divine_tome` 마스터 `25×31 sc=1.00` 1:1 비율 통일)**: `성광 AO-chan 금서`(divine tome · 마스터), `빙결 AO-chan 금서`(frostbound tome), `대지 AO-chan 금서`(earthen tome · HD 27 · AC 20), `수정 AO-chan 금서`(crystal tome · AC 15) — 전원 `Conjure Living Spells`
- **최심부 중장갑 · 수호자 7종 (`abyss_guardian`)**: `자수정 성좌 골렘`(crystal guardian · 31×31 5톤 절삭 수정 골렘 · AC 20 · `Crystallising Shot`), `수정 가시 성좌수`(crystal echidna · 마젠타 키 · `Crystallising Shot/Throw Barbs`), `은빛 잉크 정령`(quicksilver elemental · EV 20 · `Quicksilver Bolt`), `고대 비석 나르군`(nargun · AC 25 · `Petrify`), `심연 틈새 아귀`(putrid mouth · 정중앙 부유 · `Miasma Breath/Warning Cry`), `성좌 진주룡`(pearl dragon · W9-A `iron_dragon` 자 기반 착지 31px · `Holy Breath`), `타락 황금 헤일로 사도`(profane servitor · W9-A `mennas` 자 기반 착지 31px · HP 153 · EV 20)

---

## 16. Engine Integration Notes (For M3 `0.34.1` Native Merge)
1. **Direct Tile Replacement (`rltiles/dc-mon.txt`)**: All 340 PNGs (W1 26 + W2 46 + W3 26 + W4 32 + W5 21 + W6 32 + W7-A 20 + W7-B 24 + W7-C 16 + W7-D 20 + W8 18 + W9-A 30 + W9-B 29 — 100% of Main Dungeon `D:1–14`, `Lair 1–5F`, `Orcish Mines`, `Elven Halls`, ALL 4 S-Branches `Shoals`, `Swamp`, `Snake Pit`, `Spider Nest`, `Slime Pits`, `Vaults`, and `Abyss` native pools) are `32×32` Pure-1× RGBA matching `TILEP_MONS_*` directly with zero tile-size patching.
2. **Name & Flavor Localization (`dat/mons/*.yaml`, `dat/database/monspeak.txt`)**: Keep internal `MONS_*` enums unchanged for 100% save/vault/spell compatibility; localize display names, descriptions, and unique speech lines into Korean/English HoloCrawl lore.
3. **Unique God Binding (`mon-data.h`)**: `MONS_CRAZY_YIUF` binds `GOD_XOM → holo:polka`; `MONS_GRINDER` / `MONS_ASTERION` (`GOD_MAKHLEB`), `MONS_CASSANDRA` (`GOD_ASHENZARI`), `MONS_SAINT_ROKA` / `MONS_ORC_HIGH_PRIEST` (`GOD_BEOGH`), `MONS_SPRIGGAN_BERSERKER` (`GOD_TROG`), and `MONS_MLIOGLOTL` (`GOD_LUGONU`) preserve upstream god bindings until their 22-god equivalents are finalized in M3.
