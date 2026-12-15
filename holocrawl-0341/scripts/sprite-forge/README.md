# HoloCrawl 영구 도트 파이프라인 (Neon 추리 + Astra 도트 + `agent-sprite-forge`)

본 폴더는 [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge) (MIT License)의 `pixel_look.py` · `forge_pixelgrid.py` · `SKILL.md` · `pixel-looks.md`를 HoloCrawl(DCSS 0.34.1 기반) 32×32 픽셀 아트 제작 흐름에 맞게 내재화한 도구 세트다.

---

## 1. 사용할 스킬 및 MCP 도구 (2026-12-04 확정 표준)

도트 작업을 재개할 때는 아래 **2개 스킬 / 도구 조합**을 기본으로 사용한다.

1. **`codex-astra` 스킬 · 6–8병렬 배치 러너 (`astra_batch.mjs`)** — *원본 3:2 16비트 도트 이미지 생성 (Astra, `gpt-6.3-astra` · Codex CLI `>= 0.177.3`)*
   - Antigravity(Neon)는 설계·추리·프롬프트 작성·`ask-cast`/`cast` 후보정·타일 핏·Canvas 연동·Playwright 검증·육안 QA를 담당한다.
   - 다수 스프라이트 일괄 생성 시 단일 MCP 서버 직렬화 병목을 피하기 위해 **`node holocrawl-0341/scripts/sprite-forge/astra_batch.mjs <jobs.json> --concurrency 7`** (`--ignore-user-config`, `-c service_tier="priority"`, `sandbox: "read-only"`, `reasoning_effort: "low"`) 또는 `codex-astra` MCP의 `codex_exec_batch`를 사용한다(실측 13장 72.7초 · 장당 5.6초).
   - **다른 PC에서 작업 시**: `codex-astra` 플러그인이나 로컬 Codex CLI(`codex.exe`) 로그인 상태면 동일하게 `astra_batch.mjs` / `codex_exec_batch` 사용 가능.
2. **내재화 `agent-sprite-forge` 스킬 (`holocrawl-0341/scripts/sprite-forge/SKILL.md`, `pixel_look.py`)** — *1× DCSS 픽셀 격자 스냅·크로마키 정제·외곽선 닫기*
   - 반드시 먼저 `holocrawl-0341/scripts/sprite-forge/SKILL.md`와 본 문서를 참고해 `ask-cast` → 이미지 생성 → `cast` 순서로 처리한다.
   - **공통 픽셀 자(`--master`)**: `holocrawl-0341/engine/upstream/crawl-ref/source/rltiles/dngn/statues/statue_angel.png` (`31×31`). 모든 구역·고정지형 스프라이트의 픽셀 밀도와 1px 어두운 외곽선 두께를 통일한다.

---

## 2. 영구 풀-포지(`Full Sprite-Forge`) 분업 & 바닥 기준

