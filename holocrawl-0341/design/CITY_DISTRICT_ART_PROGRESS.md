> 2026-12-14 **JP 3기생 도타바타 그라운드 (`preview/fantasy-dcss01/`, 돌죽 메인 던전 1–3층 고정지형) 대형 스타디움 규격 확장 (`15×12` → `23×17` · 367칸 = 80×70의 6.6%) 완료 — 메인 던전 고정지형 크기 다양화 1호**:
> - **대형 야외 공원 스타디움 확장 (`layout.js` · `art.js` · `index.html` · `preview.js`)**: 기존 6.3 순정 1× 스프라이트 22종을 100% 유지하면서 전체 부지를 `23×17`(실내 통행 `260`칸, 기존 `93`칸 대비 2.8배)로 확장. 3레인 테라코타 육상 트랙(남측 스타트/피니시 라인 포함) + 확장된 대형 호핀 로프(5스팟) + 벽돌 진입로(`lx=11`) + 북측 체육기구 3종(목재 울타리) + 양측면 볼더링/짐볼/규동/타이어(울타리 간섭 0 보정) + 남측 관람 벤치 4열 + 가로등 6기 + 투광기 2기 배치. 캔버스 `1536×1152`(정수 `2×` 풀뷰 · `3×` 클로즈업 · `0.5×` 전체 80×70 지도).
> - **Playwright 실브라우저 검증 통과 (`v4`)**: `22/22` 로드, 2층 배치 **`40/40` 시드 통과**(`interiorWalkable: 260`, 닫힘 차단 검증), `sheet.html`(`22/22`, 카드 16장), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-14 **JP 4기생 기적의 바퀴 (`preview/wheel-dcss01/`, Wheel of KISEKI · 돌죽 메인 던전 1–3층 고정지형) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`21/21`) 완료 — JP 고정지형 B그룹 2호 (승인·커밋·푸시)**:
> - **공식 홀로도리 레퍼런스 7종 직접 첨부 풀 리포지 (`col<=32, semi=0, frg=0, warnings=[]`, 비정수 축소 0%)**: 초대형 중앙 **기적의 바퀴 대관람차(`wheel_monument` `125×109`, 루나이트·우파오·비비·와타메이트 4인 마스코트 허브 + 6인 테마 곤돌라 + 핑크 A프레임)** + **외곽 픽셀 고정 3칸 KISEKI 정문 아치 닫힘/열림 페어(`kiseki_gate_arch` / `kiseki_gate_arch_open`, `101×96`, `outerDiffs=0, centerA(open)=0`, 닫힘 6.3 에메랄드 철제 스크롤워크 양개문·금장 KISEKI 별 자물쇠)** + 민트 줄무늬 매표소(`ticket_kiosk` `61×54`) + 루나 프린세스 곤돌라(`luna_gondola_display` `46×53`) + 4인 마스코트 안내판(`mascot_photo_board` `69×76`) + 탑승장 안전 난간(`deck_railing_seg` `83×29`) + 랜턴 공원 나무(`park_lantern_tree` `62×65`) + 튤립 화단(`tulip_flowerbed` `86×29`) + 운행 조작대(`control_console` `38×34`) + 탑승 회전문(`boarding_turnstile` `39×34`) + 광장 벤치(`plaza_bench` `55×24`) + 스크롤워크 가로등(`plaza_lamp` `19×55`) + 별풍선 스탠드(`balloon_cart` `25×43`) + 이정표(`gondola_sign_post` `36×60`) + 실측 다중 접지 그림자 적용.
> - **구역 전용 6.3 심리스 네오클래식 공원벽 6종 & 베이어 광원·정수 확대**: 민트 코니스·크림 대리석 가로벽(`wall_face_0..2`, `32×22`, `wrap L1=4.83/px`) · 슬레이트 데크·크림 코핑 세로벽(`wall_vert_0..2`, `32×32`, `wrap L1=2.07/px`, 가로벽 상단 90° 회전 무이음매 테라스 지붕 연동) + `HoloPixelLight` 베이어 광원 + 정수 `2×/3×` 프리뷰.
> - **Playwright 실브라우저 검증 통과 (`v2`)**: `sheet.html`(`21/21`, 카드 17장), 2층 배치 **`40/40` 시드 통과**(`interiorWalkable: 144`, 닫힘 차단 검증), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`. 다음 순서는 **JP 고정지형 B그룹 3호(`market-dcss01`)**.

> 2026-12-14 **JP 3기생 도타바타 그라운드 (`preview/fantasy-dcss01/`, 홀로도리 원작 고증 · 돌죽 메인 던전 1–3층 고정지형) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`22/22`) 완료 — JP 고정지형 B그룹 1호 (승인·커밋·푸시 `155c0bc6`)**:
> - **공식 홀로도리 레퍼런스 7종 직접 첨부 풀 리포지 (`col<=32, semi=0, frg=0, warnings=[]`, 비정수 축소 0%)**: **외곽 픽셀 고정 3칸 클라이밍 아치 닫힘/열림 페어(`entrance_arch` / `entrance_arch_open`, `102×86`, `outerDiffs=0, centerA(open)=0`, 황금 알통·미니 단장 엠블럼·테라코타 계단·하트 볼라드·닫힘 6.3 목재/청황 차단문)** + 좌/우 2칸 4인 치비 패널(`panel_pekora_noel` `69×68` · `panel_marine_flare` `78×73` · 6구 투광기·석조 연석 밀착) + 북측 체육기구 3종(`vaulting_box` `81×41` · `red_jungle_gym` `81×58` · `blue_athletic_bar` `79×52`) + 내부 기구·3기생 기믹·공원 설비 9종(`bouldering_wall` `45×74`[동측 1× 반전] · 노엘 초대형 규동 `giant_gyudon` `35×31` · **손발 없는 원작 모찌 노우사기 & 짐볼·「無」 간판 `nousagi_props` `59×42`** · `striped_gym_ball` `30×33` · `cones_hoop` `52×24` · `tire_stack` `47×39` · `park_bench` `60×28` · `park_lamp` `15×53` · `ground_spotlight` `36×28`) + 실측 다중 접지 그림자 적용.
> - **구역 전용 6.3 심리스 공원벽 6종 & 베이어 광원·정수 확대**: 크림 석회암 공원 옹벽 가로벽(`wall_face_0..2`, `32×22`, `wrap L1=8.52/px`) · 생울타리·크림 석조 코핑 세로벽(`wall_vert_0..2`, `32×32`, `wrap L1=10.31/px`, 가로벽 상단 90° 회전 무이음매 지붕 캐노피 연동) + `HoloPixelLight` 베이어 광원 + 정수 `2×/3×` 프리뷰.
> - **Playwright 실브라우저 검증 통과 (`v2`)**: `sheet.html`(`22/22`, 카드 16장), 2층 배치 **`40/40` 시드 통과**(`interiorWalkable: 93`, 닫힘 차단 검증), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`. 다음 순서는 **JP 고정지형 B그룹 2호(`wheel-dcss01`)**.

