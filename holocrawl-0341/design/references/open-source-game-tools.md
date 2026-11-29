# 오픈소스 게임 개발 도구 참고 목록

홀로돌죽은 칸 단위로 이동하는 2D 턴제 게임이다. 아래는 도구별 용도와 이 프로젝트에서 검토할 지점을 정리한 목록이다.

| 도구 | 용도 | 홀로돌죽에서의 검토 |
| --- | --- | --- |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) | 강체 물리, 충돌 감지 | 칸 단위 이동과 충돌에는 현재 규칙으로 충분하다. |
| [Terrain3D](https://github.com/TokisanGames/Terrain3D) | Godot 4용 3D 지형 편집 | 3D 지형이 필요한 별도 작업용. |
| [Material Maker](https://github.com/RodZill4/material-maker) | 절차적 텍스처 제작, 3D 모델 페인팅 | 우선 비교 후보. 낡은 콘크리트와 닳은 금속의 반복 텍스처를 제작해 기존 도트에 맞춘다. |
| [Effekseer](https://github.com/effekseer/Effekseer) | 파티클 이펙트 편집과 재생 | 혜성 꼬리, 잔광 등 권능 연출 후보. 게임 안에서 재생하려면 런타임 연동을 검토한다. |
| [Voxel Tools](https://github.com/Zylann/godot_voxel) | Godot용 편집 가능한 복셀 지형 | 3D 복셀 지형이 필요한 별도 작업용. |
| [Recast Navigation](https://github.com/recastnavigation/recastnavigation) | 내비게이션 메시 생성, 경로 탐색, 군중 이동 | 현재 맵은 타일의 통행 여부를 기준으로 경로를 확인한다. |
| [ozz-animation](https://github.com/guillaumeblanc/ozz-animation) | 골격 애니메이션 재생과 블렌딩 | 골격을 가진 모델을 쓸 때 검토한다. |
| [The Forge](https://github.com/ConfettiFX/The-Forge) | 멀티플랫폼 그래픽 개발 프레임워크 | 렌더링 기반을 새로 검토할 때 참고한다. |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) | 3D 메시의 용량과 렌더링 최적화 | 3D 모델을 쓸 때 검토한다. |
| [FastNoise2](https://github.com/Auburn/FastNoise2) | 절차적 노이즈 생성 | 같은 시드에서 얼룩·균열이 군데군데 모이는 장식 분포 후보. 방 배치와 통행 판정은 기존 맵 규칙으로 다룬다. |

회사에서 먼저 볼 후보는 Material Maker다. 다음 맵의 초안에서 동선을 걸어 본 뒤, 잔향도시 기존 바닥과 같은 크기·팔레트로 낡은 콘크리트 변형 한 장을 만들어 같은 맵에서 비교한다. 벽·바닥 구분, 같은 타일을 반복했을 때 이음새, 소품 가시성을 확인한다.

현재 상태는 도구 조사 메모다. 도구 채택은 비교 후 결정한다. 맵 설계와 플레이 검증 방법은 [Open Game Skills 참고 문서](open-game-skills/README.md)에 있다.

## Pixel Art Fixer · AI 소품 도트 후보

원본 이미지에 암시된 픽셀 칸의 간격을 추정하고 한 칸을 실제 1픽셀로 재구성하는 이미지 처리 도구다. 로컬에서 실행할 수 있는 오픈소스판의 라이선스는 MIT다. [공식 저장소](https://github.com/Retro-Diffusion/pixel-art-fixer) · [라이선스](https://github.com/Retro-Diffusion/pixel-art-fixer/blob/main/LICENSE) · [소개 게시물](https://x.com/aiiii498/status/2126879048525852688)

- **비교 대상**은 문에이스 카드 테이블이다. [1536×1024 원본](../../preview/moon-ace202/assets/table-source.png)에서 현재 [96×64 게임용 도트](../../preview/moon-ace202/assets/table-native.png)를 만드는 경로와, 같은 원본을 Fixer로 먼저 정리한 뒤 내보내는 경로를 비교한다.
- **비교 기준**은 96×64 캔버스, 16색, 투명 경계, 바닥에 닿는 위치다. Fixer가 추정한 해상도는 중간 결과로 보고, [기존 내보내기](../../scripts/prepare-moon202.py)와 같은 조건으로 맞춘 뒤 게임 배율에서 은색 테두리, 카드, 가느다란 다리가 어떻게 보이는지 확인한다.
- **검토 상태**는 공식 문서와 프로젝트 파일 규격 확인까지다. 실제 변환 결과는 비교 대기 중이다.

## Universal LPC · 잔향도시 NPC 도트 참고

몸체, 머리, 옷, 장비 도트를 레이어로 조합해 캐릭터 스프라이트 시트를 내보내는 도구다. 기본 프레임은 64×64이고 일부 무기 동작은 더 큰 프레임을 쓴다. [웹 생성기](https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/) · [공식 저장소](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) · [소개 게시물](https://x.com/aiiii498/status/2126956394150871112)

- **NPC 후보**는 holoX 연구소 연구원, 굿즈상점가 점원, 게이머즈 폐역 경비다. 가운과 고글, 앞치마와 명찰, 모자와 손전등처럼 실제 맵에서 역할을 구분해 주는 복장과 소품 조합을 잡을 때 참고한다.
- **게임 배율 비교**는 정지 자세 한 장부터 시작한다. 골라낸 자세를 한 칸 32×32에 맞춰 외곽선과 명암을 정리하고, 잔향도시 바닥 위에서 얼굴·소품의 가시성과 기존 캐릭터와의 비율을 확인한다.
- **라이선스**는 파츠마다 다르다. 초안은 CC0 파츠부터 살펴보고, 배포용으로 채택하는 조합은 생성기의 크레딧 내보내기나 공식 `CREDITS.csv`에서 파츠별 조건을 확인한다. [라이선스와 출처 표기](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator#licensing-and-attribution-credits) · [공식 크레딧](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/blob/master/CREDITS.csv)