1. **생 `<canvas>` 코드 도트 (`art.js`) — 반복 바닥·구조 코핑·D-1 문·16비트 베이어 광원 전용**
   - **차분한 대형 판석 바닥 (`32×32` + 병합 `64×32` 또는 무광 `64×64` 슬래브)**: 14~16px 자잘한 격자 분할, 밝은 모눈 테두리, 1~2px 밝은 잡티 점을 금지한다. 4종 저대비 넓은 표면 워시 × 90° 회전 4방향 = 16종을 좌표 해시로 섞고, 회전 **이후**에 통일된 좌상단 베벨과 연한 줄눈을 얹으며 약 48% 확률로 가로 `64×32` 대형 판석으로 병합한다. 벽면과 맞닿는 바닥에는 북/서 6px AO 그림자를 깔고, 소품 하단에는 픽셀 실측 2단 접촉 그림자로 밀착 접지한다.
   - **인공 구역 네모 박스 전면 금지 (2026-12-10 영구 규칙)**: 열린 던전·고정지형 바닥 위에 구역 구분용 반투명 색깔 사각형, 영역 테두리 선, 노란 코너 브래킷(`stagingMark` 류) 등 인게임에 존재하지 않는 인공 네모 오버레이를 절대 그리지 않는다. 구역 구분이 필요하면 실제 벽체·바닥 재질 전환·소품 배치로만 표현한다.
   - **16비트 3단계 + 4×4 베이어 픽셀 디더링 광원 통일 (2026-12-12 영구 규칙 · `preview/pixel-light-16bit.js` · `HoloPixelLight`)**:
     - 모든 조명·발광·룬 오라·스포트라이트·볼류메트릭 광선·환경 안개에 생 `ctx.createRadialGradient` / `ctx.createLinearGradient` 부드러운 그라데이션을 직접 쓰지 않는다.
     - 반드시 `index.html`에 `<script src="../pixel-light-16bit.js?v=1"></script>`를 로드하고, `if (typeof HoloPixelLight !== 'undefined')` 가드 아래 공용 API를 사용한다(반드시 스프라이트/맵 1× 정수 픽셀 좌표 기준):
       - 원형/타원형 로컬 조명·룬 오라·바닥 빛: `HoloPixelLight.drawGlow(ctx, cx, cy, rx, ry, stops, opts)` (1–3스톱 다색 휴 시프트 보존 · 14px 미만 소형 램프 2단계 베이어 자동 보정 · 타일 클리핑은 `opts.clipRect`).
       - 영사기·팔로우스팟 볼류메트릭 광선: `HoloPixelLight.drawBeam(ctx, pts, x0, y0, x1, y1, stops, opts)`.
       - 늪·환경 안개 포켓: `HoloPixelLight.drawMist(ctx, cx, cy, rx, ry, stops, opts)`.
     - URL `?light=smooth` 비교 토글을 항상 유지하며, 스프라이트 PNG·전역 팔레트는 강제 압축하지 않는다(어두운 외곽 배경 페이드 마스크는 광원이 아니므로 제외).
   - **비반복 마모 2종**: 맵 전역 360° 독립 랜덤워커 외벽·바닥 균열(`Wear110` 방식) + 노후/폐허층 `preview/floor-overgrowth.js`(`FloorOvergrowth`).
   - **외벽·세로벽·D-1 문 영구 표준 (2026-12-13 확정)**:
     - 모든 구역은 가로벽(`wall_face_*` `32×26 × 3`)뿐만 아니라 **해당 구역 테마와 일치하는 전용 6.3 심리스 세로벽(`wall_vert_0..2` `32×32 × 3`)**을 제작해 1칸 세로벽·두꺼운 벽 좌/우 테두리·세로문 주변 벽이 구역마다 뚜렷한 건축 정체성을 갖게 한다(타 구역과 똑같은 무지 어두운 세로벽 금지).
     - 모든 D-1 아치형 양개문은 **① 해당 구역 벽·테마에 맞는 재질로 닫힘 완성본(`28×31px`)을 먼저 제작·좌우 100% 대칭화한 뒤, ② 닫힘 PNG를 레퍼런스로 열림을 생성하고 외곽 아치 테두리·양쪽 문틀 픽셀을 닫힘과 100% 동일 고정(`rowDiffs = 0`, `outerFrameDiffs = 0`, 좌 2px / 우 2px 벽돌출 완전 일치, 중앙 `centerA = 0`)**하며, ③ **문 실루엣 밀착 벽-문 일체화 영구 규칙 (2026-12-15 확정 · `preview/portal-door-fit.js` · `HoloPortalDoorFit.drawFittedDoor`)**: 모든 특수 포탈·던전 프리뷰는 반드시 `<script src="../portal-door-fit.js?v=1"></script>`를 로드하고, 가로문·세로문 모두 문 스프라이트의 픽셀 실루엣(`topY[col]`)에 맞춰 좌/우 2px 문설주 + 아치 상단 곡면 스팬드럴(및 가로문 6px 지붕 코핑, 세로문 북쪽 세로벽·유리·철창·모놀리식 지붕)을 이웃 벽체 텍스처로 0px 오차 밀착 연장한다(문 바깥에 맨바닥 틈 노출 금지, 열린 문 내부 2px 상인방 그림자 포함, 세로 유리벽의 `verticalGlass && !southIsVertDoor` 유지).
     - 모든 프리뷰 클로즈업 확대는 반드시 **정수 배율(`scale = 2` 또는 `3`)**만 사용한다(`1.5×` 등 비정수 배율 금지).
