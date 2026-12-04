# HoloCrawl 하이브리드 도트 파이프라인 (`Canvas` 코드 + `agent-sprite-forge`)

본 폴더는 [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge) (MIT License)의 `pixel_look.py` 핵심 도구를 HoloCrawl(DCSS 0.34.1 기반)의 32×32 픽셀 아트 제작 흐름에 맞게 내재화한 도구 세트다.

## 1. 영구 풀-포지(`Full Sprite-Forge`) 분업 기준 (2026-12-04 확정)

2026-12-04 게이머즈 폐역(`preview/gamers-dcss01/`, 17종 풀버전) 3종 A/B/C 비교 검증을 통해, **건물·동상·소품 전체를 `agent-sprite-forge`로 통일하는 풀버전 방식**이 질감 단차 없이 가장 높은 완성도를 보임을 확인해 영구 표준으로 격상했다.

1. **생 `<canvas>` 코드 도트 (`art.js`) — 반복 타일·구조 코핑·반투명 연출 전용**
   - 8방향 자동 비트마스크 외벽·지붕 코핑, 16종 비반복 바닥(`RandomFloor` + `Wear110` + `FloorOvergrowth`), 선로/수면/러그, 반투명 유리 지붕·조명 광선 등 알파 블렌딩이 필요한 타일·오버레이.
2. **`agent-sprite-forge` (`pixel_look.py cast`) — 모든 건물 파사드·동상·마스코트·차량·가구·소품·캐릭터·적**
   - 시설의 대형 동상·마스코트뿐만 아니라 매표소/입구 건물, 전동차, 벤치, 게시판, 보물상자, 자판기, 데스크, 아케이드, 개찰기 등 **모든 오브젝트와 향후 32×32 홀로멤/몬스터**를 `pixel_look.py cast` 1x 돌죽 격자 PNG로 일괄 제작한다.
   - 실제 DCSS 원본 32×32 타일(`engine/upstream/crawl-ref/source/rltiles/dngn/statues/statue_angel.png` 등)을 공통 `--master` 픽셀 자(ruler)로 통일해 모든 소품 간 픽셀 밀도와 외곽선 두께를 100% 일치시킨다.
   - **크로마키 색 선택 규칙**: 초록 덩굴·게시판·연두색 의자 등 초록색이 포함된 오브젝트는 `--key magenta`를, 보라·분홍·갈색·파랑 위주 오브젝트는 `--key green`을 사용해 색 손실을 방지한다.

## 2. 표준 실행 절차 (실전 예시: 2기생 극장 머슬 스바루도 오리)

### ① 격자 기준 요청 생성 (`ask-cast`)
- 일반 32×32~72px 스프라이트: `--cell 14` (기본)
- 가로로 넓은 와이드 동상·특수 포즈(`100~125px` 폭): `--cell 10`

```powershell
python holocrawl-0341/scripts/sprite-forge/pixel_look.py ask-cast `
  --master "holocrawl-0341/engine/upstream/crawl-ref/source/rltiles/dngn/statues/statue_angel.png" `
  --who "<원화_크롭_레퍼런스.png>" `
  --subject "<캐릭터·조형물 디자인 및 색상 설명 (배경·소품 제외 명시)>" `
  --pose "<정면/와이드/파지 등 정확한 포즈 설명>" `
  --size "about 1.8 times as tall and 4 times as wide as the first figure" `
  --cell 10 `
  --key green `
  --output-dir "<작업폴더>/ask_cast"
```

### ② 이미지 생성 (3:2 와이드 페어 이미지)
- 생성된 `<작업폴더>/ask_cast/reference.png`(1번 레퍼런스)와 원화 `<원화_크롭_레퍼런스.png>`(2번 레퍼런스), 그리고 `prompt.txt`를 이미지 생성 모델에 그대로 전달해 3:2 이미지 1장을 생성한다.

### ③ 1x DCSS 격자 스냅 & 크로마키/외곽선 정제 (`cast`)

```powershell
python holocrawl-0341/scripts/sprite-forge/pixel_look.py cast `
  --image "<생성된_3대2_이미지>" `
  --request "<작업폴더>/ask_cast" `
  --name "<출력_스텀>" `
  --colors 32 `
  --ground "#2d3442" `
  --output-dir "<작업폴더>/out"
```

### ④ 필수 통과 기준
- `rulerEqualShare == 1.0` (원본 DCSS 타일과 1x 픽셀 격자 100% 일치)
- `outlineClosed == true`, `warnings == []`
- `<출력>-grounds.png` 4배경(밝은색·회색·어두운색·인게임 바닥색) 육안 검수에서 초록 키 잔여물(fringe) 0개 확인.

## 3. 브라우저 프리뷰(`art.js`) 결합 규칙

- 최종 1x PNG를 각 프리뷰 폴더의 `assets/<name>.png`에 저장한다. (예: `preview/theater-dcss01/assets/macho-subarudo-duck.png`)
- `ctx.imageSmoothingEnabled = false` 상태에서 정수 좌표로 **1:1 원본 픽셀 그대로**(`ctx.drawImage(img, x, y)`) 그린다. (비정수 스케일링 금지)
- 구조물(봉·줄·아치·배너)과 맞물릴 경우, 추출된 PNG의 실제 픽셀 좌표(주먹/발/허리 경계)를 측정해 코드 레이어를 전·후면에 나눠 얹는다.
- **캐시 재로드 레이스 방지 필수**: 브라우저 메모리 캐시에서는 `img.complete`가 `onload`보다 먼저 `true`가 될 수 있으므로, `ready` 플래그만 믿지 말고 반드시 `img.complete && img.naturalWidth > 0`을 함께 확인한다.