> 2026-12-14 **게이머즈 폐역 (`preview/gamers-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`27/27`) 완료 — JP 고정지형 A그룹 5/5 완주 (승인·커밋·푸시)**:
> - **공식 홀로도리 레퍼런스 9종 직접 첨부 풀 리포지 (`col<=32, semi=0, frg=0, warnings=[]`)**: 히어로 마스코트 2종(**하토타우로스 & 죄수 오니기랴 `hatotaurus-onigirya.png` `131×76`** · **스콘부 & 오카유 고양이 `sukonbu-okayu-mascots.png` `90×67`**) + **매표소 입구 닫힘/열림 외곽 고정 페어(`kiosk` / `kiosk_open`, `147×99`, `outerDiffs=0, centerA=0`, 열린 중앙 통로로 실제 역사 석재 바닥 투과)** + 광장·선로·역무실 소품 14종(홀로라이브 시안 ▶ 공식 정류장 `signpost` `20×47` · 코로네스키 벤치 `28×32` · 4인 인형 게시판 `55×48` · 덩굴 구형 전동차 `137×55` · 후부키 흰여우 신호등 `33×53` · 미오 타로 데스크 `64×41`[빈 가구 리롤] · 스콘부 안내대 `49×40`[오픈 카운터 리롤] · 오카유 주먹밥 자판기 `27×42` · 코로네 아케이드·빵집 `67×48` · IC 개찰기 `33×29` · 보물상자 16 `30×27` · 홀로워크 서류함 `29×57` · 라임 회전의자 `28×38` · 공원 벤치 `47×23`).
> - **구역 전용 6.3 심리스 벽 3종(9장) & 정수 프리뷰 교정**: 크림 플라스터·석재 기단 외벽(`wall_ext_0..2`, `32×22`, `wrap L1=1.23/px`) · 전철역 세라믹 타일·청록 목재 내벽(`wall_int_0..2`, `32×22`, `wrap L1=0.85/px`) · 코발트 다이아 지붕 세로벽(`wall_vert_0..2`, `32×32`, `wrap L1=2.94/px`). `index.html`/`preview.js` 캔버스 `1152×864` 및 비정수(`1.5×/2.15×`) → 정수(`2×/3×`) 교정 + `pixel-light-16bit.js` 연동.
> - **Playwright 실브라우저 검증 통과**: `sheet.html`(`27/27`, 카드 18장), 2층 배치 **`40/40` 시드 통과**(`interiorWalkable: 60, plazaWalkable: 47`, 닫힘 차단 검증), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`. 다음 순서는 **JP 고정지형 B그룹 1호(`fantasy-dcss01`)**.

> 2026-12-13 **2기생 HOLO 시네마즈 (`preview/theater-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`25/25`) 완료 (JP 고정지형 A그룹 4호 · 승인·커밋·푸시 `a2fa54d7`)**:
> - **공식 홀로도리 레퍼런스 9종 직접 첨부 풀 리포지 (`col<=32, semi=0, frg=0, warnings=[]`)**: 아치 곡선에 딱 감기는 **머슬 스바루도 오리(`macho-subarudo-duck.png`, `137×77`, 초코 마녀모자 + 쇼콜라)** + **아치 정문 닫힘/열림 외곽 고정 페어(`cinema_arch_door` / `cinema_arch_door_open`, `99×60`, `outerDiffs=0, centerA=0`)** + 공식 포스터 기반 **「ちょこ刑事」(`37×57`)** & **「余はつらいよ」(`39×61`)** 배너 수평 정렬 + 무대·객석 11종(`curtain_drape` `33×68` · `choco_vanity` `63×53` · `ayame_oni_stand` `44×58`[공식 포요요] · `subaru_gramophone` `63×56`[3D안경 스바루도] · `bamboo_chest` `38×57` · 3단 객석 4종 크기 통일 · `duck_railing` `76×46` · `projector_booth` `60×57`).
> - **구역 전용 6.3 심리스 벽 3종(9장)**: 버건디 클링커 극장 벽돌 외벽(`wall_ext_0..2`, `32×22`, `wrap L1=4.03/px`) · 플루티드 마호가니 상영관 내벽(`wall_int_0..2`, `32×22`, `wrap L1=3.85/px`) · 네이비 지붕+금빛 아르데코 파라펫 세로벽(`wall_vert_0..2`, `32×32`, `wrap L1=1.07/px`).
> - **Playwright 실브라우저 검증 통과**: `sheet.html`(`25/25`), 2층 배치 **`40/40` 시드 통과**(`interiorWalkable: 108`, 닫힘 차단 검증), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-13 **1기생 타라후쿠 다이닝 (`preview/dining-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`37/37`) 완료 (JP 고정지형 A그룹 3호 · 승인·커밋·푸시)**:
> - **공식 홀로도리 레퍼런스 7종 직접 첨부 풀 리포지 (`col<=32, semi=0, frg=0, warnings=[]`)**: 스콘부 지붕 장식·별 마녀모자·거품 맥주잔 + 쌍랜턴·오크 기둥·붉은 양개문 **닫힘/열림 외곽 고정 페어(`entry_portal` / `entry_portal_open`, `114×69`, `outerDiffs=0, centerA=0`, 좌우 5px 대칭)** + 푸른·금색 어닝 & 에비프라이온·로제대(`blue_awning_mascots` `122×59`) + 하아톤·타란툴라 사과나무(`apple_tree` `80×86`) + **1기생 4인 카운터 진열 4종**(`display_fubuki` `53×33` · `display_haachama` `52×25` · `display_matsuri` `32×18` · `display_aki` `66×27`, 합폭 `203/224px` 겹침 0) + L리턴(`display_tart_bottle` `32×26`) + 주방·홀·테라스 소품 15종(`apple_table_5seat` `108×73` · `deck_oven` `75×52` · `sticker_fridge` `63×52` · `prep_island` `73×46` · 홀로 ▶ & 사과 `chalkboard` `34×38` 등).
> - **구역 전용 6.3 심리스 가로벽 3종(9장) & 세로벽 3장**: 크림 스투코+오크 외벽(`wall_ext_0..2`, `32×22`, `wrap L1=2.94/px`) · 주방 유약 크림 서브웨이 타일(`wall_kitchen_0..2`, `32×22`, `wrap L1=1.68/px`) · 다이닝 붉은 벽+잎 가랜드(`wall_red_0..2`, `32×22`, `wrap L1=6.23/px`) · 네이비 지붕+크림 석회암 파라펫 세로벽(`wall_vert_0..2`, `32×32`, `wrap L1=6.69/px`).
> - **Playwright 실브라우저 검증 통과**: `sheet.html`(`37/37`), 2층 배치 **`40/40` 시드 통과**(`interiorWalkable: 79, terraceWalkable: 10`, 닫힘 실내 차단 검증), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-13 **0기생 페이스 마운틴 (`preview/mountain-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`17/17`) 완료 (JP 고정지형 A그룹 2호 · 승인·커밋·푸시)**:
> - **원작 0기생 5인 러시모어 암벽 부조 (`gen0_monument.png` `230×53`, 32색, `semi=0`) 신규 6.3 제작**: `crop_gen0_faces_relief.png` 원근 경사를 5인 동일 크기·동일 눈높이 수평 레퍼런스로 보정한 뒤 `--cell 8` Pure 1× 2단계(좌 3인 **소라·로보코·AZKi** + 우 2인 **미코·스이세이** 팔레트·능선 잠금 연결)로 뒤쪽 1자 암벽에 딱 맞는 정면 0° 컴팩트 수평 부조로 완성(`?art=code` `gen0-busts.js` 폴백 보존).
> - **붉은 사암 가로/세로벽 6종 & 픽셀 잠금 공원 게이트 페어 & 협곡 소품 8종**: 심리스 붉은 사암 가로벽 3종(`wall_face_0..2`, `32×24`) + 메사 절벽 세로벽 3종(`wall_vert_0..2`, `32×32`) + 홀로라이브 ▶ 목재 문장 3칸 공원 게이트 닫힘/열림 페어(`park_gate` / `park_gate_open`, `105×59`, `outerDiffs=0, centerA(open)=0`) + 13칸 테라스 밀착 옹벽(`96×29`)·계단(`64×30`)·선인장(`29×58`)·횃불·랜턴 가로등·안내판(▶)·벤치·바위 8종 전량 `col<=32, semi=0, fringe=0, warnings=[]`.
> - **Playwright 실브라우저 검증 통과**: `sheet.html`(`17/17`, 상단 5인 3× 확대 카드 포함), 2층 배치 **`40/40` 시드 통과**(`interiorWalkable: 74`), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-13 **1층 확정 고정지형 홀로홈 (`preview/holohome-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`25/25`) 완료 (JP 고정지형 A그룹 1호 · 승인·커밋·푸시)**:
> - **홀로도리 공식 인게임 레퍼런스(`holodori_holohome_real.png` + 실내 4장) 직접 첨부 풀 리포지**: 파란 비늘 지붕·민트 박공·홀로라이브 ▶ 로고·네이비/골드 아치 차양·민트 아치창을 반영한 **3칸 정문 포트코 닫힘/열림 페어(`portico` / `portico_open`, `105×50`, 중앙 오크문 `x=39..65` 개방 · 외곽 프레임 `outerDiffs=0, centerA(open)=0`)** + 심리스 상아 석회암 가로벽 3종(`wall_face_0..2`, `32×24`, `wrap L1=6.8/px`) + **홀로홈 전용 로열슬레이트·상아 파라펫 세로벽 3종(`wall_vert_0..2`, `32×32`, `wrap L1=4.7/px`)** + 실내 가구·벽 장식 17종(`nakayoku_plaque`·`grand_stair_left`·`downstair`·`wall_window`·`wall_sconce`·`bookcase`·`blackboard`·`tv_corner`[홀로 ▶ TV + 핑크 냉장고]·`sofa_south`/`sofa_north`/`tv_sofa`·`coffee_table`·`cafe_table`·`kotatsu`·`planter`·`umbrella_stand`·`floor_lamp`) 전량 `col<=32, semi=0, fringe=0, warnings=[]`.
> - **Playwright 실브라우저 검증 통과**: `sheet.html`(`25/25`), 1층 배치 **`40/40` 시드 통과**(`interiorWalkable: 86`), `?art=code`·`?light=smooth` 폴백 통과, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-13 **메인 던전 11–14층 뒤틀린 방송 거리 (`preview/broadcast-street01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`40/40`) 완료 — 메인 던전 1–14층 전 4개 구역 6.3 풀 리포지 완주 (승인·커밋·푸시)**:
> - **심리스 가로벽 6종(`32×22`) & 방송국 전용 케이블트레이 세로벽 3종(`32×32`) + `28×31` 외곽 고정 방음문 2종**: 11–12층 깔끔 방음 콘크리트 `wall_face_11f_0..2`(`wrap L1=8.3/px`) · 13–14층 노후·빗물자국 방음 콘크리트 `wall_face_14f_0..2`(`wrap L1=8.4/px`) · 방송국 전용 트윈 스틸 RF 케이블트레이 세로벽 `wall_vert_0..2`(`wrap L1=7.8/px`) · 빨간 녹화등·크롬 푸시바 스튜디오 방음 양개문 `door_studio_closed`/`open`(`28×31`, `rowDiffs=0`, `outerFrameDiffs=0`, `centerA=0`, 좌우 2px/2px 대칭).
> - **소품·외벽·입구 29종 Fresh `gpt-6.3-astra` 전환**: 중계차(`ob_van` `100×82`·홀로라이브 ▶ 리버리)·방송국 로고(`wall_station_emblem` ▶)·모니터 랙(`monitor_rack_live` ▶/파손)·장비 케이스(▶)·13/14층 노이즈 스크린(`wall_noise_screen_13f/14f` ▶ 글리치)·프로그램 포스터(`wall_program_poster` 공식 노우사기)·차분한 14층 커튼콜 입구(`curtain_entrance` `72×33`)·방송 지하무대 입구(`stage_entrance`)·3/4 측면 실루엣 리롤 7종(`tripod_camera`·`studio_light_lit/off`·`satellite_dish`·`wall_cctv`·`wall_window_intact`·`wall_on_air_lit`) 전량 `pixel_look.py cast --colors 32`, `semi=0`, `fringe=0`, `warns=[]`. 공식 레퍼런스 3종 `broadcast-street01/references/` 영구 저장.
> - **렌더러·검증 (`art.js`·`preview.js`·`props.js`·`wear.js`·`index.html`)**: `overhangX` 지원(중계차·차단봉 잘림 0)·`문 열림` 토글 추가·정수 `scale=2` 적용. Playwright **`40/40` 로드**, 11–14층 × 40시드 **`160/160` 맵 통과**(가로문 833 · 세로문 836 · 지하무대 47 · 커튼콜 40), `?art=code`·`?light=smooth`·`broadcast-stage01` 교차 로드 통과, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-13 **메인 던전 8–10층 끝나지 않는 축제 (`preview/city-festival-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 (`62/62`) + 메인 1–10층 구역별 6.3 심리스 세로벽(`wall_vert_0..2`) & `28×31px` 외곽 고정 대칭 문(1–3층·4–7층·8–10층) + 영구 규칙 확정 (승인·커밋·푸시)**:
> - **8–10층 끝나지 않는 축제 (`city-festival-dcss01`, 총 `62/62`)**: 공식 마스코트 레퍼런스 13종 기반 홀로멤 포장마차 20종(에비후라이온·스바루도 오리·로제타이·블룹·츠즈리·유키민·와타메이트·오니기랴·자잉군·35P 정상 10 + 10층 파손 10) + 중앙 야구라 2종 + **홀로라이브 인지성 규칙 반영 소품/외벽 29종**(노우사기·35P·스바루도·오니기랴·유키민 축제 가면 진열대 `mask_rack_*`, 홀로라이브 ▶ + 노우사기 + 35P 축제 게시판 `wall_poster_*`, 홀로라이브 ▶ 노보리 3종·사카다루 술통 등) + 심리스 회벽·벽돌 가로벽 6종(`wall_face_8f/10f_0..2`) + **전통 일본 기와 담장 세로벽 3종(`wall_vert_0..2`, `wrap L1=6.2/px`)** + 삼나무 아치 양개문 2종(`28×31`).
> - **1–10층 전 구역 세로벽·문 영구 표준 일괄 적용**: 1–3층 프리캐스트 콘크리트 세로벽(`wrap L1=8.7/px`)·블루그레이 유리문(`28×31` 신규 매칭), 4–7층 샴페인스틸·세라믹 세로벽(`wrap L1=8.7/px`)·스모키 틸 유리문(`28×31`), 8–10층 일본 기와 담장 세로벽(`wrap L1=6.2/px`)·삼나무 문(`28×31`). 3개 구역 모두 **닫힘·열림 외곽 아치/문틀 픽셀 100% 동일 고정(`rowDiffs=0`, `outerFrameDiffs=0`, 좌 2px/우 2px 대칭)** + 실루엣 밀착 스팬드럴 + `preview.js` 정수 `2×` 확대 통일.
> - **Playwright 3개 구역 400맵 통합 검증 통과**: `1–3층 29/29 (120/120 + 하위 고정지형 5종 교차 로드)`, `4–7층 38/38 (160/160)`, `8–10층 62/62 (120/120, 파손율 0%→25%→100%)`, `?art=code`·`?light=smooth` 전원 통과, `errors: []`, `badResp: []`.

> 2026-12-13 **메인 던전 4–7층 굿즈 상점가 (`preview/city-market-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 완료 (기존 6.2 소품/쇼윈도 27종 전면 Fresh 재촬영 + 심리스 세라믹 벽면 6종 + D-1 스모키 틸 아치 유리문 닫힘/열림 2종 = 총 `35/35`, 승인·커밋·푸시)**:
> - **소품·쇼윈도·셔터 27종 Fresh `gpt-6.3-astra` 전환**: 아케이드등 3종(`arcade_lamp_orange/pink/dim`)·가챠 4연대(`gacha_bank`)·아크릴 진열장(`acrylic_showcase`)·롤테이너(`cargo_rolltainer`)·의류 랙 2종(`apparel_rack_full/empty`)·배지 타공판(`badge_pegboard`)·봉제인형 왜건(`plush_wagon` `42×28`)·포스터 통(`poster_bin`)·접이식 상자(`folding_crates`)·배송 상자 2종(`boxes_open/closed`)·쇼핑백(`shopping_bags`)·분리수거함(`recycling_bin`)·쓰레기봉투(`trash_bags`) + 벽면 쇼윈도·셔터·간판 10종(`wall_acrylic_window` `50×23`·`wall_shirt_window`·`wall_goods_awning_cyan/red`·**공식 원작 기반 홀로라이브 ▶ + 노우사기 + 35P 3연 포스터 `wall_poster_wall` `60×23`**·**홀로라이브 ▶ 네온 간판 `wall_arcade_sign` `26×20`**·`wall_half_shutter`·`wall_closed_shutter`·`wall_closed_shutter_aged`·`wall_shutter_box` `23×24`). 공식 레퍼런스 4종 `city-market-dcss01/references/` 영구 저장.
> - **심리스 세라믹 벽면 & D-1 스모키 틸 유리문 `gpt-6.3-astra` 업그레이드**: 연속 3칸(`96×26px`) 심리스 벽면 스트립 2종(4–5층 깔끔 `wall_face_4f_0..2` `wrap L1=5.4/px` · 6–7층 노후·이끼 `wall_face_7f_0..2` `wrap L1=13.2/px`) + 닫힘·열림 상단 아치 두께 완전 일치 2px 슬레이트-실버 프레임 & 차분한 스모키 틸 유리 양개문 2종(`door_market_closed` `27×31` · `door_market_open` `28×31`, 중앙 `centerA=0` 완전 투명, `?art=code` 폴백 100% 보존).
> - **Playwright 검증 통과**: `sheet.html`(`35/35`), 4–7층 × 40시드 **`160/160` 맵 통과**(`4F 18% → 5F 35% → 6F 70% → 7F 86%` 셔터 점진 증가), `?art=code` 폴백, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-13 **영구 규칙 추가 — 홀로라이브 즉각 인지성 & 1× 가시성 기준 (`scripts/sprite-forge/README.md` · `HOLOCRAWL_MASTER_CHECKLIST.md` 반영)**:
> - 벽면 포스터·간판·전광판·쇼윈도·배너 등 모든 벽·지형 장식에 정체불명의 추상 별/하트/광선 패턴을 금지하고, 1× 해상도에서도 홀로라이브 팬이 한눈에 알아볼 수 있는 공식 시그니처 모티프(홀로라이브 시안 삼각 로고 ▶, 노우사기, 35P, 스바루도 오리, 스콘부 등 `<zone>/references/` 기반)를 단색 바탕 + 고대비 실루엣으로 명확히 표현한다.

> 2026-12-13 **메인 던전 1–3층 공연장 앞 거리 (`preview/city-street-dcss01/`) `gpt-6.3-astra` 순정 1× 풀 업그레이드 완료 (기존 6.2 소품/외벽 18종 전면 Fresh 재촬영 + 심리스 프리캐스트 석조 벽면 6종 + D-1 아치형 유리문 닫힘/열림 2종 = 총 `26/26`, 커밋·푸시)**:
> - **소품·외벽 장식 18종 Fresh `gpt-6.3-astra` 전환**: 가로등 3종(`lamp_cyan/pink/gold`)·자판기 2종(`vending_wide/twin`)·키오스크(`kiosk_sign`)·대기 펜스(`queue_fence` `48×17`)·벤치(`street_bench` `64×26`)·화분(`planter`)·반입 상자(`delivery_boxes`)·안전 콘(`traffic_cones`)·분리수거함(`trash_bin`) + 22px 벽면 밀착 외벽 장식 6종(`wall_live_poster` `61×21`·`wall_ticket_window` `59×21`·`wall_venue_monitor` `54×23`·`wall_ac_unit` `26×21`·`wall_vent` `28×24`[키 매칭 버그 수정]·`wall_power_box` `16×22`). 전량 `pixel_look.py cast --colors 32`, `semi=0`, `fringe=0`, `warns=[]`.
> - **심리스 벽면 & D-1 아치형 유리문 최초 `gpt-6.3-astra` 업그레이드**: 연속 3칸(`96×26px`) 심리스 벽면 스트립 2종(1–2층 깔끔 `wall_face_1f_0..2` / 3층 노후·이끼 `wall_face_3f_0..2`)을 1:1 픽셀 슬라이스해 기존 8방향 지붕 코핑·360° 균열/이끼 오버레이 아래 결합 + D-1 아치형 유리 양개문 2종(`door_glass_closed` `31×31` · `door_glass_open` `29×32` 중앙 완전 투명 개방구) 적용 (`?art=code` 폴백 100% 보존).
> - **Playwright 검증 통과**: `sheet.html`(`26/26`), 1–3층 × 40시드 **`120/120` 맵 통과**, `?art=code` 폴백, 하위 고정지형 5종(`holohome`·`mountain`·`dining`·`theater`·`gamers`) 교차 로드, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-12 **4번 위험 분기 · 태엽 서커스 1–3층 (`preview/clockwork-spider01/`, 세실리아 이머그린(CC) × 오마루 폴카 · 돌죽 거미굴 / `Spider Nest` 대응) DCSS `0.34.1` `Spider` 정통 레이아웃·`Spider:$` 엔딩 볼트 3종 이식 & `26/26` 전원 `gpt-6.3-astra` 순정 1× 완성 + CC 공식 의상 3포즈(바이올린·발레·티컵 커트시) + 16비트 베이어 광원·`HoloWater` 적용 + `gpt-6.3-astra` & 공식 레퍼런스 사전 확보 영구 규칙 확정 (`v4` 검증 완료 · 리뷰 대기)**:
> - **파이프라인 업그레이드 (`gpt-6.3-astra` + 영구 레퍼런스 규칙)**: `astra_batch.mjs` 및 `codex-astra` 플러그인을 Codex CLI `0.177.3` 자동 탐색 + 기본 모델 **`gpt-6.3-astra`**로 전환(6.2 대비 ~25–30% 고속·3배 한도·1× 실루엣 가독성 향상). 영구 규칙(`scripts/sprite-forge/README.md`)에 **캐릭터·마스코트·특수 의상·홀로도리 건물 생성 전 공식 원작 이미지를 `<zone>/references/`에 확보·크롭·첨부** 원칙 명시.
> - **26종 전원 `gpt-6.3-astra` 순정 1× 스프라이트 (`spider-forge.js` + `sheet.html` `26/26`)**: 공식 원작 레퍼런스(`references/official_cc_full.png` · `official_zain_front.png` · `official_otomo_front.png`) 첨부 **CC 태엽 오토마타 공식 의상 3포즈**(**바이올린 연주 `cw_cc_automaton` `36×69`** · **발레 아라베스크 `cw_cc_ballet` `54×74`** · **티컵 커트시 인사 `cw_cc_curtsy` `39×65`**) + 공식 마스코트 3종(**폴카 자잉군(座員くん) `cw_zain_statue` `34×41`** · **CC 오토모(オトモ) `cw_otomo_statue` `33×39`** · **오토모 2단 쌓기 `cw_otomo_stack` `27×48`**) + CC 시그니처(`cw_giant_gear_wheel` · `cw_clockwork_violin_stand` · `cw_gear_workbench` · `cw_pendulum_pillar` · `cw_wire_winch` · `cw_jack_in_box` · `cw_brass_brazier` · `cw_broken_automaton`) + 폴카 시그니처(`cw_polka_tent_arch` · `cw_marionette_stage` · `cw_ringmaster_podium` · `cw_circus_cannon` · `cw_marquee_lamp` · `cw_juggling_rack` · `cw_striped_drum` · `cw_circus_banner` · `cw_ticket_booth` · `cw_doll_crate` · `cw_circus_barrier`) + 3층 태엽의 룬 제단 초안(`cw_rune_altar`). 전량 `pixel_look.py cast --colors 32`, `semi=0`, `fringe=0`, `warns=[]`, 비정수 축소 0%.
> - **업스트림 DCSS `0.34.1` 거미굴(`Spider Nest`) 정통 구조 & 기믹 이식 (`spider-gen.js` + `spider-art.js`)**: `dgn-delve.cc` 원본 `delve()` 알고리즘 직이식 `layout_spider_delve` + `layout_cave_pods` + `layout_chambers` + 바닥 은빛 꼭두각시 와이어 함정(`^` 거미줄 · 층당 56–88칸) + 공용 `HoloWater(shrine)` 에메랄드 냉각수 웅덩이/해자 + 공용 `HoloPixelLight` 16비트 3단계 베이어 광원(`?light=smooth` 비교 보존) + **3층 정통 `Spider:$` 엔딩 볼트 3종 추첨**: ① `arachne_ring`(`johnstein_spider_rune_arachne_lair` 6알코브 원형 대서커스 링), ② `four_boxes`(`guppyfry_spider_rune` 4실 대칭 백스테이지 볼트), ③ `moat_tent`(`grunt_spider_rune_island` 냉각수 해자 기계 천막 성소) + `0-1 BFS` 외벽 우회 연결 + 인공 네모 박스 0건 + `?art=code` 폴백.
> - **Playwright 검증 통과 (`v4`)**: `26/26` 로드(전 26종 배치), 1–3층 × 40시드 **`120/120` 맵 통과(평균 ~20ms/맵)**, 1–3층 레이아웃 다양성·3층 3종 볼트 및 전 후보 방 슬롯(`[0..5]`·`[0..3]`) 분산·도달 100%, `sheet.html`(`26/26`), `?art=code` 폴백·`?light=smooth` 토글, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-12 **공용 16비트 3단계 + 4×4 베이어 픽셀 디더링 광원 (`preview/pixel-light-16bit.js` · `HoloPixelLight`) 전 활성 프리뷰 18종(22개 JS · 48개 광원 지점) 전면 적용 & 영구 규칙 확정 (`scripts/sprite-forge/README.md` 반영 · 승인·푸시 `046ad3cf`)**:
> - **영구 광원 표준 (`HoloPixelLight`)**: AI 픽셀 아트 8원칙 A/B 비교 검수 결과 전역 팔레트 강제 압축은 홀로라이브 캐릭터·소품 고유색을 훼손해 제외하고, **광원 스타일(옵션 C: 3단계 이산 톤 + 4×4 Ordered Bayer 픽셀 디더링)**만 채택. 스프라이트 PNG·팔레트·벽·바닥·레이아웃·충돌은 일절 건드리지 않고 기존 `createRadialGradient`·`createLinearGradient` 부드러운 광원만 1× 정수 픽셀 격자 광원으로 통일.
> - **공용 모듈 기능 (`preview/pixel-light-16bit.js`)**: ① 1–3스톱 다색 휴 시프트 보존 원형/타원형 `drawGlow`(LRU 오프스크린 스탬프 캐싱 + 14px 미만 소형 램프 2단계 베이어 보정 + `clipRect` 지원), ② 영사기·팔로우스팟 볼류메트릭 광선 `drawBeam`(`theater-dcss01`·`encore01`), ③ 수몰 신사 늪 안개용 `drawMist`(`miko-swamp01`), ④ `?light=smooth` URL 토글 보존(`initialSmooth` 래치로 `history.replaceState` 이후에도 유지).
> - **전 활성 구역 18종 연동 완료**: 메인 거리(`city-festival-dcss01`·`broadcast-street01`), JP 고정지형 9종(`holohome`·`mountain`·`dining`·`theater`·`fantasy`·`wheel`·`market`·`holox`·`dev`), 핵심 분기·피날레 4종(`broadcast-stage01` 1–5F + 5F 보상 볼트 14종 공용 헬퍼·`forbidden-goods01`·`curtain-call01` 5F 앙코르 게이트 `68×30` 타원 바닥 빛 포함·`encore01` 피날레 오브 3색 오라 & 듀얼 팔로우스팟 빔), JP 위험 분기 3종(`hosho-shoals01`·`miko-swamp01`·`pekoland-snake01`). (`encore01/arena-art.js` 외곽 돔 어두운 배경 페이드 `#141322`는 광원이 아니므로 의도적 유지.)
> - **Playwright 18/18 전수 검증 통과 (`errors: []`, `badResp: []`, 36회 로드)**: `?light=smooth`(BEFORE) 대비 기본 16비트 베이어 광원(AFTER)에서 주요 광원 밀집 장면의 캔버스 고유 색수 **45%–90% 절감** (`pekoland-snake01` `-90%`, `curtain-call01` `-87%`, `encore01` `-87%`, `broadcast-stage01` `-83%`, `theater-dcss01` `-81%`, `miko-swamp01` `-79%`, `hosho-shoals01` `-78%`, `fantasy-dcss01` `-73%`, `wheel-dcss01` `-72%`, `forbidden-goods01` `-69%`, `mountain-dcss01` `-69%`). `design/HOLOCRAWL_MASTER_CHECKLIST.md`도 `origin/main`(`ff435c6d`) 최신 진행도에 맞춰 동기화.

> 2026-12-11 **3번 위험 분기 · 페코랜드 지하 요새 1–3층 (`preview/pekoland-snake01/`, 우사다 페코라 · 돌죽 뱀굴 / `Snake Pit` 대응) DCSS `0.34.1` `Snake` 정통 레이아웃·`Snake:$` 엔딩 볼트 3종 이식 & `22/22` 순정 1× 완료·승인·푸시 (`ff435c6d` / 베이어 광원 `046ad3cf`)**:
> - **22종 순정 1× 스프라이트 (`peko-forge.js` + `sheet.html` `22/22`)**: 사용자 제공 원작 기반 손발 없는 매끈한 둥근 모찌형 노우사기 3포즈(`peko_nousagi_statue` `39×51` 정면 미소·`peko_nousagi_smug` `38×45` 귀 접힌 능글 표정·`peko_nousagi_stack` `29×43` 2단 적층 당고 + `flipX` 좌우 반전)·양갈래 당근 땋은머리 `peko_golden_statue`(`47×61`)·사암 조각 `peko_pekora_bust`(`43×62`)·**3층 옥좌 뒤 벽걸이 「うさぎ the MEGAMI!!」 여신 복장 금장 초상화 `peko_megami_portrait`(`75×58`)** + `peko_rune_altar`(3층 당근 룬 제단 초안)·`peko_throne`·`peko_fortress_gate`·`peko_tnt_cannon`·`peko_tnt_crate`·`peko_carrot_brazier`·`peko_banner_stand`·`peko_war_table`·`peko_spear_rack`·`peko_treasure_chest`·`peko_trap_plate`·`peko_poison_vat`·`peko_minecart`·`peko_carrot_pillar`·`peko_caution_barricade`·`peko_rubble_pile` 전량 `--key magenta`, `pixel_look.py cast --colors 32`, `ruler=0.9879..1.0000`, `warns=[]`, `fringe=0`, 비정수 축소 0%.
> - **업스트림 DCSS `0.34.1` 뱀굴(`Snake Pit`) 정통 구조 & 재질 통일 (`peko-gen.js` + `peko-art.js`)**: 1층 `layout_chambers`(65%) / `layout_onion`(35%) + 벙커 3채, 2층 `layout_cave_town`(독립 우사다 벙커 9채), 3층 `layout_cave_town` 외곽 + 정통 `Snake:$` 엔딩 볼트 3종(`spirals`·`throne` [옥좌 뒤 `snake.des:3189` 3칸 내벽에 MEGAMI 초상화 부착]·`scales`) + **일반 동굴 사암과 벙커·문 재질을 따뜻한 황토-사암·청동 석조로 일체화** + 유기적 대형 용암 호수·균열 및 3층 볼트 용암 해자(`79–197`칸/층) + 층마다 페코라 동상(3–5기)·노우사기 석상 3포즈(5–7기) 분산 배치 + `0-1 BFS` 외벽 우회 연결 + 인공 네모 박스 0건 + `?art=code` 폴백.
> - **Playwright 검증 통과 (`v5`)**: `22/22` 로드(전 22종 배치), 1–3층 × 40시드 **`120/120` 맵 통과**, 1층 2종 레이아웃·3층 3종 볼트 및 전 후보 방 슬롯 분산·도달 100%, `sheet.html`(`22/22`), `?art=code` 폴백(1·3층), `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-11 **2번 위험 분기 · 수몰 신사 1–3층 (`preview/miko-swamp01/`, 사쿠라 미코 · 탁한 벚나무 늪지대 · 돌죽 늪지대 / `Swamp` 대응) DCSS `0.34.1` `dgn-swamp.cc` 정통 높이맵 + `swamp.des` `Swamp:$` 엔딩 볼트 3종 이식 & `24/24` 순정 1× 완료·승인·푸시 (`14679800`)**:
> - **공용 수면 & 8종 혼합 벚나무·신사숲 타일**: `water-16bit.js`에 탁한 이끼-청록 `swamp` 테마 추가. 반복 패턴을 없애기 위해 **순정 1× 숲 타일 8종**(탁한 수양 벚나무 `a`/`b`/`c` · 잿빛 시든 수양 벚나무 `g` `56×45` 과반 비중 + 이끼 고목 가지 `d` · 어두운 이끼잎 반개화 `e` · 신사 삼나무 `f` `30×54` · 낮은 이끼 뿌리 덤불 `h` `51×32`, 좌우 반전 16수형)을 공간 군락 노이즈 + X/Y 픽셀 스태거 + 깊은 숲 황혼 음영으로 자연 혼합하고 늪땅·얕은물 낙화 벚꽃잎 밀도를 보강.
> - **미코 수몰 신사 순정 1× 16종 (`swamp-forge.js` + `sheet.html` `24/24`)**: 침수 도리이(`77×63`), 수몰 룬 제단(3층 · 초안), 탁한 수양 벚나무(`62×56`), 이끼 낀 35P 수호 석상(`28×33`), 신사 방울대, 에마 걸이대, 오미쿠지 함, 초즈야 수반, 석등롱(점등/파손), 새전함, 여우 석상, 반침수 나룻배, 늪 갈대·빛바랜 연꽃, 이끼 그루터기, 해진 노보리 깃발(`--key blue`, `ruler=0.9718..1.0000`, `warns=[]`, `fringe=0`).
> - **업스트림 DCSS `0.34.1` `dgn-swamp.cc` + `swamp.des` `Swamp:$` 엔딩 볼트 3종 이식**: `80×70` 정수 높이맵(`-19`) + `_swamp_slushy_patches` + `dgn_smooth_heights(1, 1)` + 층별 침수 임계치(`8 - depth*2`) + `0-1 BFS` 외벽 우회 연결 + `zonify` 단일 연결 보장 + 1–2층 반파 이끼 신사 유적(2·3곳) + **3층 시드별 정통 `Swamp:$` 엔딩 볼트 3종 추첨**: ① `swamp_basic_johnstein` 식 삼원 수몰 별채 둥지(`27×21` `float` · 3별채 중 1곳 룬), ② `grunt_swamp_rune_castle` 식 수몰 사각 신사 성채(`23×23` `float` · 1귀퉁이 붕괴 침수 · 3탑 중 1곳 룬), ③ `swamp`+`swamp_old_school` 식 구석 수몰 호수·벚나무 둥지(`27×21` 남동/남서 구석 · 깊은 연못·징검다리·도리이 섬 너머 좁은 입구 성소) + 층당 `25–36`개 절제된 소품 밀도 + 은은한 늪 안개 + 인공 네모 박스 0건 + `?art=code` 폴백.
> - **Playwright 검증 통과 (`v8`)**: `24/24` 로드, 1–3층 × 40시드 **`120/120` 맵 통과**, 3층 3종 볼트(`castle` 14·`johnstein` 14·`old_school` 12) 및 다중 후보 방 전 슬롯 `[0..2]` 분산·도달 100%, `sheet.html`(`24/24`), `?art=code` 폴백(1·3층), `ERRORS: []`, `BAD_RESP: []`. (위험 분기 룬 디자인은 추후 일괄 확정 전까지 초안 유지.)

> 2026-12-11 **영구 규칙 추가(업스트림 DCSS `0.34.1` 원본 지형 생성 코드 우선 확인) & 호쇼 난파 해변 1–3층 (`preview/hosho-shoals01/`, 돌죽 여울 / `Shoals` 대응) DCSS `0.34.1` 정통 높이맵·조수 엔진 이식 및 `22/22` 순정 1× 완료·승인·푸시 (`0eae4407`)**:
> - **영구 규칙**: 앞으로 모든 신규 지형·분기 설계 시 `engine/upstream/crawl-ref/source/` 내 DCSS `0.34.1` 원본 지형 생성 코드(`dgn-*.cc`, `dat/des/branches/*.des`)를 먼저 분석하고 핵심 생성 구조와 기믹을 충실히 반영한다.
> - **업스트림 DCSS `0.34.1` `dgn-shoals.cc` + `dgn-height.cc` 정통 높이맵·조수 엔진 이식 (`shoals-gen.js` + `shoals-art.js`)**: 기존 8섬 고정 앵커를 폐기하고 `80×70` 정수 높이맵(`-33`) + `dgn_island_plan::build(20-depth*2)`(10% 도넛 환초 석호·보조 중심 0..3) + `_shoals_cliffs()` 선형 석회암 절벽 능선 + `dgn_smooth_heights(1, 1)` + `_shoals_deepen_water()`·`_shoals_smooth_water()` + **4모서리 BFS 조수 전파 `_shoals_apply_tide()` (`LOW_TIDE -18 ↔ HIGH_TIDE +25`, `SAND ↔ SHALLOW` 전용 · 깊은 물/벽 생성 0건)** + `dgn_shoals_connect_point()` 유기적 모래톱 연결 + 조간대 젖은 모래 16비트 페더링 적용.
> - **센쵸(호쇼 마린) 시그니처 4종 추가 & 2종 리포지 (`shoals-forge.js` + `sheet.html` `22/22`)**: 수평 접지 금장 닻 함포(`shoals_cannon` `49×27`, 갑판 2단 그림자 강화), 컴팩트 도쿠로군 깃발(`shoals_captain_flag` `36×37`), 선장 모자·안대 조타륜(`shoals_marine_helm` `36×46`), 도쿠로군 마스코트 석상(`shoals_dokuro_statue` `34×48`), 센쵸 스케치 이젤·선장 코트(`shoals_marine_easel` `53×45`), 도쿠로군 썸머 모래성(`shoals_dokuro_sandcastle` `59×41`) + 1–2층 반파 선체 잔해(2·3곳) + 3층 시드별 최원점 분산 6척 파손 해적선 구역(무작위 1척 파도의 룬 + 5척 위장).
> - **Playwright 검증 통과 (`v10` 밀도 정리 반영)**: 전체 소품 밀도를 층당 `95–105`개 → `28–34`개(룬 난파선 내부 대칭 `5`개 · 위장 난파선/반파 선체 각 `2`개 · 선체 외벽 `2`칸 여백)로 정리해 시인성을 확보. `22/22` 로드(전 22종 배치), 1–3층 × 40시드 **`120/120` 맵 통과**, **`deepMismatch: 0`**, 층당 평균 조간대 `797–997`칸, 1–2층 파손 선체 잔해 + 3층 6척 전 구역 밀물 도달 + 룬 난파선 `[0..5]` 전 슬롯 분산, `sheet.html`(`22/22`), `?art=code` 폴백, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-10 **JP 4대 위험 분기 컨셉 확정 (`dungeon-route01.json`) & 1번 분기 호쇼 난파 해변 1–3층 (`preview/hosho-shoals01/`, 돌죽 여울 / `Shoals` 대응) Full Astra 순정 1× (18종) 신규 제작 (`77079262`)**:
> - **확정 4대 위험 분기 (돌죽 짐굴 S-분기 4곳 대응 · 매 판 수계 1 + 육지 1 · 각 3층 1룬)**: ① `호쇼 난파 해변` (호쇼 마린 · `Shoals`), ② `수몰 신사` (사쿠라 미코 · 탁한 벚나무 늪지대 · `Swamp`), ③ `페코랜드 지하 요새` (우사다 페코라 · `Snake Pit`), ④ `태엽 서커스` (CC × 폴카 · 꼭두각시 와이어 함정 · `Spider Nest`).
> - **호쇼 난파 해변 18종 순정 1× (`shoals-forge.js` + `sheet.html` `18/18`)**: 랜드마크 6종(`shoals_pirate_ship_bow` `109×82`·`shoals_pirate_ship_stern` `97×95`·`shoals_lighthouse` `35×78`·`shoals_rune_shrine` `66×77` 파도의 룬 제단·`shoals_palm_tree` `57×64`·`shoals_pirate_hut` `58×52`), 해적·캠프 6종(`cannon`·`treasure_chest`·`anchor`·`rum_barrels`·`parasol`·`captain_flag`), 산호초·해상·부두 6종(`coral_pink`·`coral_teal`·`rowboat`·`buoy`·`driftwood`·`lantern_post`) + `HoloWater (lagoon)` 16비트 수면·무이음매 `128×128` 모래톱·목재 부두·다양한 해안 암초·16비트 해적선 파손 선체벽(`HULL`)·**썰물/밀물(`Low`/`High Tide`) 실시간 전환**·**3층 돌죽 `Shoals:4`식 6척 파손 난파선 구역(시드별 무작위 1척 내부에 파도의 룬, 5척 위장 난파선)**·인공 구역 네모 박스 0건·정수 `2×` 확대·`?art=code` 폴백 보존.
> - **Playwright 검증 통과**: `18/18` 로드, 1–3층 × 40시드 **`120/120` 맵 썰물·밀물 양측 통행 + 3층 6척 전 구역 도달 + 룬 난파선 `[0..5]` 분산 통과**, 조수 토글·`sheet.html`(`18/18`)·`?art=code` 폴백, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-10 **끝나지 않는 앙코르 1–3층 (`preview/encore01/`, 돌죽 조트 왕국 / `Realm of Zot` 대응 · 3층 `Zot:5 hall_of_Zot`) Full Astra 순정 1× (18종) 전면 업그레이드 완료·푸시 (`2b7b1386`)**:
> - **18종 순정 1× 구성 (`encore-forge.js` + `sheet.html` `18/18`)**: 벽 장식 4종(`encore_wall_monitor`·`encore_wall_banner`·`encore_wall_array` 벽면 밀착·`encore_wall_sign` `--key magenta`), 아레나 가구·투어링 설비 10종(`encore_seat_single`/`pair`/`trio` 균일 행 높이·`encore_barrier`·`encore_mixer` `--key blue`·`encore_cable_case`·`encore_speaker_stack`·`encore_truss_ruin`·`encore_light_tower`·`encore_confetti_cannon`), 3층 메인 스테이지 4종(`encore_followspot_l`/`r` 렌즈 발광점 일치 및 수직 페이드 볼류메트릭 광선·`encore_arch_pylon` `81×52`·`encore_finale_orb` `52×64` 공중 부양 프리즘 오브) + 무광 64×64 미드나잇 인디고 아레나 바닥·북/서 6px 벽 AO·노출 베벨 파라펫 캡·실측 접지 그림자·인공 구역 네모 박스 0건·정수 `2×` 클로즈업·`?art=code` 폴백 보존.
> - **Playwright 검증 통과**: `18/18` 로드, 1–3층 × 40시드 **`120/120` 맵 통과**, `sheet.html`(`18/18`), `?art=code` 폴백(1층·3층), `ERRORS: []`, `BAD_RESP: []`. JP 코어 캠페인 전 구간(`1–14F` + `JP 볼트 10/10` + `Lair 1–5F & 14/14 볼트` + `Slime 1–3F` + `Depths 1–5F` + `Zot 1–3F`) Full Astra 순정 1× 100% 완주.

> 2026-12-10 **커튼콜 1–5층 (`preview/curtain-call01/`, 돌죽 뎁스 / `Depths` 대응) Full Astra 순정 1× (24종) + 80×70 전역 벽 장식·2칸 설비 분산 배치 + 벽면 밀착 5층 앙코르 대문 전면 업그레이드 완료·푸시 (`3367dedd`)**:
> - **파트 A · 1–2층 백스테이지 (12종)**: `curtain_waiting_door`·`curtain_cue_lit`/`dark`·`curtain_velvet_chair`·`curtain_vanity_mirror`·`curtain_costume_rack`·`curtain_drape_intact`/`worn`·`curtain_tour_trunk`·`curtain_bouquet_stand` + 벽 장식 `curtain_wall_sconce`(황동 쌍벽등)·`curtain_wall_poster`(금테 라이브 포스터) + 전역 분산(문 14·알코브 20·복도 소품 34·벽 장식 36) + 무광 64×64 버건디 카펫(2층 마모)·주름 벨벳 벽·벽 AO·실측 접지 그림자.
> - **파트 B · 3–5층 막 뒤 무대 (12종)**: `curtain_light_tree`·`curtain_cue_podium`·`curtain_flight_case`·`curtain_stage_parcan` + 2칸 대형 설비 `curtain_truss_rack`(은색 조명 트러스 카트 `73×40`)·`curtain_prop_flats`(별밤·초승달 배경판 랙 `63×49`) + 벽 장식 `curtain_wall_switchboard`(조광 배전반)·`curtain_wall_ropepin`(플라이 로프 핀 레일)·공용 `curtain_wall_sconce` + 4층 파편 3종(`curtain_debris_concrete`/`lantern`/`monitor`) + **5층 `끝나지 않는 앙코르 (조트 왕국 / Zot)` 벽면 밀착형 대문(`curtain_encore_gate` `94×33`, 돌출 0px)** + 4사분면 최원점 분산(스포트라이트 9–12·바닥 설비 59–68·벽 장식 36) + 인공 구역 네모 박스 0건·정수 `2×` 확대·`sheet.html`(`24/24`)·`?art=code` 폴백.
> - **Playwright 검증 통과**: `24/24` 로드, 1–5층 × 40시드 **`200/200` 맵 통과**, `sheet.html`(`24/24`), `?art=code` 폴백, `ERRORS: []`, `BAD_RESP: []`.

> 2026-12-10 **코요리의 비밀 연구소 1–3층 (`preview/forbidden-goods01/`, 돌죽 슬라임굴 / `Slime Pits` 대응) Full Astra 순정 1× (20종) 업그레이드 + 전역 인공 구역 네모 박스 제거 및 영구 금지 규칙 확정 (`ed947682`)**:
> - **코요리의 비밀 연구소 20종 순정 1× + 1–2층 격벽 분할 연구실 + 3층 룬 주변 산 해자 확장**: `lab-forge.js` + `assets/forge/lab_*.png` 20종(`--key blue`, `pixel_look.py cast --colors 32`, `ruler=0.9839..1.0`, `blueFringe=0`, 비정수 축소 0%) 구축 + 16비트 리벳 랩 격벽·무광 64×64 정전기 방지 에폭시 바닥·발광 점액 웅덩이·북/서 6px 벽 AO·2단 실측 접지 그림자·정수 `2×` 클로즈업·`sheet.html` 20종 갤러리·`?art=code` 폴백 완비. 1–2층 5개 테마 구역(`분홍 시약 연구실`·`슬라임 배양실`·`실패작 분류실`·`배양조 파손 구역`·`대형 촉매 배양실`)을 실제 `#` 격벽 외벽 + 내부 분할 격벽 + 복수 2칸 출입구(스테인리스 문턱)로 개편하고, 3층 중앙 보스 아레나의 룬 보관고 4면을 감싸는 산 영역을 `226–235`칸 규모로 대폭 확장(4방향 2칸 안전 교량·금고 앞 `4×2` 안전 발판 유지). Playwright `20/20` 로드 + 1–3층 × 40시드 **`120/120` 맵 무피해 경로·연구실 도달·3층 4입구→룬 경로 100% 통과**, `ERRORS: []`, `BAD_RESP: []`.
> - **전역 인공 구역 네모 박스 제거 및 영구 금지 규칙**: 기존 및 향후 제작할 모든 구역/고정지형에서 바닥 위 구분용 반투명 색깔 네모 박스·인공 영역 테두리·코너 브래킷 표시(`stagingMark` 등)를 전면 금지한다. `forbidden-goods01/art.js` 구역 박스 및 3층 사일로 외곽선, `broadcast-stage01`의 `work-areas.js` 6×4 반투명 구역 박스 및 `loading-dock-layout.js`/`loading-dock-art.js` 노란 코너 브래킷(`stagingMark`·저울 코너 틱)을 제거했으며, 메인 던전 1–14층·JP 고정지형 10종·`curtain-call01`·`encore01` 전수 점검 결과 잔여 인공 네모 박스 0건 확인.

> 2026-12-10 **방송 지하무대 5층(`Lair:5`) 보상 고정지형 14종 전량 완료·승인 (13번 `okayu-garage` 19종 + 14번 `oozora-police` 20종, 신규 39종 추가 → 누적 순정 1× `215/215`)**:
> - **Batch 4 후반 (13–14번 · HoloGTA 대형 볼트 마무리)**:
>   - ⑬ 오카유의 냥냥 카 서비스(`okayu-garage`, `50×25`, 19종): 라벤더 트림 정비소 롤업 셔터문·로보코 2주식 리프트/보라색 튜닝 쿠페·오카유 주먹밥 접수대·벽걸이 3색 열쇠 보드·부품창고 스틸 랙·아오 마스킹 해치백/도어/시안 이젤/스프레이 카트·공구 작업대·로보코 충전독·엔진 호이스트·에어 컴프레서·타이어·세차 호스릴/키트·OBD-II 진단 카트·5단 공구함·부품 상자 + 무광 64×64 콘크리트 슬래브 4구역·벽 AO·실측 접지 그림자 + 3입구 `(6,24)`·`(19,22)`·`(33,22)`.
>   - ⑭ 오오조라 경찰서(`oozora-police`, `39×36`, 20종): 금장 배지 보안 유리문·일본 판다 순찰차·스바루 슈바덕/벨즈 쥐귀·주사위 금장 문장·접수대 & 기록 캐비닛·대기 벤치·사건 보드·취조실 테이블/의자·3연 매직미러·무전 지령 데스크·기동대 사물함·머그샷 촬영대·유치장 철창/세로 격벽/3색 침대·무기고 총기 랙·일본 경찰 사스마타/톤파/진압 방패 거치대 + 경찰서 전용벽·무광 6구역 바닥·벽 AO·실측 접지 그림자 + 3입구 `(19,35)`·`(9,27)`·`(29,33)`.
> - **Playwright 최종 통합 검증 통과**: 전 14종 × 25시드 = **`350/350` 외부 도달 검증 통과**, `endings-sheet.html`(`215/215`), `sheet.html`(`46/46`), `?art=code` 폴백, 고아/누락 PNG `0건`, 콘솔/네트워크 오류 `0건`. 방송 지하무대 1–5층 코어(46종) + 5층 보상 고정지형 14/14(215종) 전량 Full Astra 순정 1× 완료.

> 2026-12-09 **방송 지하무대 5층(`Lair:5`) 보상 고정지형 5–12번 (8종: `office`·`garden`·`archive`·`mirror`·`rail`·`fan-mail`·`family-bakery`·`fubuki-er`) Full Astra 순정 1× (신규 117종, 누적 `176/176`) + 복수 입구 + 구역 분리 업그레이드 완료·승인**:
> - **Batch 2 (5–8번)**: ⑤ 홀로그라 사무실(`office`, 17종·빗장문 2종·야고 흉상·3입구), ⑥ 식생 촬영실(`garden`, 14종·통합 대형 유리온실 `252×95`·3입구), ⑦ 필름 보존고(`archive`, 11종·5구역 내벽 분할·3입구), ⑧ 거울 분장실(`mirror`, 14종·홀로멤 무대 의상 행거 2종·마네킹 구역/거울 회랑 분리·3입구).
> - **Batch 3 (9–10번)**: ⑨ 홀로섭 공동 건설 현장(`rail`, 19종·실제 홀로라이브 JP 마크서버 유튜브 영상 7편 직접 크롭 레퍼런스 기반 아쿠아마린호+`HoloWater` 석호·페코담·페코랜드·우사다 본사+무나 초승달·사쿠라 대수·멘야 보탄·소라 트레인 역사·스바루 오리·3입구), ⑩ 팬레터 집하장(`fan-mail`, 11종·콤팩트 발송 카트 `66×47`·5구역 내벽 분할·3입구).
> - **Batch 4 전반 (11–12번 · HoloGTA)**: ⑪ 홀로GTA 빵집 패밀리(`family-bakery`, 14종·투명 유리 빵 진열장·곡면 유리 쇼케이스·유리 쇼윈도·식빵 간판·화덕·배달 밴·웨딩 채플 꽃아치 제단·대칭 벤치·3입구), ⑫ 후부키 원장의 응급병원(`fubuki-er`, 17종·자동 유리 입구문·직사각 유리 병실문 닫힘/열림 2종·로비 현관 여우 입간판·후와모코 2색 발바닥 구급차/간호 스테이션·원작 기반 후부키 벽걸이 도트 초상화 `57×33` & 마호가니 크레덴자·무영등 수술대·6구역 바닥·3입구).
> - **Playwright 전수 검증 통과**: 1–12번 300시드(각 25시드) 외부 도달 검증 전원 통과, 13–14번 무회귀, `endings-sheet.html`(`176/176`), `sheet.html`(`46/46`), `?art=code` 폴백, 콘솔/네트워크 오류 0건. 잔여 작업은 **13번 오카유의 냥냥 카 서비스(`okayu-garage`)** → **14번 오오조라 경찰서(`oozora-police`)** 2종.

> 2026-12-08 **공용 16비트 심리스 수면 (`water-16bit.js`) + 방송 지하무대 5층(`Lair:5`) 보상 고정지형 Batch 1 (1–4번: `flood`·`street`·`live`·`tower`) Full Astra 순정 1× (59종) + 복수 입구 + 벽 경계 기둥 마감 완료·승인**:
> - **공용 수면 모듈**: `preview/water-16bit.js` + `water-16bit-preview.html`로 게임 공용 16비트 무이음매 물결·기슭 폼·벽 그림자 렌더러(`HoloWater`) 구축.
> - **5층 보상 고정지형 인프라**: `ending-forge.js` + `endings-sheet.html`(`59/59` 순정 1×), `extraEntrances` 복수 입구 + `allVaultEntriesExteriorReachable` 외부 우회 도달 검증(`100/100` 시드 통과), 전 14종 공통 **외벽 경계 기둥 규칙**(`preview.js` + `ending-walls.js`: 문 있는 정면 외벽 테마 유지 + `y = 6..31` 돌출 0px 8px 테마별 구조 기둥 + 문 없는 외벽 조각 5층 벽 정리).
> - **완료 4종**: ① 침수된 송출 설비실(`flood`, 11종 + `HoloWater` + 3입구), ② 철거 중인 거리 세트(`street`, 18종 + 스튜디오 벽돌벽 + 3입구), ③ 폐쇄된 공개방송 스튜디오(`live`, 16종 + 검표소 4종·슬림 차단봉·황동 크라운 몰딩 보강 + 3입구), ④ 송신 안테나 정비실(`tower`, 13종 + 매립형 가로 배관 점검구 `77×60`·16비트 3선 RF 배관 트렌치·톱니형 개방 철발판 그레이팅 + 2입구).
> - **Playwright 검증 통과**: 1–4번 실렌더 + `endings-sheet.html`(`59/59`) + `sheet.html`(`46/46`) + `water-16bit-preview.html` + `?art=code` 폴백 + 100시드 외부 도달 검증 전원 `errors: []`, `badResp: []`. 다음 작업은 Batch 2 (`5. office` → `6. garden` → `7. archive` → `8. mirror`) 1종씩 순차 진행.

> 2026-12-07 **방송 지하무대 1–5층 (`preview/broadcast-stage01/`) 코어 구역 Full Astra 순정 1× (46종) + 16비트 벽·바닥·문 전면 업그레이드 완료·승인**:
> - 기존 구 코드 사각형 시안을 전면 교체하여 `astra_batch.mjs` 8병렬 + `pixel_look.py cast --colors 32`로 **전용 순정 1× 16비트 DCSS 스프라이트 46종**(`assets/forge/*.png`, 무보정 1×, 정면 직교 투영, 빈 가구 원칙) 구축 + `stage-forge.js` 로더 및 정수 2× 프리뷰·`sheet.html`·`props.html` 추가.
> - **1–2층 리허설 스튜디오 (22종)**: 16비트 플루티드 흡음 패널 벽·단풍목 리허설 무대 바닥·차분한 대형 콘크리트 판석 + 벽 매립 5종 + 유리 방송실(3연 프리뷰 모니터·믹싱 콘솔·붐마이크/모니터) + 카메라 리허설 세트(`00:52` 카운트다운·3색 퀴즈 연단·레일 카메라) + 소품 보관실 7종.
> - **3–4층 무대 설비층 (13종)**: 16비트 리벳 철제 격벽·산업 콘크리트 판석·리벳 철제 설비문 + 조명 5연 모니터 랙·DMX 디머 콘솔·고압 분전함/매립 덕트·벽면 밀착 무대 승강기(`90×23` 바닥 돌출 0px)·트러스 카트·환기팬·무대막 롤·전원 차단 레버·벽걸이 사다리·조명 정비 작업대 + 보조 작업 구역 3종.
> - **5층 지하 세트 하역장 (11종)**: 16비트 강화 하역 콘크리트 벽·스틸 레일/슬레이트 하단·하역장 방화문 + **벽 윗면 일체형 화물 리프트(`90×54` 권상 기계실·바닥 돌출 0px)·금지된 굿즈 격리 셔터(`84×44` 드럼 하우징·바닥 돌출 0px)**·호이스트 제어함·지게차 충전기·전동 지게차·세트 파렛트·강화 화물 상자·검수 창구·파렛트 저울·충격 방지대·스트랩 걸이 (`dockArt.endingBaseWallTile` 분리로 5층 보상 고정지형 14종 `ending-walls.js` 100% 무회귀 호환, `wall-decoration.js` API 보존).
> - **Playwright 검증 통과**: 46/46 순정 1× 로드, **5개 층 × 40시드 = 200/200 맵**(`validation.ok`, `doors > 0`, `path > 0`), `?art=code` 폴백(`0`), `sheet.html`·`props.html`·`city-street-dcss01` 교차 로드 전원 `errors: []`, `badResp: []`.

> 2026-12-06 **잔향도시 메인 던전 1–14층 전 4개 구역 외벽·지붕 16비트 돌죽 질감 통일 + 14층 `curtain_entrance` 재제작 + A그룹 고정지형 4종(`holohome`/`mountain`/`dining`/`theater`) Full Astra 순정 1× 리트로핏 완료·승인**:
> - **메인 1–14층 외벽·지붕 16비트 질감 통일**: 1–3층(`city-street-dcss01` 프리캐스트 콘크리트 애슐러 석조 + 화강암 기단), 4–7층(`city-market-dcss01` 유약 세라믹 파사드 + 샴페인스틸 몰딩 + 석재 클래딩), 8–10층(`city-festival-dcss01` 미장 회벽 + 삼나무 기둥·서까래 + 얼룩 테라코타 벽돌), 11–14층(`broadcast-street01` `wall22.png` 비트마스크 유지 + 스틸 플래싱 + 리벳 방음 콘크리트 패널 + 다크 현무암 기단 + `curtain_entrance.png` `69×33` 백스테이지 톤 재제작). 4구역 140맵 + 시트 + 하위 고정지형/지하무대 5종 교차 로드(`errors: []`, `badResp: []`) 통과.
> - **1층 확정 고정지형 `preview/holohome-dcss01/` Full Astra 순정 1× 리트로핏 완료**: 18종 전부 비정수 축소 없는 순정 1×(평균 채도 `0.53`/명도 `0.50`, 1–14층 톤 일치) + `portico.png`(`96×45`) 실측 32색 팔레트 석회암 애슐러 외벽·지붕 코핑 + 바랜 세이지-민트 `wall_window.png`(`27×30`) + 따뜻한 트래버틴 대형 판석 + 16비트 직조 카펫·버건디 환영 러그·갈대 결 다다미 + 정수 배율 프리뷰(`2×`/`3×`), 40/40 시드(`walkable 86`) 통과.
> - **JP 0기생 고정지형 `preview/mountain-dcss01/` Full Astra 순정 1× 리트로핏 완료**: 5인 일체형 사암 부조(`gen0-busts.js` `222×86`) + 7기 스포트라이트 방사형 업라이트 유지, 협곡 게이트·옹벽·계단·선인장·횃불·랜턴·안내판·벤치·바위 **9종 전부** 비정수 축소 없는 순정 1× Astra(`32색`, `ruler=0.9731~0.9987`, `warnings=[]`) 전환 + 3단 층상 붉은 사암 암벽·능선 코핑·장밋빛 사암 판석 전망 광장·부드러운 모래길 & 둥근 디딤돌 + 정수 배율(`2×`/`3×`), 40/40 시드(`walkable 74`) 통과.
> - **JP 1기생 고정지형 `preview/dining-dcss01/` Full Astra 순정 1× 리트로핏 완료**: 외관·카운터·주방·홀·테라스 **24종 전부** 비정수 축소 없는 순정 1× Astra(`32색`, `ruler=0.9772~1.0000`, `warnings=[]`) 전환(`entry_portal` `86×58` 픽셀 정확 개폐, `blue_awning_mascots` `107×53`, `bistro_window` `19×16`, 1기생 카운터 디스플레이 5종, 주방 설비 6종, 홀·현관 가구 6종, SW 테라스 4종) + 16비트 크림 스타코 외벽·지하철 타일 주방벽·가랜드 레드벽·8px 분할 코핑·무이음매 16비트 올리브 L자 카운터·직조 매트 4종 + 정수 배율(`2×`/`3×`), 40/40 시드(`interiorWalkable 79`, `terraceWalkable 10`) 통과.
> - **JP 2기생 고정지형 `preview/theater-dcss01/` Full Astra 순정 1× 리트로핏 완료 (A그룹 완주)**: 기존 머슬 스바루도 오리(`116×72`) 유지 + 신규 **14종 전부** `astra_batch.mjs` 7병렬(실효 5.2–5.6초/장) 순정 1× Astra(`32색`, `ruler=0.9798~1.0000`, `warnings=[]`) 전환(`cinema_arch_door` `86×52` 픽셀 정확 개폐, `banner_choco`/`banner_ayame`, `curtain_drape`, `choco_vanity`, `ayame_oni_stand`, `subaru_gramophone`, `bamboo_chest`, 3색 정면 통일 객석 4종, `duck_railing`, `projector_booth`) + 3단 버건디 벽돌 외벽·8px 분할 골드 코핑·플루티드 마호가니 내벽·업그레이드 7칸 아르데코 시네마 스크린·정수 배율(`2×`/`3×`), 40/40 시드(`interiorWalkable 108`) 통과.
> - **JP 3기생 고정지형 `preview/fantasy-dcss01/` 홀로도리 원작 인게임 고증 전면 리빌드 (`15×12칸`) + Full Astra 순정 1× 15종 완료 (B그룹 1호)**: 실제 홀로도리 하모니 가든 「ドタバタグラウンド」 외관·「ホッピン・ロープ」 공식 PV 스샷을 `references/`에 확보·첨부해 `astra_batch.mjs` 8병렬(77.1초, 장당 4.8초, `32색`, `ruler=0.9651-1.0000`, `warnings=[]`)로 전 15종(7칸 정문 파사드 `panel_pekora_noel`+`entrance_arch`+`panel_marine_flare` + 6구 투광기 + 닫힘/열림 차단 게이트, 북측 뜀틀·빨간 로프 정글짐·파란 평균대/철봉, 좌/우 대칭 파란 볼더링 벽, 줄무늬 짐볼, 노엘 초대형 규동, 라바콘/훌라후프, 노우사기/「無」 간판, 타이어, 공원 벤치, 공원 가로등, 지면 스포트라이트) 순정 1× 제작 + 공원 생울타리·밝은 석재 옹벽 8방향 외벽 + 2단 원목 목책 + 3레인 적갈색 육상 트랙 + 호핀 로프 줄넘기/5인 스팟 적용. 15/15 로드 + 40/40 시드(`interiorWalkable 93`, 닫힘 차단, `?art=code` 폴백, `errors: []`) 통과. (영구 규칙: 향후 모든 고정지형은 작업 전 원작 인게임 스샷을 `references/`에 확보·대조 후 제작.)
> - **JP 4기생 고정지형 `preview/wheel-dcss01/` 홀로도리 원작 고증 대형 기적의 바퀴 (`19×15칸`) + Full Astra 순정 1× 14종 완료 (B그룹 2호)**: 공식 1080p 인게임 스샷(`official-park02.png`·`official-park10.png`) 7종 크롭을 `references/`에 확보·첨부해 `astra_batch.mjs` 7병렬(84.6초 + `plaza_bench` `59×22` 컴팩트 리롤, `32색`, `ruler=0.9745-1.0000`, `warnings=[]`)로 전 14종 순정 1× 제작 + 북측 전망 압스·남측 입장 중정이 돌출된 대형 `19×15` 파노라마 광장 + 크림 대리석·민트 트림 신고전주의 8방향 외벽 + 샌드-크림 판석·피치-테라코타 산책로 테두리·대형 별-나침반 탑승 메달리온 적용. 14/14 로드 + 40/40 시드(`interiorWalkable 144`, 관람차 뒤편 순환 동선, 닫힘 차단, `?art=code` 폴백, `errors: []`) 통과.
> - **JP 5기생 고정지형 `preview/market-dcss01/` 홀로도리 원작 고증 비정형 대형 네포라보 마트 (`20×15칸`) + Full Astra 순정 1× 15종 완료 (B그룹 3호)**: 실제 홀로도리 「ねぽらぼマート」 외관(Seesaa Wiki)·공식 5기생 스샷(`official-park03.png`) 7종 크롭을 `references/`에 확보·첨부해 `astra_batch.mjs` 8병렬(77.5초, 장당 5.2초, 15/15 1차 무리롤 통과, `32색`, `ruler=0.9583-1.0000`, `warnings=[]`)로 전 15종(`ssrb_dome_shop` `116×105`, `mart_entrance_arch` `102×68`, `zahouin_paw_statue`, `nekko_white`, `nekko_orange`, `penlight_happi_rack`, `nene_beetle_shelf`, `lamy_sake_chiller`, `botan_ramen_stand`, `polka_popcorn_cart`, `wooden_sword_barrel`, `mart_checkout_counter`, `crown_banner_lamp`, `mart_park_bench` `64×23`, `mart_park_tree`) 순정 1× 제작 + 서쪽 SSRB 돔 마스코트 정원 & 동쪽 돌출 굿즈 아케이드 윙 & 남쪽 카니발 중정을 결합한 비정형 대형 `20×15` 바자르 + 원형 카니발 스테이지·테라코타 고양이 발바닥 디딤돌·크림 석조/붉은 줄무늬/차콜 8방향 외벽 적용. 15/15 로드 + 40/40 시드(`interiorWalkable 168`, 닫힘 차단, `?art=code` 폴백, `errors: []`) 통과.
> - **JP 6기생 고정지형 `preview/holox-dcss01/` 홀로도리 원작 고증 비정형 대형 holoX 아지트 (`21×15칸`) + Full Astra 순정 1× 15종 완료 (B그룹 4호)**: 실제 홀로도리 「holoX アジト」 외관(Seesaa Wiki)·전격온라인 6기생 공식 스샷 8종 크롭을 `references/`에 확보·첨부해 `astra_batch.mjs` 8병렬(93초 + 3종 리롤 43.8초, `32색`, `ruler=0.9180-1.0000`)로 전 15종(`holox_base_dome` `130×110`, `holox_gate_arch` `108×72`, `koyori_pup_pedestal`, `plusmate_pedestal`, `pokobee_statue`, `steel_thruster_pod`, `pa_speaker_pole`, `crimson_hawk_flag`, `holox_bollard_lamp`, `laplus_throne`, `lui_command_desk`, `koyori_lab_bench`, `chloe_orca_locker`, `iroha_katana_rack`, `holox_bench` `60×23`) 순정 1× 제작 + 북측 돔 요새·비대칭 서쪽 지휘 윙·동쪽 연구호위 윙·남측 하모니 가든 잔디 중정 및 CAUTION 벙커 관문을 결합한 비정형 대형 `21×15` 비밀기지 + 팔각 보라 X 지휘 데크·건메탈/네온 8방향 외벽 적용. 15/15 로드 + 40/40 시드(`interiorWalkable 175`, 닫힘 차단, `?art=code` 폴백, `errors: []`, `badResp: []`) 통과.
> - **DEV_IS 고정지형 `preview/dev-dcss01/` 홀로도리 원작 고증 비정형 대형 쵸베리바 (`21×15칸` · 정면 「超VeryBad」 본관) + Full Astra 순정 1× 15종 완료 (B그룹 5호 최종 · JP 메인 던전 고정지형 10/10 완주)**: 실제 홀로도리 「超VeryBad」 외관(Seesaa Wiki)·노상 스모그 전경(`もくもくマニア`) 7종 크롭을 `references/`에 확보·첨부하고 사용자 피드백을 반영해 기울기 없는 100% 수평·수직 정면 본관 `choberiba_livehouse`(`123×108`) + 중복 간판 없는 낮고 깔끔한 뒷골목 정문 아치 `choberiba_gate_arch`(`67×38`) + 건물 비율에 맞춘 노상 소품(`flowglow_shades_mascot` `35×48`·`street_steam_vent` `27×30`·`livehouse_a_frame` `18×23`·`street_traffic_signal` `14×56`·`graffiti_utility_box` `21×36`·`urban_cable_pole` `37×75`) + 인간 스케일 ReGLOSS 5인 & FLOW GLOW 설비(`ao_manga_easel` `64×44`·`raden_art_gallery` `61×58`·`kanade_synth_stage` `54×41`·`ririka_ceo_desk` `63×41`·`hajime_boombox_rig` `52×42`·`flowglow_dj_booth` `59×45`) + 컴팩트 `dev_street_bench`(`56×25`) 전 15종 순정 1× 제작. 15/15 로드 + 40/40 시드(`interiorWalkable 182`, 닫힘 차단, `?art=code` 폴백, `errors: []`, `badResp: []`) 통과.

> 2026-12-04 잔향도시 11-14층 **Astra + `agent-sprite-forge` 29종 + 대형 콘크리트 판석 구현 (최종 컨펌 대기 · `curtain_entrance` 톤다운 예정)**: `preview/broadcast-street01/` (뒤틀린 방송 거리). 중계차(`ob_van` `94×77`), 14층 커튼콜 입구(`curtain_entrance` `91×64` — 사용자 피드백: 너무 화려함 → 덜 화려한 백스테이지 톤으로 재제작 예정), 11-12층 지하무대 입구(`stage_entrance` `32×24`), 바닥 소품 11종(카메라·모니터 랙 가동/파손·플라이트 케이스·케이블·조명 점등/소등·카트·위성 안테나·슬레이트·차단봉), 외벽 장식 15종(`ON AIR` 점등/소등·방음창 정상/파손·환기구·스피커·송출 단자함·CCTV·방송국 로고·편성표 정상/고장·포스터·케이블 덕트·13/14층 2칸 노이즈 스크린) 총 **29종** Astra + `pixel_look.py cast`(32색, `ruler=0.9556~1.0`, `warnings=[]`) + `32×32/64×32` 대형 콘크리트 판석 바닥 적용. 160/160 맵 + `broadcast-stage01` 교차 로드 통과.

> 2026-12-04 잔향도시 8-10층 **Astra + `agent-sprite-forge` 51종 + 대형 신사 석판 바닥** 완료·승인: `preview/city-festival-dcss01/` (끝나지 않는 축제). 22px 빛바랜 황토 회벽·테라코타 벽돌 기단·D-1 `28×32px` 삼나무 양개문·`32×32/64×32` 대형 신사 석판 16종·360° 독립 랜덤워커 벽/바닥 균열·9-10층 `FloorOvergrowth` 위에 중앙 야구라 무대 2종(정상 `92×97` 원본 1x / 10층 비대칭 붕괴), 홀로멤 포장마차 20종(마츠리·스바루·아키로제·구라·츠즈리·라미·와타메·오카유·폴카·미코 정상 10종 + 10층 파손 10종 전원), 바닥 소품 19종(제등 기둥 홍/크림/파손, 노보리 홍/청/금/찢김, 가면 진열대 정상/파손, 이끼 석등롱 점등/소등, 축제 수레 정상/전복, 태고 북 정상/찢김, 사카다루 술통, 붉은 천 평상 정상/헤짐, 꺼진 초롱 잔해), 외벽 장식 10종(초롱줄·홍백막·격자 창지문·목재 게시판·처마 등롱 각 8층 정상/10층 파손) 총 **51종 전부** Astra 생성 + `pixel_look.py cast`(32색, `ruler=0.884~1.0`, `warnings=[]`)로 전환. 8-10층 × 40시드 **120/120 맵**(파손 포장마차 `0%→25%→100%`, 오류 0) 통과.

> 2026-12-04 잔향도시 4-7층 **Astra + `agent-sprite-forge` 27종 + 대형 테라조 판석 비반복 바닥** 완료·승인: `preview/city-market-dcss01/` (굿즈 상점가). 22px 상업용 패널 외벽·D-1 `28×32px` 샴페인스틸 유리 양개문·`32×32/64×32` 대형 상업용 테라조 판석 16종·360° 독립 랜덤워커 벽/바닥 균열·7층 `FloorOvergrowth` 위에 바닥 소품 17변형(`arcade_lamp` 3종·`gacha_bank`·`acrylic_showcase`·`cargo_rolltainer`·`apparel_rack` 정상/7층 빈행거·`badge_pegboard`·`plush_wagon`·`poster_bin`·`folding_crates`·`boxes` 개봉/밀봉·`shopping_bags`·`recycling_bin`·`trash_bags`) 및 외벽 쇼윈도·셔터·간판 10종(`wall_acrylic_window`·`wall_shirt_window`·`wall_goods_awning` 청록/크림슨·`wall_poster_wall`·`wall_half_shutter`·`wall_closed_shutter` 정상/노후·`wall_arcade_sign`·`wall_shutter_box`) 총 **27종 전부** Astra 생성 + `pixel_look.py cast`(32색, `ruler=0.957~1.0`, `warnings=[]`)로 전환. 4-7층 × 40시드 **160/160 맵**(셔터 비율 20%→34%→68%→86%, 오류 0) 통과.

> 2026-12-04 잔향도시 1-3층 **Astra + `agent-sprite-forge` 18종 + 대형 판석 비반복 바닥** 완료·승인: `preview/city-street-dcss01/` (공연장 앞 거리). 네온(추리·`cast`·렌더 연동·검증) + 아스트라(`gpt-6.2-astra`, `read-only` 제약 없는 16비트 도트) 협업 워크플로 확정. 22px 프리캐스트 콘크리트 벽·D-1 아치형 유리 양개문·`32×32/64×32` 대형 석재 판석 16종 비반복 바닥·360° 독립 랜덤워커 벽/바닥 균열·3층 `FloorOvergrowth` 위에 거리 소품 12변형(`lamp_cyan/pink/gold` 68px·`vending_wide/twin` 50px·`kiosk_sign` 46px·`queue_fence` 60×23·`street_bench` 60×29·`planter` 30×26·`delivery_boxes` 29×28·`traffic_cones` 29×16·`trash_bin` 24×22) 및 외벽 6종(`wall_live_poster`·`wall_ticket_window`·`wall_venue_monitor`·`wall_ac_unit`·`wall_vent`·`wall_power_box`) 총 **18종 전부** Astra 생성 + `pixel_look.py cast`(32색, `ruler=0.97~1.0`, `warnings=[]`)로 전환. 하위 볼트 교차 로드(18/18, 오류 0) + 120/120 맵 통과.

> 2026-12-04 최신 돌죽 32×32 Full `agent-sprite-forge` 리디자인 확정: `preview/gamers-dcss01/` (JP 게이머즈 고정지형 · 게이머즈 폐역 & 야외 붉은 벽돌 해안 광장 `17×13칸`). **영구 Full `agent-sprite-forge` 도트 표준(`scripts/sprite-forge/README.md`) 최초 전체 적용** — 32×32 반복 바닥(16종 석재 역사·오크 역무실·붉은 벽돌 광장·침하 폐선로)·8방향 코발트 지붕 코핑·반투명 유리 지붕만 코드로 유지하고, 외관·내부 **17종 오브젝트 전부**(`hatotaurus-onigirya.png` 102×73, `sukonbu-okayu-mascots.png` 83×57 + `assets/forge/` 15종: `kiosk`, `koronesuki`, `notice_board`, `train`, `signal`, `mio_desk`, `okayu_vending`, `korone_arcade`, `sukonbu_counter`, `ticket_gate`, `chest16`, `signpost`, `cabinet`, `chair`, `park_bench`)를 DCSS `statue_angel.png` 격자 기준 `pixel_look.py cast`(32색, `warnings=[]`) 1x PNG로 일괄 제작·통일. 홀로도리 ゲーマーズステーション 원작 외관(하토타우로스 & 죄수 오니기랴, 스콘부·오카유 고양이 유리 정류장, 코로네스키 벤치, 4인 머리 게시판, 보물상자 #16, 「1000本ノック」 `ミオ` 뒷문)과 폐역 내부(구형 전동차·흰여우 신호등·미오 타로 데스크·오카유 자판기·코로네 아케이드/코로네빵·스콘부 안내대) 결합. 1-3층 80×70 거리 랜덤 삽입 40/40 시드(실내 60칸·야외 광장 47칸·닫힘 완전 차단) 통과. 기존 코드 기반 완료 고정지형 4종(`holohome`, `mountain`, `dining`, `theater` 잔여 소품) 및 거리 소품도 순차적으로 동일 Full `agent-sprite-forge` 표준으로 전환 예정.

> 2026-12-03 최신 돌죽 32×32 하이브리드 리디자인 확정: `preview/theater-dcss01/` (JP 2기생 고정지형 · HOLO 시네마즈 비정형 상영관 & 돌출 아치 입구 `17×13칸`). **영구 2-Way 하이브리드 도트 파이프라인(`scripts/sprite-forge/README.md`, `pixel_look.py` MIT 내재화) 최초 적용** — 건축·8방향 코핑·16종 등방성 벨벳 카펫·모듈 객석/무대는 `<canvas>` 코드로 정밀 제어하고, 시그니처 거대 마초 스바루도 오리 동상(`assets/macho-subarudo-duck.png`, `116×72px`, 32색, DCSS `statue_angel.png` 격자 기준 `rulerEqualShare=1.0`, 초코 마녀모자·쇼콜라·양주먹 봉 파지)은 `agent-sprite-forge` 1x 격자 스냅 PNG로 뽑아 전·후면 레이어(파란 봉·현수 줄·「ちょこ刑事」/「余はつらいよ」 32px 영화 배너·숯색 리브 아치·붉은 캐노피·버건디 양개문)와 픽셀 단위로 결합. 실내는 홀로도리 원작 고증(7칸 발광 스크린·빨강/검정 줄무늬 커튼·목재 풋라이트 무대, 금빛 바닥 트림·LED 계단·3색 객석 마젠타/머스터드옐로우/청록+팝콘통, 금테 사인지, 초코 박쥐날개 하트 분장대·아야메 오니가면/포요요·스바루 3D안경 축음기·대나무 보물상자 #15·청록 오리 난간·푸른 광선 영사기) 반영, 1-3층 80×70 거리 랜덤 삽입 40/40 시드(실내 통행 108칸·닫힘 완전 차단·캐시 재로드 검증) 통과.

> 2026-12-03 최신 돌죽 32×32 리디자인 확정: `preview/dining-dcss01/` (JP 1기생 고정지형 · 비정형 비스트로 & 남서 야외 테라스 중정 `16×12칸`). 홀로도리(hololive DREAMS) 타라후쿠 저니 외관·실내 고증 반영 — 8방향 자동 비트마스크 스콘부 화이트 지붕 코핑, 푸른·금색 물결 어닝 & 분홍 리본 + 거대 에비프라이온(마츠리)·사과 로제대(아키로제), 노란 하아톤 & 검은 타란툴라 대형 사과나무·야외 비스트로 테이블·A자 칠판·선인장 화분, 스콘부 귀·오망성 모자·"Cheers" 맥주잔 간판이 올라간 붉은 양개문 + 아치형 비스트로 창, 네이비/크림(홀)·크림/베이지(주방)·사암 판석(테라스) 16종 비반복 바닥, 올리브그린·레드 L자 카운터(도넛 진열장+스콘부, 타란툴라 라멘+하아톤, 에비프라이온 접시, 로제대+맥주잔, 과일 타르트) & 3종 카운터 매트·스툴, 5인 초록 사과 의자 원형 테이블, 붉은 다이닝 벽·초록 잎 가랜드, 오픈 키친(싱크·2단 발광 데크 오븐·1기생 자석 냉장고·조리 아일랜드·사과 상자·오크통). 1-3층 80×70 거리 랜덤 삽입 40/40 시드(실내 79칸·테라스 10칸·닫힘 완전 차단) 통과.

> 2026-12-03 최신 돌죽 32×32 리디자인 확정: `preview/mountain-dcss01/` (JP 0기생 고정지형 · 비정형 다면 암벽 협곡 공원 `15×12칸`). 홀로도리(hololive DREAMS) 붉은 사암 페이스락 콘셉트 반영 — 222×86px 일체형 0기생 5인(토키노 소라·로보코상·AZKi·사쿠라 미코·호시마치 스이세이) 단색 테라코타 사암 암벽 부조(5인 눈동자 간격 9px 통일·자연 퇴적 암반 일체화), 16종 회전 비반복 붉은 사암 협곡 바닥 + 사암 판석 전망대·Y자 산책로, 2단 붉은 사암 옹벽 & X자 목재 난간 + 양쪽 보행 계단 순환 동선, 54px 협곡 사구아로 선인장·황금 횃불 기둥·철제 랜턴 가로등·지붕형 공원 안내판·다크우드 벤치·사암 바위 & 용설란, 3칸 목재-석조 아치 공원 게이트. 8방향 자동 비트마스크 협곡 절벽 코핑 적용, 1-3층 80×70 거리 랜덤 삽입 40/40 시드(실내 통행 74칸·닫힘 완전 차단) 통과.

> 2026-12-02 최신 돌죽 32×32 리디자인 확정: `preview/holohome-dcss01/` (1층 확정 고정지형 · 비정형 계단형 대저택 `15×12칸`). 홀로도리(hololive DREAMS) 실제 로비 배치 반영 — 16종 회전 비반복 크림-상아 대리석 바닥, 3칸 시그니처 아치 입구(D-1 접힘 양개문) + 반원형 붉은 웰컴 러그, 북쪽 돌출 갤러리(`"なかよくしろ"` 현판·아치창·양갈래 청록 카펫 대계단 날개·전용 2층 하행 계단), 중앙 청록 라운지 카펫 + 정·후면 사파이어 소파 + 월넛 테이블, 서쪽 원형 카페 테이블·걸어 오르는 좌식 다다미 단상(코타츠·장기판), 동쪽 포스트잇 칠판·원형 러그 TV/핑크 미니냉장고/전자레인지/2인 소파·우산꽂이·글로브 플로어 램프. 8방향 자동 비트마스크 외벽 코핑 적용, 1층 80×70 거리 랜덤 삽입 40/40 시드 통과. 향후 고정지형은 네모 박스 대신 테마별 비정형 실루엣을 기본으로 제작한다.

> 2026-11-09 최신136: 사용자는 **기존 아치 입구 선호**. 입구96×48 원본 바이트 동일, 외벽만 같은 상아색에 맞춤. 새 낮은 평문 초안 미사용. TV는64×64로 재제작·충돌 폭2칸.48지도·왕복/저장·입구 동일 검사 통과. 사용자 검토 대기·엔진 미적용. 아래는 이전 기록.

> 2026-11-09 최신135:134는 너무 단순하다는 피드백.13×11 크기에 전용 아치 입구·상아색 몰딩·민트 창틀·벽 조명 복구,소파2·책장·TV 코너 추가. 큰 계단/발코니 제외.48지도·입구 개폐·계단 왕복/저장 통과. 사용자 검토 대기·엔진 미적용. 아래는 이전 기록.

> 2026-11-09 최신 미술134: 사용자가133의 이질감·과한 요소를 지적. 대형 건축 장식 제거,13×11칸으로 축소, 기존 던전 질감에 소파·작은 테이블·TV·화분만 배치.1층 확정/전용 아래 계단/왕복·저장 유지.48지도 검사 통과, 사용자 검토 대기·네이티브 미적용. 아래133 등은 이전 기록.

> 2026-11-09 최신 미술: `preview/holohome133/`. 실제 홀로도리 사진 참고, 크림색 외벽/매립 입구·대리석 로비·양갈래 건축 장식 계단·파란 소파·좌식 공간·TV 코너.17×13칸,1층 확정/내부 전용 아래 계단 유지(local8,3).48지도와 계단 왕복·저장 검사 통과, 홀로홈 밖 픽셀 변경0. 사용자 검토 대기·네이티브 미적용. 아래132 등은 이전 기록.

> 2026-11-09 최신 방향: 고정지형은 권역 제한 없는 공용 풀로 변경. facility-pool131은 기존9종/미제작33종의 제작 목록과 추첨 계획이며 신규 도트·실제 EN/ID 배치는 아직. 다음 제작은 EN 프로미스 타워. 8층 랜덤 배치는festival130(브라우저 공통StreetGen의 축제 프로필, 네이티브 미통합). 1~7층은city-street124/city-market124, 축제 공용 소품7종은festival129, 멤버 포장마차5종은festival128, 벽 개별 샘플은festival125. 아래4~7층 초기 초안 설명은 당시 기록입니다.

# 잔향도시 구간별 도트·구조 진행

2026-11-09 추가: `preview/holohome132/`에1층 확정 홀로홈17×13칸과 전용 아래 계단 도트·브라우저1↔2층 연결.24시드×2층48지도 검증, 도트 사용자 검토 대기. 공용42후보와 별도 확정 슬롯이며 일반 랜덤 시설 추가 출현은 가능. 실제 네이티브 엔진 미적용.

2026-11-04. 회사에서는 브라우저 시안만 진행한다. 몹·아이템 및 엔진 적용은 후순위.

| 층 | 확정된 구간 테마 | 현재 상태 |
|---|---|---|
| 1~3 | 공연장 앞 거리 | `preview/city-street-dcss01/` Full `agent-sprite-forge` 18종 전환 완료·승인(2026-12-04). 22px 프리캐스트 콘크리트 벽(4px 난간 테두리·층별 균열)·보도블록·D-1 `28×32px` 아치 유리 양개문 + 18종 1x DCSS 격자 스냅 PNG(라이브 배너 가로등 3색·자판기 2종·키오스크·대기 펜스·벤치·화분·반입 상자·안전 콘·분리수거함·외벽 장식 6종), 120맵 검증 및 하위 볼트 교차 로드 통과. |
| 4~7 | 굿즈 상점가 | `preview/city-market-dcss01/` Astra + Full `agent-sprite-forge` 27종 + 대형 테라조 판석 전환 완료·승인(2026-12-04). 22px 상업용 패널 외벽·D-1 `28×32px` 샴페인스틸 유리 양개문·`32×32/64×32` 대형 테라조 16종·360° 랜덤워커 균열·7층 `FloorOvergrowth` + 27종 1x DCSS 격자 스냅 PNG(바닥 소품 17변형 + 외벽 쇼윈도·셔터·간판 10종), 160맵(셔터 20%→86%) 검증 통과. |
| 8~10 | 끝나지 않는 축제 | `preview/city-festival-dcss01/` Astra + Full `agent-sprite-forge` 51종 + 대형 신사 석판 전환 완료·승인(2026-12-04). 22px 황토 회벽·테라코타 벽돌 기단·`32×32/64×32` 대형 신사 석판 16종·360° 랜덤워커 균열·9-10층 `FloorOvergrowth`·D-1 `28×32px` 삼나무 양개문 + 51종 1x DCSS 격자 스냅 PNG(야구라 정상/붕괴 2종, 홀로멤 포장마차 정상 10종 + 10층 파손 10종, 바닥 소품 19종, 외벽 장식 10종), 120맵 검증 통과. |
| 11~14 | 뒤틀린 방송 거리 | `preview/broadcast-street01/` Astra + Full `agent-sprite-forge` 29종 + 대형 콘크리트 판석 구현 완료(2026-12-04, 최종 컨펌 대기: 14층 `curtain_entrance` 덜 화려하게 톤다운 수정 예정). 22px 회청색 패널 외벽·`32×32/64×32` 대형 콘크리트 판석 16종·아치형 방음문 + 29종 1x DCSS 격자 스냅 PNG(중계차·커튼콜/지하무대 입구·바닥 소품 11종·외벽 장식 15종), 160맵 및 `broadcast-stage01` 교차 로드 통과. |

14층에서는 일반 하행 계단 대신 방송국 벽에 붙은 가로 두 칸짜리 커튼콜 입구가 한 곳 생성된다. 미리보기의 ‘커튼콜 입구’ 버튼으로 해당 위치를 볼 수 있다.

커튼콜은 총 5층, 두 파트로 확정했다.

- **A · 1~2층 백스테이지** — 끝없는 대기실과 암막 복도. 버건디 카펫을 따라 황동 번호판 문과 STANDBY 호출등이 반복되고, 복도와 방 입구에는 암막 커튼이 늘어진다. 2층에서 일부 호출등이 꺼지거나 깨지고, 벽면 벨벳과 암막 끝단이 해지며 카펫 마모가 드러난다. [시드별 층 전환 미리보기](../preview/curtain-call01/index.html)
- **B · 3~5층 막 뒤 무대** — 메인 커튼 뒤편. 먹보라 무대 바닥에 원형 스포트라이트와 센터 마킹 테이프가 보인다. 도르래·로프·모래주머니 너머로 막 아래 펜라이트 잔광이 샌다. 3층에서 4층으로 갈수록 원형 스포트라이트와 이전 구역의 세트 파편이 뒤섞인다. 5층에는 룬 3개에 대응하는 큐등이 달린 ‘끝나지 않는 앙코르’ 대문이 선다. (엔진 연동 시 스포트라이트 원 반경은 층 진입 시 `set_terrain_mapped`로 지형만 미리 밝혀 랜드마크로 쓰는 방안을 기록한다.)

무대 뒤편에 ‘끝나지 않는 앙코르’ 입구가 있다. 매 판 생성되는 위험 분기 2곳과 코요리의 비밀 연구소(구 금지된 굿즈 창고)에서 각각 룬 1개를 얻고, 이 룬 3개로 입구를 연다. 커튼콜과 앙코르의 룬 보상은 0개다.

**끝나지 않는 앙코르 · JP 피날레 3층** — 끝나지 못한 대형 3D 라이브 돔. 화려한 조명이 낡고 부서진 아레나 위에 남아 있다.

- **1~2층 · 부서진 앙코르 아레나** — LED 런웨이와 남보라 아레나 바닥, 빈 객석의 난간 너머 펜라이트 바다. 기울어진 스피커와 파손 트러스, 깨진 LED 타일 사이에 빛바랜 컨페티가 붙어 있다. 2층에서는 파손과 배선 노출, 빛 왜곡이 심해진다.
- **3층 · 피날레 메인 스테이지** — 남쪽 진입부는 시드별 절차 생성. 북쪽 절반은 Zot:5 hall_of_Zot에 대응하는 고정지형으로, 좌우 폐 모양 런웨이 회랑 두 곳이 중앙의 거대한 원형 메인 스테이지로 이어진다. 깨진 LED 아치와 무너진 트러스 사이에 피날레 오브가 있다.

[앙코르 시드별 미리보기](../preview/encore01/index.html) · [아레나·오브 클로즈업](../preview/encore01/encore-detail.png)

분기 허브 ‘방송 지하무대’는 5층이다. 매 판 잔향도시 11~12층 중 한 층의 열린 바닥에 정사각형 지하 계단이 한 칸을 차지한다. 방송 거리 미리보기에서 ‘방송 지하무대 입구’를 누르면 낮은 철제 테두리와 지하 계단을 확대해 볼 수 있다. 1~2층은 리허설 스튜디오, 3~4층은 무대 설비층, 5층은 지하 세트 하역장이다. 위험 분기 입구는 2층과 3층에 하나씩 생기고, 5층에서 코요리의 비밀 연구소(슬라임굴 대응, 3층)로 이어진다. 전체 캠페인 경로는 10룬 체계 기준 메가서킷 제외 58층으로 60층 상한 이내다.

이전 축제 뒷길 타일과 매립 구조물 시안은 `preview/festival-backlane01/`에 보관했다.

방송 지하무대 입구는 열린 바닥에 놓는 32×32px 정사각형 계단으로 확정했다. 리허설 스튜디오 1~2층은 목재 무대 바닥, 흡음 패널 벽, 매립형 조정실 창·장비 랙·셔터를 공용으로 쓴다. `preview/broadcast-stage01/`에서 층마다 따로 생성한 80×70칸 배치를 볼 수 있다. 무대 설비층은 3~4층을 한 세트로, 지하 세트 하역장은 5층을 한 세트로 제작한다.

리허설 스튜디오 1~2층 미리보기에는 8×6칸 유리 방송실을 넣었다. 기존 무대와 계단을 피해서 넓은 바닥에 배치하고, 외곽 통로와 오른쪽 출입구를 열어 둔다. ‘유리 방송실’ 버튼으로 확대할 수 있다.

1~2층에 카메라 리허설 세트(8×6칸)와 소품 보관실(6×6칸)을 추가했다. 리허설 세트에는 버저 달린 퀴즈쇼 참가자용 단상 3개가 있다. 소품 보관실에는 검은 장비 케이스, 배경천, 조명, 나무 상자, 케이블 릴을 두고 가운데 두 칸짜리 통로를 확보했다. 두 지형은 시드에 따라 위치가 달라지고, 미리보기에서 각각 확대할 수 있다.

3~4층 무대 설비층은 낡은 철제 벽과 콘크리트 바닥, 표시등 일부가 꺼진 조명 제어 콘솔, 덮개가 빠져 케이블이 드러난 매립 덕트를 공용으로 쓴다. 미리보기에서 층을 선택하고 조명 제어실과 케이블 덕트를 각각 확대할 수 있다.

3~4층 랜덤 맵에 벽에 붙은 무대 승강기와 2×1칸 조명 트러스 카트를 배치한다. 둘은 같은 작업 구역에 있고, 카트 옆과 승강기 앞에는 걸어갈 바닥을 남긴다. ‘승강기와 트러스 카트’ 버튼으로 배치 위치를 볼 수 있다.

3~4층 일반 벽 장식은 폭 2칸의 매립 환기팬과 전원 차단 레버, 폭 3칸의 무대막 보관 롤 중에서 뽑는다.

3~4층 조명 정비 구역에는 벽걸이 접이식 사다리와 스포트라이트 정비대를 함께 배치한다.

5층 지하 세트 하역장 미리보기는 대형 화물 리프트, 층 안에서 들어갈 수 있는 세트 보관창고, 금지된 굿즈 창고 분기 입구의 셔터를 랜덤 맵에 배치한다. 운반 레일과 지게차는 리프트 앞에, 배경판 팔레트와 운송 상자는 세트 보관창고 안에, 적재 표시와 운송 상자는 셔터 앞에 둔다. 입구와 작업 구역을 잇는 통로를 검증한다.

**코요리의 비밀 연구소 · 슬라임굴 대응 3층** (구 ‘금지된 굿즈 창고’에서 세계관 정합성을 위해 개편, 2026-12-01 브라우저 시안 사용자 승인):
- **공통 규칙**: 돌죽 원작의 부식벽 대신 **바닥의 초록 변이 점액 웅덩이 접촉 시 피해** 규칙을 채택했다. 벽면의 점액은 시각 연출이며, 1-3층 전 층에서 1칸 병목 배치 금지와 `hasSafePath()` BFS 검사로 입구에서 출구/룬까지 무피해 우회 경로를 100% 보장한다(층당 40시드 총 120맵 통과).
- **도트 구성**: 백은·분홍·황금 랩 격벽, 벽 장식 4종(조수군 경보 모니터·코요리 삼원 시약 공식 보드·분홍/하늘 순환 배관·폐시약 해치), 설비 8종(분홍 시약 연구대·조수군 슬라임 배양조·파손 빈 배양조·삼원 플라스크 선반·미니 슬라임 케이지·holoX 기재 상자·스테인리스 시약 카트·시약 드럼 5종 베리에이션), 마요네즈 병 이스터에그를 제작했다.
- **1-2층 (절차적 생성)**: 1층 시약 조제층(분홍 시약 연구실·슬라임 배양실·실패작 분류실), 2층 배양조 폭주층(배양조 파손 구역·대형 촉매 배양실). 5층 셔터 미리보기와 같은 시드로 왕복한다.
- **3층 극비 핵심 실험실 (고정형 팔각 격리 사일로, `Slime:5` 대응)**: 동서남북 돌출 격납 베이 4곳(북·서·동 중 시드별 입구 계단 배치), 방사형 격벽 기둥 8개, 대각선 대형 점액 호수 4개가 중앙 28×24 핵심 실험 아레나와 10×8 극비 코요리 룬 보관고(코요테 귀 왕관 + 삼원 시약 룬 제단)를 감싼다.
- 미리보기: [코요리의 비밀 연구소 1-3층](../preview/forbidden-goods01/index.html) · [도트 요소 시트](../preview/forbidden-goods01/sheet.html) (기존 `broadcast-stage01` 연결 호환을 위해 폴더 경로 `preview/forbidden-goods01/` 유지).

입출고 검수 창구는 굿즈 창고 셔터 옆 벽에, 지게차 충전기는 리프트 작업 구역의 주차선 가까운 벽에 배치한다.

5층 일반 벽에는 화물 고정 스트랩 걸이와 충격 방지대를 뽑는다. 검수 창구 앞에는 밟고 지나갈 수 있는 팔레트 저울을 배치한다.

5층 보상 고정지형 시안은 침수된 송출 설비실, 철거 중인 거리 세트, 폐쇄된 공개방송 스튜디오, 홀로그라 사무실, 송신 안테나 정비실, 식생 촬영실, 필름 보존고, 거울 분장실, 모형 철도 촬영장, 비상 발전실의 10종이다. 시드로 한 곳을 골라 하역장의 기존 통로와 연결한다. 고정지형이 실제로 차지하는 칸에 건축을 배치하고 입구 주변의 기존 구조와 하역장 콘크리트·벽 마감을 이용한다. 안쪽에 해당 공간의 재질과 소품을 더한다. 경비 위치와 보상 상자를 배치하며 실제 적·아이템은 플레이 구현 단계에서 연결한다.

보상 지형의 외곽 면적은 648~1,320칸으로 80×70칸 지도에서 11.6~23.6%에 해당한다. 폐쇄된 공개방송 스튜디오(25×45칸)는 방청 대기줄, 표 검사 개찰구, 계단식 객석, 라이브 무대를 지그재그 통로로 잇는다. 송신 안테나 정비실(21×45칸)은 좁은 발판을 꺾어 지나간다. 필름 보존고(18×36칸)는 선반 열 사이로 우회한다. 모형 철도 촬영장(44×30칸)은 순환 선로를 중심으로 넓게 둔다.

각 보상 지형에는 전용 벽 장식과 두 칸짜리 바닥 설비를 추가했다. 바닥 설비는 각 작업 구역에 묶으며 벽 장식은 설비 주변의 벽을 골라 서로 떨어뜨린다. 5층을 생성할 때 보상 지형의 통로를 확보한 뒤 화물 리프트와 세트 보관창고를 자리 잡고, 계단·셔터·보상까지 연결되는지 확인한다.

1~5층 미리보기는 문을 배치한 뒤 층당 10~15개를 목표로 벽 장식을 배치한다. 장식이 차지하는 가장 가까운 칸 사이가 4칸 이상 되게 하고, 이미 배치된 장식과 가장 멀리 떨어진 후보를 우선한다. 장식 종류는 층별 가중치를 따라 정한다. 폭이 맞고 앞을 걸을 수 있는 벽만 쓰며 계단, 문과 전용 설비는 피한다. 자리가 부족하면 배치한 만큼 표시한다. 1~2층은 매립 창·장비 랙·셔터·패치 패널·무선 장비 충전 선반을 뽑는다.

3~5층은 넓은 빈 바닥에 6×4칸 보조 작업 구역을 만든다. 3~4층은 조명, 배선, 승강기, 정비 설비 주변에 케이블 릴과 장비 케이스, 조명과 카트를 배치한다. 5층의 적재 대기·창고 정리·검수 대기 구역은 리프트·세트 보관창고·굿즈 창고 셔터에서 걸어서 닿는 위치에 배치한다. 구역 네 면에 걸을 수 있는 공간을 확보한다.

1~5층 브라우저 미리보기는 한 칸짜리 통로 중 양옆에 벽이 있는 자리에 아치형 문을 배치한다. 해당 자리가 없으면 같은 시드에서 파생된 후보 지도를 차례로 확인한다. 문은 계단, 벽 장식, 고정 설비 주변을 피한다. 1~2층은 방송 거리 방음문, 3~4층은 보강판과 통풍구가 있는 철제 설비문, 5층은 안전색 띠가 있는 하역장 문을 쓴다. 가로·세로 벽 연결과 문 크기를 공용으로 쓴다.

#### 한 칸짜리 아치형 출입문 제작 기준 (2026-12-01 확정 D-1 규격)

향후 모든 층의 1칸 아치형 출입문은 잔향도시 1-3층(`city-street-dcss01`)에서 사용자 승인을 받은 **D-1 동일 크기 규격**을 기준으로 제작한다.

- **가로·세로 동일 문 크기 (`28×32px`)**: 가로문과 세로문 모두 동일한 `28×32px` 아치형 양개문 스프라이트를 타일 중앙(`x = 2..29`)에 배치한다.
- **가로문 (`horizontal`, 좌우 벽)**: 양옆 22px 벽면이 통로 안쪽으로 `2px`씩(`x = 0..1`, `x = 30..31`) 돌출되어 문틀을 감싸고, 아치 곡선 위 모서리도 인접 벽면 픽셀로 빈틈없이 이어 붙인다.
- **세로문 (`vertical`, 위아래 벽 · D-1)**:
  - 위쪽 벽 타일(`y - 1`)은 바닥과 떨어진 22px 정면 벽(뜬 뒤벽)을 그리지 않고, **콘크리트 지붕 슬래브 + 하단 4px 가로 난간 캡(`y = 28..31`)**으로 마감한다.
  - 문 타일(`y`) 양옆은 위·아래 난간 테두리와 연속되는 `2px` 돌출 난간 기둥(`x = 0..1`, `x = 30..31`)과 아치 어깨 콘크리트 스팬드럴로 빈틈없이 감싼다.
  - 아래쪽 벽 타일(`y + 1`)은 자기 상단 4px 가로 난간 테두리(`y = 0..3`)를 그대로 이어 그려 이중 밑선 없이 문 하단과 밀착시킨다.
  - 1칸 두께 세로 벽 지붕에는 미세한 슬래브 패널 질감을 넣어 단색 검정 구멍 위에 문이 떠 보이는 느낌을 방지한다(넓은 벽 내부는 깔끔한 단색 유지).
- **열림·닫힘 표현**: 닫힘 하단은 `1px` 접지선으로 마감하고, 열림 상태에는 하단 문턱선 없이 바닥이 자연스럽게 통하며 양쪽 문틀 안으로 접힌 `4px` 문짝과 아치 상단 내부 천장 음영(`2-3px`)을 넣는다.
- **공통 바닥·균열·스케일 필수 기준 (향후 모든 맵/바닥 제작 시 필수 적용)**:
  1. **16종 회전 바닥 타일 믹서 (`RandomFloor` 방식)**: 기본 4종 바닥 패턴 × 90° 회전 4방향 = 16종을 32비트 좌표 해시로 혼합 배치한다. 단일 타일 격자 반복과 어두운 바닥 위 `1-2px` 밝은 잡티 점을 금지한다.
  2. **360° 독립 랜덤워커 외벽·바닥 균열 (`Wear110` 방식)**: 타일 단위 동일 균열 스텐실 반복을 금지하고, 실금·꺾임·분기·깊은 틈/모서리 파임 4형태를 360° 임의 각도로 맵 전체에 독립 생성한다.
  3. **틈새 새싹·이끼 (`FloorOvergrowth`)**: 노후·폐허 구간에는 `preview/floor-overgrowth.js`의 20종 비반복(10형×좌우반전) 틈새 새싹을 국소 최솟값 해시로 인접 중복 없이 얹는다.
  4. **대형 시설물 스케일 위계 & 유기적 벽 밀착 배치**: 대형 시설물(가로등 60px, 대형 자판기/가챠/진열장/롤테이너 2칸×42-46px, 키오스크/후드랙 38px)과 소형 소품(분리수거함·쇼핑백 20px) 간 높이 대비를 명확히 두고 Y좌표 위→아래 정렬로 렌더링한다.

(기존 호환 참고: 구 `DoorFit159` 26px 수직 맞춤 기준은 `broadcast-stage01/vertical-door-offset.png` 및 `doorfit159/`에 보존.)

현재 검토: http://127.0.0.1:8797/city-market01/

## 던전 소품 공통 배치 기준

- 벽 장식은 80×70칸 지도에서 층당 10~15개를 기준으로 삼는다. 장식이 차지하는 가장 가까운 칸끼리 최소 4칸을 띄우고, 이미 장식이 있는 곳과 멀리 떨어진 벽부터 고른다.
- 바닥 소품은 테마와 용도가 맞는 설비 주변에 묶어 놓는다. 리프트 앞에는 운반 장비와 적재 상자를, 정비대 주변에는 장비 케이스와 부품을 놓는 식이다. 소품이 모인 구역끼리는 떨어뜨려 층 전체에 분산한다.
- 소품의 실제 점유 칸을 기준으로 문, 계단, 고정지형과 겹치지 않게 한다. 배치 후 주요 통로와 계단까지 걸을 수 있는지 확인하고, 같은 시드에서는 같은 배치를 재현한다.

## 상점가 초안

- 4층 상점가 초입: 큰길·광장 비중이 높고, 열린 진열창과 상품 랙 배치.
- 5층 진열 골목: 더 좁은 골목, 상점 전면과 상품 랙 밀도 증가.
- 6층 배송 뒷골목: 적재 공간과 배송 상자 비중 증가, 연결된 우회 길 유지.
- 7층 셔터 거리: 닫힌 셔터 비중 증가, 좁은 골목과 반복 우회 연결.

층별 소제목과 수치는 검토용 초안이다. 구간 테마 이름은 기존 전체 루트 설정을 유지했다. `city-market01.json`이 층별 구성 원본이다.

이미지 생성 도구로 셔터·진열창64×32 전면1개, 상품 랙32×32, 배송 상자32×32를 만들었다. 기존 벽·바닥·승인 계단12/06을 유지했다. 원본 PNG·프롬프트는 미리보기 assets와 prompts.json에 보관.

`scripts/prepare-city-market-preview.py` 다음 `scripts/install-market-art.py`로 시안을 재구성한다. 배치 모듈 `market-generator.js`는 프로파일이 반영된 공통 생성기에서 구조를 만든 뒤, 벽 전면과 낮은 고체 소품을 놓는다. 각 소품마다 연결성을 검사해 바닥이 단절되면 되돌린다. 새로운 도트는 실제 게임에 적용하지 않았다.

검증: `scripts/check-city-market-preview.cjs`. 4개층×30지도=120개 연결성, 결정적 생성, 계단 도달 가능, 몹/보상 없음, 모바일 가로 넘침 및 브라우저 오류 검사 통과. 결과 `preview/city-market01/browser-validation.json`.