2. **Astra + `pixel_look.py cast` — 모든 건물·입구·동상·차량·포장마차·가구·소품·외벽 장식·캐릭터**
   - **프롬프트 및 레퍼런스 규칙 (2026-12-12 `gpt-6.3-astra` 확정 · 제약 없이 작성)**:
     - **일반 소품·상점가·포장마차·차량·구조물**: `ask_<name>/reference.png`(왼쪽에 `statue_angel.png` 자가 놓인 크로마키 보드) **단 1장만 첨부**한다. **기존 코드 도트 PNG나 기존 6.2 완성 도트를 2번 레퍼런스로 넣지 않는다**(기존 도트를 넣으면 6.3이 창의적 개선 없이 그대로 복사함). 대신 풍부하고 구체적인 16비트 다크 판타지 로그라이크 픽셀 아트 텍스트 묘사를 제약 없이 전달한다.
     - **홀로라이브 캐릭터·마스코트·특수 의상·홀로도리(hololive DREAMS) 원작 건물 (영구 필수 규칙)**: 생성 전 **반드시 에이전트(브라우저 등) 또는 사용자가 공식 원작 이미지를 직접 확보·육안 확인·크롭해 해당 구역 `<zone>/references/`에 영구 저장**한 뒤, `ask_<name>/reference.png`와 함께 `-i` 2번 레퍼런스로 첨부해 `gpt-6.3-astra`를 실행한다(텍스트 추측만으로 캐릭터 복장·마스코트 생성 금지).
     - **홀로라이브 즉각 인지성 & 1× 가시성 규칙 (2026-12-13 영구 규칙)**: 벽면 포스터·전광판·간판·쇼윈도·배너·지형 장식 등에 **정체불명의 추상 도형이나 일반 아이돌 별/하트/광선 패턴을 넣지 않는다**. 작은 1× 패널(`16–24px` 급)에서도 홀로라이브 팬이 **한눈에 알아볼 수 있는 공식 시그니처 모티프**(홀로라이브 시안 삼각 로고 ▶, 노우사기, 35P, 스바루도 오리, 스콘부, 오니기랴, 도쿠로군 등 `<zone>/references/` 공식 원작 기반)를 직접 배치하며, **복잡한 배경 광선·노이즈를 배제하고 차분한 단색 바탕 + 단순·굵은 고대비 실루엣 + 1px 외곽선**으로 가시성을 최우선 확보한다.
     - 배경에는 절대 그림자·발광 헤일로·텍스트·테두리를 그리지 말고 순수 단색 크로마키만 쓰도록 명시한다.

---

## 3. `--cell` · `--key` · 타일 핏 핵심 규격

### ① `--cell` 크기 선택 (`MIN_CELL = 8` 미만 거부 방지)
`1536×1024` 캔버스 기준, 모델이 격자를 약간 줄여도 `MIN_CELL=8` 밑으로 떨어지지 않게 반드시 `--cell >= 10`을 쓴다.
- `--cell 14`: 1칸(`32×32`) 소형/중형 바닥 소품, 1칸 벽 장식
- `--cell 12`: 2칸(`64×32`) 바닥 소품, `54~68px` 세로형 가로등·제등·노보리 깃발, 2칸 벽 장식
- `--cell 10`: 3칸 포장마차(`96×58`), 중계차(`96×77`), 중앙 야구라(`96×97`), 대형 입구(`curtain_entrance`, 동상 등)

