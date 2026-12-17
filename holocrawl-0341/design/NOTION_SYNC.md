# HoloCrawl Notion Planning Hub Auto-Sync Config

> **Workspace**: `현욱 정의 Notion` (`d94a5005-2340-4662-8f8c-44eefac5ef5e`)  
> **Project Home Page**: [HoloCrawl (홀로돌죽 · DCSS 0.34.1) 기획 허브](https://app.notion.com/p/43941bf387e981e2b56ee825af27e3a9?pvs=204) (`43941bf3-87e9-81e2-b56e-e825af27e3a9`)

## Source-of-Truth Boundary (Zero Double-Work)
- **GitHub (`mutstar/holocrawl`) = Source of Truth**: Code, pure-1× sprites, `design/dungeon-route01.json`, `design/gods0341.json`, `design/SD_STATUE_STANDARD.md`, `design/HOLOCRAWL_MASTER_CHECKLIST.md`, `design/CITY_DISTRICT_ART_PROGRESS.md`.
- **Notion Hub = Visual Board, Roster & Pre-Code Design Inbox**: Generation/member roster (`홀로멤 · 기수별 배정표`), zone & portal progress board (`던전 · 포탈 구역 보드`), and pre-code game system ideas / external resource bookmarks (`게임 시스템 기획 & 리소스 인박스`).

## Permanent Notion IDs
| Database | Page / DB ID | Data Source ID (`collection://`) | Key Views |
| --- | --- | --- | --- |
| **홀로멤 · 기수별 배정표** | `43941bf3-87e9-8140-a3c0-f4fc0948f3d8` | `collection://43941bf3-87e9-816f-9240-000b8ea05c1a` | `기수별 배정표` (`view://43941bf3-87e9-81ec-bede-000c189951bc`), `SD 동상 현황 보드` (`view://43941bf3-87e9-819e-98fa-000c17fba646`), `22신 등록 멤버 (22명)` (`view://43941bf3-87e9-8107-b823-000c9969e3b9`) |
| **던전 · 포탈 구역 보드** | `43941bf3-87e9-811c-b2b6-d51ae38df999` | `collection://43941bf3-87e9-8100-bf4f-000be3442424` | `카테고리별 구역표` (`view://43941bf3-87e9-815c-8eba-000c4cb95e8b`), `아트 등급별 보드` (`view://43941bf3-87e9-81e2-8744-000ceccd10ec`) |
| **게임 시스템 기획 & 리소스 인박스** | `43941bf3-87e9-8124-839a-d872b8db0052` | `collection://43941bf3-87e9-8127-97e4-000b17721b67` | `분류별 인박스` (`view://43941bf3-87e9-81ee-8cda-000ca5c1de9a`) |

## Automatic Post-Milestone Sync Checklist (For Every Future Agent Session)
Whenever the user approves and commits a new or upgraded HoloCrawl zone, SD character statue, member assignment, 22-god update, or external resource bookmark (and the `notion_notion` MCP server is connected):

1. **Update `던전 · 포탈 구역 보드`** (`collection://43941bf3-87e9-8100-bf4f-000be3442424`):
   - Set `"아트 등급"` (`6.3 작업중` → `6.3 완료`), update `"에셋 수"`, `"프리뷰 경로"`, and `"핵심 기믹 · 메모"`.
2. **Update `홀로멤 · 기수별 배정표`** (`collection://43941bf3-87e9-816f-9240-000b8ea05c1a`):
   - Add any newly assigned Hololive member (or update the existing row via `notion-search` / `notion-query-data-sources` so duplicates are NEVER created!).
   - Link `"담당 구역"` to the Zone's Notion page ID, update `"배정 역할"`, `"22신 등록"`, `"SD 동상 상태"` (`50px SD 완료` once a locked `48–51px` SD statue is installed), and `"마스코트 · 핵심 모티프"`.
3. **Update `게임 시스템 기획 & 리소스 인박스`** (`collection://43941bf3-87e9-8127-97e4-000b17721b67`):
   - Add newly bookmarked external resources or deferred polish memos, or mark resolved items `"GitHub 반영완료"`.
4. **Update Home Page Snapshot** (`43941bf3-87e9-81e2-b56e-e825af27e3a9`):
   - Refresh the concise `"현재 프로젝트 스냅샷"` bullets (`다음 6.3 업그레이드 대기` / `SD 동상 완료 수`) when major milestones complete.