### ② `--key` 크로마키 색 선택 (`green` / `magenta` / `blue`)
- `--key green` (`#00FF00`): 붉은색·분홍·보라·파랑·금색·목재·회색 계열 (프롬프트에 `ZERO green color anywhere inside the sprite` 명시)
- `--key magenta` (`#FF00FF`): 초록 잎·이끼·모자·초록 오실로스코프·SMPTE 초록 바가 있는 스프라이트 (프롬프트에 `ZERO magenta or pink color anywhere inside the sprite` 명시)
- `--key blue` (`#0000FF`): 초록과 분홍을 동시에 써야 하는 특수 스프라이트

### ③ 표준 실행 명령어 (`python -B`로 `__pycache__` 생성 방지)

```powershell
# 1) ask-cast 크로마키 픽셀 자 보드 생성
python -B holocrawl-0341/scripts/sprite-forge/pixel_look.py ask-cast `
  --master "holocrawl-0341/engine/upstream/crawl-ref/source/rltiles/dngn/statues/statue_angel.png" `
  --who "holocrawl-0341/engine/upstream/crawl-ref/source/rltiles/dngn/statues/statue_angel.png" `
  --subject "<스프라이트 영문명>" `
  --size "about as wide and as tall as the stone statue" `
  --cell 14 `
  --key green `
  --output-dir "<작업폴더>/ask_<name>"

# 2) Astra(codex_exec, read-only, reasoning_effort="low")로 ask_<name>/reference.png 편집 (1536x1024)

# 3) 1x DCSS 격자 스냅 & 크로마키/외곽선 정제
python -B holocrawl-0341/scripts/sprite-forge/pixel_look.py cast `
  --image "<Astra가_생성한_PNG>" `
  --request "<작업폴더>/ask_<name>" `
  --name "<name>" `
  --colors 32 `
  --ground "#383e45" `
  --output-dir "<작업폴더>/out_<name>"
```

### ④ 타일 핏 & 외곽선 보존 (`crisp_fit_pixel_sprite`)
- 1× 추출 결과가 타일 폭을 조금 넘을 때(예: 1칸 소품 > 30px, 2칸 > 60px, 3칸 > 94px, 22px 벽 장식 높이 > 22~23px), `PIL.Image.NEAREST` 축소 후 `forge_pixelgrid.rule_outline(resized, line)`으로 1px 어두운 외곽선을 다시 닫아 선명도를 유지한다.
- 최종 PNG는 각 프리뷰 폴더의 `assets/forge/<name>.png`에 저장한다.

---

## 4. 필수 통과 기준 & 브라우저 연동 규칙

1. **추출 QA**: `warnings == []`, `outlineClosed == true`, `rulerEqualShare >= 0.88` (일반적으로 `0.95~1.0`), 전체 컨택트 시트 육안 검수 필수.
2. **브라우저 연동**:
   - `ASSET_BASE`는 반드시 `document.currentScript.src` 기준으로 계산해 타 프리뷰 교차 로드 시에도 경로가 깨지지 않게 한다.
   - `?art=code` 쿼리로 기존 코드 도트 폴백(Before 비교용)을 유지하고, 광원이 있는 프리뷰는 `../pixel-light-16bit.js`(`HoloPixelLight`)를 연동해 `?light=smooth` 비교 토글도 함께 유지한다.
   - 이미지 준비 여부는 반드시 `img.complete && img.naturalWidth > 0`으로 확인한다.
   - `sheet.html` / `index.html`에 `<link rel="icon" href="data:,">`을 넣어 404 콘솔 오류를 없앤다.
3. **Playwright 실렌더 검증**: 로컬 서버는 `socketserver.ThreadingTCPServer` (`request_queue_size = 128`)를 사용해 동시 다수 PNG 로드를 안정화하고, 전체 스프라이트 로드율 100% + 층당 40시드 맵 검증 + `ERRORS: []` / `BAD_RESP: []` + 렌더링 스크린샷 전수 육안 확인 후 최종 보고한다.
