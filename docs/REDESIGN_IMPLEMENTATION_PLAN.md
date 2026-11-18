# 스타트업 백엔드 포트폴리오 재구성 — 구현 계획

- 작성: 2026-11-18. 상태: **구현 완료(2026-11-18), 미커밋.** 실행 결과·검증은 [PROGRESS](PROGRESS.md) “Backend Clean 재구성 + StayGate 추가”, 확정 디자인은 [DESIGN_SPEC §12](DESIGN_SPEC.md), 화면 검증은 [보고서](visual-validation/2026-11-18-backend-clean/REPORT.md). 계획과 달라진 점: R4–R8을 한 번에 구현, 라이트 `--subtle` `#646B64`, 데스크톱 Hero 근거 목록 오른쪽 열 배치(V1), 도식 컴포넌트 이름 `ProjectFlow`/`exec-flow-*`, `phase7` 프로젝트 그리드 기대값 2열 → 1열(카드 내부가 2열).
- 근거: [REFERENCE_ANALYSIS §10](REFERENCE_ANALYSIS.md#10-2026-11-18--깔끔한-스타트업-백엔드-개발자-레퍼런스), [DESIGN_SPEC §11](DESIGN_SPEC.md#11-2026-11-18-스타트업-백엔드-방향-제안-미구현), 실제 소스(`src/`), 테스트(`tests/`), Git 상태.
- 이번 작업 범위: 저장소 확인과 계획 작성. 앱 코드·패키지·서버·커밋·배포는 건드리지 않았다. 새 브라우저 조사는 하지 않았고, 레퍼런스 관찰은 §10의 기존 증거(`docs/reference-evidence/2026-11-18-backend-clean/`)만 인용한다.
- 관계: [PORTFOLIO_IMPLEMENTATION_PLAN.md](PORTFOLIO_IMPLEMENTATION_PLAN.md)(2026-11-01, 완료된 최초 계획)을 대체하지 않는다.

### 사용자 결정 반영 (2026-11-18)

| # | 결정 | 계획 반영 위치 |
| --- | --- | --- |
| ① 테마 | **라이트·다크 둘 다 지원, 사용자가 선택** | §4.1(토큰 2벌·전환 규칙), §5.1(`ThemeToggle`, `layout.tsx` head 스크립트), §6 R4b, §9 |
| ② 반복 재생 | **범위를 줄여 유지**(Hero·섹션 제목만) | §4.5 |
| ③ Hero 문구·CTA | **위임** → headline·intro는 승인 문구 유지, CTA 라벨만 “프로젝트 보기”/“연락하기”로 변경하고 receipt를 재생성 | §2, §5.1 `profile.ts`, §6 R5 |
| ④ Murmur 대조 | 저장소 `yuhoyuho/murmur` 제공(미완성). **비공개 저장소**, 기본 브랜치 `dev`, HEAD `3f14637`(2026-11-01). 핵심 파일 10개를 읽어 도식 단계를 코드로 확인 | §5.4 |
| ⑤ 프로젝트 추가 | **StayGate**(Notion “vacatio” 페이지 참고)를 두 번째 대표 프로젝트로 추가 | **§12 — 이 절이 §2·§5·§6의 프로젝트 1건 전제를 갱신한다** |

---

## 0. 확인한 기준 상태

| 항목 | 확인 결과 | 근거 |
| --- | --- | --- |
| Git | `main`, 최신 커밋 `02175ea`. 미커밋: docs 4개 수정(§10/§11 조사 기록), 미추적 `docs/phase5-evidence/detail-http-*.json`, `docs/reference-evidence/2026-11-18-backend-clean/` | `git status` |
| 스택 | Next **16.4.3**, React 19.3.1, Tailwind 4.3.3, TypeScript 6.0.3, Playwright 1.64.1, Node ≥24 | `package.json`, `node_modules/next/package.json` |
| 출력 | `output: 'export'`, `trailingSlash: true`, `images.unoptimized` (정적 export) | `next.config.ts` |
| 공개 콘텐츠 | 프로젝트 1건(Murmur), 기여 1건(ECC PR 4건), 경력 1건, 기술 7건, 프로필 1건. 모두 receipt digest로 승인 | `src/content/*.ts`, `validate.ts:58-61` |
| 홈 구조 | `IntroCover`(div) + `main > section` 7개(hero·projects·open-source·about·experience·skills·contact), h1 1개, h2 6개 | `page.tsx:9`, `PortfolioSections.tsx` |
| 메뉴 | 7개(Home·Projects·Open Source·About·Experience·Skills·Contact) | `layout.tsx:21` |
| 스타일 | 커스텀 클래스 중심 `globals.css` 655줄. Tailwind는 `@import`와 `@theme` 토큰 매핑만 사용, 유틸리티 클래스는 거의 쓰지 않음 | `globals.css:1-25` |
| 모션 | `HomeEnhancement.tsx`(277줄): 반복 재생 IO, 이름 문자 롤링, 먹 번짐, 커버 고정·스크럽, 카드 포인터 시차, 헤더 상태, 메뉴·앵커 처리 | 같은 파일 |
| Next 가이드 | `01-getting-started/04-linking-and-navigating.md`(sticky 헤더 앵커는 `scroll-padding-top`), `11-css.md`(Tailwind 4 `@import`), `02-guides/static-exports.md`(미지원 기능), `02-guides/preventing-flash-before-hydration.md`(테마 깜빡임) | `node_modules/next/dist/docs/01-app/` |

### 0.1 문서와 실제 코드의 차이

- `README.md`의 "현재 상태"는 Phase 4 시점(“완성형 섹션/상세 화면은 아직 없다”, heavyrain39 참고)에 머물러 있다. 실제로는 Murmur 상세·Open Source·인트로 커버까지 구현되어 있다. **실제 코드를 기준으로 계획한다.**
- `README.md`는 REA/Playwright MCP 사용을 전제로 하나, §10 조사와 이번 세션에는 해당 MCP가 없다. 검증 도구는 9절에서 실제 사용 가능한 것으로 정한다.
- `DESIGN_SPEC §10.4`는 “`main > section` 6개 계약 유지”라고 적었지만, 이후 Open Source가 추가되어 실제는 7개이다(§10.5와 테스트는 7개).
- `ProjectDetail.tsx`의 Murmur 아키텍처 문구(“인증·소유권 → Generation → 문맥 구성 → 출력 검사 → 응답·상태 저장”)와 `MurmurVisual`, `IntroCover`의 문구는 **콘텐츠 receipt 밖의 하드코딩 문구**다. 승인 체계를 거치지 않는다.

---

## 1. 현재 화면·코드 진단

| # | 문제 | 근거 | 영향 |
| --- | --- | --- | --- |
| D1 | 소개가 두 단계다. 100svh 커버 뒤에 별도 Hero(최소 820px)가 있어 1440×900에서 Hero 시작이 scrollY 828이다 | `current-hero-desktop.json`(`scrollY: 828`, 문서 높이 7983), `globals.css:127,542` | 프로젝트까지 약 2화면 스크롤. 근거보다 장식을 먼저 본다 |
| D2 | 커버의 시스템 맵이 Murmur 공개 근거에 없는 노드(gateway·worker·queue·cache)를 그리고, 저장소에 없는 코드·로그(`memories.findRecent`, `BUILD SUCCESSFUL in 12s`)를 보여준다 | `IntroCover.tsx:6-14` vs `projects.ts` | “확인한 범위만 표현” 원칙과 충돌. 백엔드 지원자에게 신뢰 위험 |
| D3 | Hero가 가운데 정렬·76px 제목이고 상태 배지·인사말·핸들·소개·CTA가 같은 축에 쌓인다 | `PortfolioSections.tsx:15-27`, `current-hero-desktop.json` | 위계가 평평하다. 이름·역할·강점이 제목보다 약하다 |
| D4 | 같은 사실이 반복된다. Murmur의 생성·복구·기억이 `hero.intro` / `about.backendFocus` / `roleSummary` / `outcomeSummary` / skills(AI Systems)에 반복되고, Skills 근거 문장(JWT·Redis·Spring Batch·Flyway·Docker·MDC)은 Experience 담당 업무와 거의 같다 | `profile.ts`, `projects.ts`, `skills.ts`, `experience.ts` | 섹션이 길어지는데 새 정보는 늘지 않는다 |
| D5 | Projects에 경로 라벨·H2·accent bar·“selected work / 01—01”·“대표 프로젝트”·소개문·카드 내부 `~/murmur/system`·워드마크·태그 3종·칩 5개가 겹친다. 큰 일러스트는 “실제 앱 화면 아님” 캡션이 필요한 장식이다 | `current-projects-desktop.png`, `PortfolioSections.tsx:41`, `MurmurVisual.tsx` | 이미 승인된 `problem`·`constraintsAndDecisions`·`verification`이 홈에 전혀 노출되지 않는다 |
| D6 | 모든 섹션에 장식 레이어: 먹 번짐(`ink-layer`), 줄무늬+글로우, 터미널 경로·`$ ls`·`$ open`, 문자 롤링, 카드 펼침, 포인터 스포트라이트, 진행선 | `PortfolioSections.tsx:13`, `globals.css:55-59,368-655` | 정돈된 인상을 해치고 CSS·JS 유지 비용이 크다(모션 관련 CSS 약 290줄) |
| D7 | 메뉴 7개 중 Home·About·Skills는 핵심 근거가 아니다. 768px에서 간격을 16px로 줄여 겨우 맞춘다 | `layout.tsx:21`, `globals.css` 48rem 블록 | 압축 여지가 크다 |
| D8 | 라이트(paper/cream)와 inverse(ink) 섹션이 교차한다 | `globals.css:6-23`, `Section tone` | 차콜 단일 바탕 + 녹색 1색 방향과 다르다 |
| D9 | 테스트 위생: `intro.spec.ts:35`, `phase5.spec.ts`(no-JS 테스트)가 `http://127.0.0.1:3000`을 하드코딩하고, `murmur.spec.ts`는 추적 중인 `docs/visual-validation/2026-11-01-murmur/`를 덮어쓴다 | 각 파일 | 재구성 중 반복 실행 시 오탐·증거 오염 |

D1~D8의 “영향”은 디자인 판단이며 사용성 실험 결과가 아니다.

---

## 2. 최종 페이지 구성 (권장안)

`main > section` **6개**, h1 1개, h2 **5개**. 순서는 DESIGN_SPEC §11 후보를 따르되 About과 Skills를 하나로 합친다.

| 순서 | id | 목적 | 핵심 콘텐츠(출처) |
| --- | --- | --- | --- |
| 1 | `hero` | 첫 화면에서 “누구·무엇·근거 위치” 전달 | 이름·role(`hero.displayName/role`), 강점 “Java · Spring”(기존 하드코딩 문구 축소), h1(`hero.headline`, 승인 문구 유지), 소개(`hero.intro`, 유지), CTA 2개(`primaryCTA/secondaryCTA`, 라벨을 “프로젝트 보기”/“연락하기”로 변경 — 결정 ③), **근거 링크 2줄**: Murmur(`tags[0..1]`) → `#projects`, ECC(`shortName`, `mergedLabel`) → `#open-source` |
| 2 | `projects` | 대표 작업을 문제→역할→설계 판단→검증 근거로 읽게 함 | Murmur: 기간(`overview.periodLabel`), 상태(`tags[0]` “출시 전 · 개발 중”), `summary`, 문제(`constraintsAndDecisions[].constraint`), 역할(`roleSummary`), 설계 판단(`constraintsAndDecisions[].decision`), 검증 근거(`verification.observations` + `verification.conditions`), 실행 흐름 도식(§5.4), 스택 1줄(`stack[].name`), 상세·Notion 링크(`links`) |
| 3 | `open-source` | 외부 저장소에서 검토·병합된 기여로 협업 근거 제시 | 기존 ContributionCard 콘텐츠 그대로(저장소·역할·4 PRs merged into main·PR별 제목/설명/링크) |
| 4 | `experience` | 프로젝트 기반 경력을 담백하게 | 기간·조직·직무, `responsibilities[0]`은 문단, 나머지 5개는 목록 |
| 5 | `about` | 일하는 방식 + 기술 범위를 짧게 | `about.intro`, `about.fullstackContext`, `workingPrinciples` 3줄, **Stack** 소제목(h3) 아래 분류·기술명 7행(`skills[].category/name`), project형 근거는 링크 1개 |
| 6 | `contact` | 행동 유도 | `contact.intro`, 이메일(우선)·GitHub 링크 |

홈에서 의도적으로 **표시하지 않는** 승인 필드(콘텐츠·receipt는 변경하지 않음): `about.backendFocus`(D4 중복), `skills[].usageContext`, `skills[].evidenceRefs` 중 statement형(Experience와 중복). 숨김 여부는 10.2 가정으로 둔다.

삭제하는 하드코딩 문구: “Currently building · Murmur”, “Java · Spring · Mobile · AI”(→ “Java · Spring”), “selected work / 대표 프로젝트 / 만드는 과정까지 설명할 수 있는 작업.”, “다음 문제를 함께 풀어볼까요?”, 커버 문구·코드·로그, MurmurVisual 문구. 새 하드코딩 문구는 **구조 라벨**(문제·역할·설계 판단·검증 근거·Stack·Selected evidence 등)과 §5.4 도식 라벨로 제한한다.

---

## 3. 텍스트 와이어프레임

### 3.1 데스크톱 1440×900 (container 1040px, 텍스트 열 640px)

```
┌─ header 56px, sticky ───────────────────────────────────────────────────────┐
│ 이유호                          Projects  Open Source  Experience  Contact  [◐] │
└─────────────────────────────────────────────────────────────────────────────┘
 y≈144  이유호 · Backend Developer                      15px/600 · muted
        Java · Spring                                    13px mono · accent
 y≈200  기억을 잇고,                                     h1 48px/700, 왼쪽 정렬
        신뢰를 만드는 개발자.
        Java와 Spring으로 데이터의 흐름을 설계하고 …     17px muted, max 640px
 y≈420  [ 프로젝트 보기 → ]  [ 연락하기 ]                44px 버튼
        SELECTED EVIDENCE ────────────────────────────── 12px mono
        ● Murmur   출시 전 · 개발 중 · Backend & Mobile                     →
        ● ECC      Contributor · 4 PRs merged                                →
 y≈690  ───────────────────────────────────────────────
 y≈750  Projects                                         h2 28px, 왼쪽
 y≈800  ┌ Murmur ───────────────────────────────────────────────────────────┐
        │ 2026.09 — 진행 중   [● 출시 전 · 개발 중]                         │  ← 첫 화면 하단에 카드 상단 노출
        │ Murmur (h3)                                                         │
        │ 대화가 쌓일수록 … (summary)                                         │
        │ ┌ 좌 56% ─────────────────────┐ ┌ 우 44% 실행 흐름 패널 ─────────┐ │
        │ │ 문제     01 모바일 재시도…   │ │ 01 전송  잠금·소유권·멱등성     │ │
        │ │          02 검사 전 출력…    │ │          → QUEUED                │ │
        │ │          03 긴 대화 문맥…    │ │ 02 구독  QUEUED→GENERATING 선점 │ │
        │ │ 역할     Java·Spring 백엔드… │ │   ↳ 재구독: 저장된 응답 재전송   │ │
        │ │ 설계판단 01 전송과 SSE 분리… │ │ 03 문맥  최근·상태·기억·요약     │ │
        │ │          02 SafeStreamBuffer…│ │   ↳ 기억 검색 실패: 빈 목록 계속 │ │
        │ │          03 최근·요약·기억…  │ │ 04 출력  검사 통과분만 delta     │ │
        │ │ 검증근거 Backend 284·Mobile… │ │   ↳ 차단: 미전송 폐기·대체 응답 │ │
        │ │          (기존 로컬 기록 기준)│ │ 05 반영  clamp·version 잠금      │ │
        │ │                              │ │   ↳ 실패: FAILED → 재시도 1회   │ │
        │ └──────────────────────────────┘ └──────────────────────────────────┘ │
        │ Java 21 · Spring Boot / PostgreSQL · pgvector / React Native · Expo …│
        │ [ Murmur 상세 보기 → ]   프로젝트 기록 · Notion ↗                     │
        └─────────────────────────────────────────────────────────────────────┘
        Open Source (h2)  → 기존 2열 카드(요약 | PR 4건), 장식 축소
        Experience (h2)   → 좌 160px 기간(mono) | 우 조직·직무·문단·목록
        About (h2)        → 텍스트 640px: intro·경험·원칙 3줄 / 아래 Stack 2열 표
        Contact (h2)      → intro, 링크 2행(라벨 + 대상)
 footer: © 2026 이유호                                    상단으로 ↑
```

y 좌표는 §4의 크기·간격으로 계산한 추정치이며, R5·R6에서 hero.spec 위치 단정으로 실제 확인한다.

### 3.2 모바일 390×844 (gutter 20px, 1열)

```
┌ 이유호                    [◐] [메뉴] ┐  56px, 테마 버튼 + details 메뉴(4항목)
 Backend Developer · Java · Spring        14px
 기억을 잇고,                             h1 30px (2줄 유지 목표)
 신뢰를 만드는 개발자.
 Java와 Spring으로 …                      15px, 4~5줄
 [ 프로젝트 보기 →          ]             전체 폭 44px
 [ 연락하기                 ]
 SELECTED EVIDENCE
 Murmur                                →  행 전체가 링크(≥48px)
 출시 전 · 개발 중 · Backend & Mobile
 ECC                                   →
 Contributor · 4 PRs merged
 ── y≈760(추정) Projects (h2)             ← 첫 화면 끝 또는 1회 스크롤 내
 Murmur 카드: 메타 → h3 → summary → 문제 → 역할 → 설계 판단 → 검증 근거
             → 실행 흐름(세로 목록, 가로 스크롤 없음) → 스택 줄 → 버튼(전체 폭)
 Open Source: 요약 → PR 4건 → 전체 보기 (1열, 모든 설명 상시 표시)
 Experience: 기간 → 조직·직무 → 본문
 About: 소개 → 원칙 → Stack(분류 위, 기술명 아래 1열)
 Contact: intro → 링크 2개(세로)
```

규칙: 중요한 정보는 hover·펼치기·가로 스크롤에 두지 않는다. 표·도식은 1열로 재배치하고 `overflow-x` 스크롤 컨테이너를 만들지 않는다(§10.4에서 관찰한 Paco 모바일 가로 스크롤·Inngest 코드 잘림은 채택하지 않음).

---

## 4. 디자인 기본안

### 4.1 색상 — 라이트(오프화이트)·다크(차콜) 2벌, 사용자 선택 (결정 ①)

같은 토큰 이름에 값만 2벌을 둔다. 컴포넌트 CSS는 토큰만 참조하고 테마별 분기를 갖지 않는다.

| 토큰 | 라이트 | 다크 | 용도 | 대비 추정(라이트 / 다크, 각 `--bg` 기준) |
| --- | --- | --- | --- | --- |
| `--bg` | `#FAFAF8` | `#0F1110` | 페이지 바탕 | — |
| `--surface` | `#FFFFFF` | `#161917` | 카드·패널 | — |
| `--surface-2` | `#F2F3EF` | `#1C201D` | 도식 패널 | — |
| `--border` | `rgb(22 25 23 / .10)` | `rgb(237 238 233 / .10)` | hairline·섹션 경계 | — |
| `--border-strong` | `rgb(22 25 23 / .24)` | `rgb(237 238 233 / .22)` | hover·focus-within 카드, secondary 버튼 | — |
| `--text` | `#161917` | `#EDEEE9` | 본문·제목 | 약 17:1 / 16:1 |
| `--text-strong` | `#000000` | `#FFFFFF` | primary 버튼 hover 배경 | — |
| `--muted` | `#545B54` | `#A3A9A2` | 보조 문단 | 약 6.7:1 / 7.9:1 |
| `--subtle` | `#6B726B` | `#858C85` | 메타(13px 이상만) | 약 4.7:1 / 5.4:1 |
| `--accent` | `#1F7A4D` | `#7FD8A8` | 상태 점, 강조 라벨, focus ring | 약 5.1:1 / 11:1 |
| `--accent-soft` | `rgb(31 122 77 / .10)` | `rgb(127 216 168 / .12)` | Merged·상태 알약 배경 | — |
| `--warn` | `#8A5A10` | `#E8B96A` | **실행 흐름 도식의 실패·복구 분기에만** | 약 5.6:1 / 10:1 |

- 다크 `#7FD8A8`은 DESIGN_SPEC §10 표에서 정한 dark accent, 라이트 `#1F7A4D`는 같은 색상 계열을 라이트 바탕 대비 4.5 이상으로 낮춘 값이다. 녹색은 테마마다 이 1색만, `--warn`은 도식 의미 표현 외 사용 금지. Upstash 관찰(§10.3)은 “강조색 역할 제한”의 근거로만 쓴다.
- 대비 수치는 sRGB 상대휘도로 계산한 추정치다. 라이트 `--subtle`(약 4.7)은 여유가 작아, 구현 후 phase5/phase7 계산 대비 테스트를 **두 테마 모두**에서 돌려 확인한다(§9).
- `[data-tone="inverse"]`, `.tone-paper/.tone-cream/.tone-inverse`는 제거한다.

**전환 규칙** (Next `02-guides/preventing-flash-before-hydration.md` “Themes” 절의 inline script 방식)

| 상황 | 적용 테마 | 구현 |
| --- | --- | --- |
| 첫 방문, 저장값 없음 | OS 설정(`prefers-color-scheme`) | CSS만: `:root`=라이트, `@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){…다크} }` |
| 사용자가 버튼으로 선택 | 선택값, 새로고침 후에도 유지 | `localStorage['theme']`=`light`\|`dark`, `html[data-theme]` 설정. `:root[data-theme="dark"]{…다크}` |
| 저장값 있는 재방문 | 저장값, 첫 페인트 전에 적용 | `layout.tsx` `<head>`의 동기 inline script가 try/catch로 저장값을 읽어 `data-theme` 설정. `<html suppressHydrationWarning>` |
| JS 비활성 | OS 설정 | 버튼은 표시하지 않음(`html[data-theme-ready]`가 있을 때만 보이게 하고, 이 속성은 inline script가 붙임) |
| localStorage 차단 | 이번 방문에만 선택값 | 저장 실패를 무시하고 `data-theme`만 변경 |

- 쿠키 방식은 정적 export에서 서버가 읽을 수 없고, 가이드도 root layout에서 `cookies()`를 쓰면 정적 프리렌더가 해제된다고 적고 있어 쓰지 않는다. CSP는 현재 없으므로 inline script 제약(가이드의 nonce 언급)은 해당 없음. CSP를 도입하면 재검토.
- `color-scheme`도 함께 바꿔 폼 컨트롤·스크롤바가 테마를 따르게 한다.
- 테마 전환 시 색 transition은 두지 않는다(모션 축소 방향, reduce 사용자 배려).

### 4.2 타이포그래피

웹폰트를 추가하지 않는다(phase7 테스트가 폰트 요청 0개를 단정). 기존 `--font-body`(Pretendard 로컬 설치 시 → 시스템), `--font-meta`(IBM Plex Mono → ui-monospace) 유지. Resend에서 가져오는 것은 “크기 대비가 분명한 위계”이고, 영문 세리프 제목은 이식하지 않는다(§10.3).

| 역할 | 크기 / 행간 / 굵기 | 비고 |
| --- | --- | --- |
| h1 (Hero) | `clamp(1.875rem, 1.3rem + 2.4vw, 3rem)` → 30–48px / 1.2 / 700, 자간 −0.03em | 76px → 48px, 왼쪽 정렬 |
| h2 (섹션) | `clamp(1.5rem, 1.35rem + .6vw, 1.75rem)` → 24–28px / 1.3 / 700 | 가운데 정렬·경로 라벨·bar 제거 |
| h3 (카드) | 1.25rem / 1.4 / 700 | |
| h4 (PR 제목) | 1.0625rem / 1.5 / 600 | |
| 본문 | 1rem / 1.75 / 400 | |
| lead | 1.0625rem / 1.75 (모바일 .9375rem) | Hero 소개 |
| meta·eyebrow | .8125rem mono / 1.6; eyebrow .75rem 대문자 자간 .08em | `~/` 접두어 제거 |

### 4.3 폭·간격·형태

- 기본 단위 4px. 사용 값: 4·8·12·16·24·32·48·64·96.
- `--container`: 1040px + gutter(20 / 32 / 48px at <48rem / ≥48rem / ≥64rem). 텍스트 열 `--measure`: 40rem(640px, Paco 관찰 “약 640px 본문” §10.3).
- `--section-space`: 64px(모바일) / 96px(≥48rem). 기존 120px은 줄인다. 섹션 사이 상단 1px `--border` 선.
- Hero: 상단 패딩 88px(데스크톱)/48px(모바일), 하단 64/48px, `min-height` 없음.
- 섹션 제목 아래 간격 32px.
- 카드: `1px solid var(--border)`, radius 12px, 배경 `--surface`, 패딩 24px(모바일)/32px(≥48rem). 그림자·blur·hover 상승 없음. hover와 `:focus-within`은 **같은** `--border-strong`으로 즉시 전환(phase6 “isolated cards” 계약 유지).
- 알약: radius 999px, 패딩 2px 10px, 12px mono.

### 4.4 버튼·링크

| 종류 | 형태 | 상태 |
| --- | --- | --- |
| primary | 높이 44px, 패딩 0 18px, radius 8px, 배경 `--text`, 글자 `--bg`, 600, 정적 → 화살표 | hover: 배경 `--text-strong`, 화살표 2px 이동. active: 배경 `--muted`(두 테마에서 글자 대비 테스트로 확인) |
| 테마 버튼 | 44×44px 아이콘 버튼, 테두리 없음, 해·달 SVG(`aria-hidden`) | 접근 이름 “다크 모드”, `aria-pressed`=다크 여부. hover: 배경 `--surface-2` |
| secondary | 같은 크기, 투명, 1px `--border-strong`, 글자 `--text` | hover: 테두리 `--text` |
| text | 밑줄 1px `--subtle`, offset 4px | hover: 밑줄 색 `--text`(Paco hover 관찰 §10.4와 같은 원리) |
| 근거 행(Hero evidence) | 행 전체 `<a>`, 높이 ≥48px, 하단 1px 선 | hover/focus-visible: 배경 `--surface`, → 2px 이동 |

- 모든 터치 대상 ≥44×44px(phase7 계약). focus ring `2px solid var(--accent)`, offset 3px.
- `ActionLink`의 `CtaArrow` 2중 화살표 교체 애니메이션은 단일 정적 화살표로 줄인다.

### 4.5 모션

| 유지 | 축소 | 제거 |
| --- | --- | --- |
| focus ring, 링크 밑줄 색 전환(140ms), 카드 테두리 즉시 전환, 화살표 2px 이동(200ms) | 섹션 제목 `section-reveal`: translateY(8px)→0, **240ms**, `cubic-bezier(.22,1,.36,1)`, opacity 불변. Hero `home-enter`: translateY(8px), 240ms, blur 제거 | 문자 롤링, 먹 번짐, 커버 고정·스크럽·확대, 커서 깜빡임, 빛줄기, 카드 펼침, flip-up, title-rise, spring-pop, ping, 궤도·스포트라이트·포인터 시차, 칩 물결, 타이핑 clip, 스크롤 진행선, 카드 `data-motion` 진입 |

- **반복 재생 요구와의 충돌**: DESIGN_SPEC §10.4의 사용자 결정은 “스크롤 모션은 매 진입마다 반복”이다. 기본안은 **반복 규칙(15% 진입 재생, 0%에서 초기화)을 유지하되 대상을 Hero와 섹션 제목으로만 줄인다.** 장식이 사라져 반복해도 시각적 소음이 작고, phase6 반복 재생 계약(이벤트 이름·0.24s·이징)을 그대로 살린다. 이 방식은 2026-11-18 사용자 결정 ②(“범위를 줄여 유지”)로 확정됐다.
- `prefers-reduced-motion: reduce`, JS 없음, IntersectionObserver 없음/예외: 모두 정지 상태(현재 동작 유지).

### 4.6 장식 유지·축소·제거 기준

판정 기준: (a) 공개 콘텐츠로 확인되는 정보를 전달하는가, (b) 없을 때 이해가 떨어지는가, (c) 가독성·성능·테스트 비용을 높이는가.

| 장식 | 판정 | 이유 |
| --- | --- | --- |
| 시스템 맵 SVG (`IntroCover`) | **제거** | (a) 실패: 근거 없는 노드(D2). 대체: §5.4 실행 흐름 도식 |
| 원근 그리드·지평선 글로우·도트 패턴 | **제거** | (a)(b) 실패 |
| 흐린 Java 코드·터미널 로그 | **제거** | 존재 확인 안 된 코드·결과를 실제처럼 보임(D2) |
| 먹 번짐 `ink-layer` | **제거** | (a)(b) 실패, 섹션마다 DOM·IO 비용 |
| 문자 롤링 `data-roll` | **제거** | (c) 이름 가독성 지연, DOM 오버레이 |
| 줄무늬·radial glow 배경 | **제거** | 단색 차콜 + 선으로 대체 |
| `~/path` 라벨·accent bar·`$ ls`·`$ open`·`~/` 프롬프트 | **제거** | 장식 반복(D5·D6) |
| `MurmurVisual`(궤도·워드마크·노드 3개) | **제거** | “실제 앱 화면 아님” 캡션이 필요한 장식. 정보는 §5.4로 이전 |
| 상태 점(`pulse-dot`) | **축소** | 정적 점으로만 “출시 전 · 개발 중” 표시, ping 제거 |
| Merged 알약, PR 번호 mono | **유지** | (a) 실제 병합 상태 근거 |
| 실행 흐름 도식(신규) | **신규(정적)** | (a) 승인된 텍스트에서 인용한 단계만(§5.4) |

---

## 5. 파일별 계획

### 5.1 앱 코드

| 파일 | 조치 | 내용과 이유 |
| --- | --- | --- |
| `src/components/intro/IntroCover.tsx` | **삭제** | Hero와 통합(목표 1), D2 |
| `src/app/page.tsx` | 수정 | `IntroCover` 제거, 순서 Hero→Projects→OpenSource→Experience→About→Contact, `Skills` 호출 제거 |
| `src/app/layout.tsx` | 수정 | `navItems` 4개(projects·open-source·experience·contact). `<html suppressHydrationWarning>` + `<head>` 동기 테마 script(§4.1, `dangerouslySetInnerHTML`, try/catch, `data-theme`·`data-theme-ready` 설정). metadata 유지(phase7 title 단정) |
| `src/components/layout/Header.tsx` | 수정 | `~/` 기호 제거. 데스크톱 nav **뒤**와 모바일 `details` **앞**에 `ThemeToggle` 배치(Tab 순서: 이름 → 메뉴 4개 → 테마 / 모바일: 이름 → 테마 → 메뉴). `details` 구조 유지(phase6·7 계약) |
| `src/components/layout/ThemeToggle.tsx` | **신규** | `'use client'` 버튼 1개. 마운트 후 현재 적용 테마(`data-theme` 또는 `matchMedia`)를 읽어 `aria-pressed` 설정, 클릭 시 반대 테마를 `data-theme`·`localStorage`에 기록. SSR 출력은 테마와 무관하게 동일(하이드레이션 불일치 없음). 라이브러리 추가 없음 |
| `src/components/layout/Footer.tsx` | 수정 | `~/` 프롬프트 제거. “상단으로 ↑” 유지(phase5) |
| `src/components/sections/PortfolioSections.tsx` | 수정 | `Section`: ink-layer·tone·경로 라벨 제거, 왼쪽 제목. `Hero` 재작성(§2). `Projects`: subhead 제거. `Experience`: 2열 행, `$ ls` 제거. `About`: Stack 하위 블록 흡수, 모노그램 제거. `Skills` export 삭제. `Contact`: 하드코딩 제목·`$ open` 제거, 왼쪽 정렬 |
| `src/components/ui/SectionHeading.tsx` | 수정 | `index` prop·path·bar 제거 → `{id,title,description?}`. `.section-heading` 클래스 유지(HomeEnhancement·phase6 선택자) |
| `src/components/projects/ProjectCard.tsx` | 수정 | §2의 4행 `dl`(문제·역할·설계 판단·검증 근거) + `MurmurFlow`(slug=murmur) + 스택 1줄 + 상세·외부 링크. `.project-card` 클래스·`article`·비링크 카드 구조 유지 |
| `src/components/projects/MurmurFlow.tsx` | **신규** | 정적 실행 흐름 도식(서버 컴포넌트, JS 불필요). `<figure>` + `<ol>`, 분기는 단계 안의 하위 문단. 시각 기호(↳)는 `aria-hidden`, 의미는 텍스트(“재구독 시”, “차단 시”, “실패 시”)로 전달. 캡션: “Murmur dev 브랜치 코드와 공개 기록 기준 · 출시 전” |
| `src/components/projects/murmur-flow.ts` | **신규** | 도식 데이터 `{label, detail, kind:'step'\|'recover'\|'fail', content?:{path, quote}, code:{file, symbol}}[]`. `content`가 있으면 단위 테스트가 quote가 승인 레코드에 **그대로 포함**되는지 검사. `code`는 비공개 저장소라 CI에서 검사할 수 없으므로 §5.4 intake 기록과 짝지어 관리 |
| `docs/content-intake/2026-11-18/MURMUR_FLOW.md` | **신규(문서)** | ECC intake와 같은 형식. 확인 일시, 저장소·브랜치·커밋 `3f14637`, 단계별 파일·메서드, 공개 문구와의 대조 결과, 공개 범위(클래스·상태 이름만, 코드 본문·저장소 링크는 공개하지 않음) |
| `src/components/projects/MurmurVisual.tsx` | **삭제** | §4.6 |
| `src/components/projects/ProjectDetail.tsx` | 수정 | `MurmurVisual` → `MurmurFlow`. 헤더 `data-tone="inverse"` 제거. `.architecture` 하드코딩 색 → 토큰. 8개 블록·`.decision`·`#verification` 텍스트 유지(murmur·phase5 계약) |
| `src/components/open-source/ContributionCard.tsx` | 수정(소폭) | `~/` 접두어 제거(`affaan-m/ECC`만), `data-motion` 제거. 구조·문구·링크 접근 이름 유지 |
| `src/components/ui/ActionLink.tsx` | 수정 | `CtaArrow` 단일 정적 화살표. `newTab` sr-only “(새 탭)” 유지 |
| `src/components/ui/Badge.tsx`, `EmptyState.tsx`, `layout/Container.tsx` | 유지 | Container의 기존 `variant="readable"`을 텍스트 열에 재사용 |
| `src/components/enhancements/HomeEnhancement.tsx` | 수정(대폭 축소) | 삭제: `roll/unroll`(41–83행), 먹 번짐 IO(153, 241행), 커버 `paint/calm`·`data-over-cover`(156–188, 248–252행), 포인터 시차(190행~). 유지: 반복 reveal IO(대상 `.hero-content, .section-heading`), 동시 4개 제한·포커스 보호·visibility·reduce 정지, `aria-current` 내비 IO, 모바일 메뉴 Escape/닫기/포커스 이동, 브레이크포인트 포커스 이전, 헤더 `data-scrolled`. 예상 277 → 약 140줄 |
| `src/app/globals.css` | 수정(대폭 재작성) | 토큰 블록 교체(§4.1–4.3), `html{scroll-padding-top:calc(var(--header-h) + 16px)}` 추가(Next `linking-and-navigating.md`의 sticky 헤더 권장), tone·ink·intro·roll·cards-spread·cta 교체·스포트라이트·진행선·대부분의 키프레임 삭제, 새 컴포넌트 규칙 추가. 예상 655 → 약 330줄. `@theme inline` 매핑은 새 토큰 이름으로 갱신. 기존 관례대로 커스텀 클래스를 유지하고 유틸리티 클래스로 전환하지 않는다(불필요한 변경 최소화) |
| `src/lib/content/types.ts` | 수정 | `PublicProjectCard`에 `periodLabel`, `problems: string[]`(constraint), `decisions: string[]`, `evidence: {observations?; conditions?; statement?}`, `links?` 추가 |
| `src/lib/content/public-selectors.ts` | 수정 | `selectPublicProjectCards`가 **이미 검증된** project 값에서 위 필드를 파생. 새 콘텐츠·승인 없이 표시 범위만 넓힘 |
| `src/lib/content/validate.ts` | 수정(1줄) | `sections` 상수(6행)에서 `'skills'` 제거 → 사라진 앵커로의 내부 링크 차단. 현재 콘텐츠 내부 링크는 `/#projects`·`/#contact`뿐이라 영향 없음 |
| `src/content/profile.ts` | 수정(R5에서만) | 결정 ③: `hero.primaryCTA.label` “프로젝트 섹션으로”→“프로젝트 보기”, `hero.secondaryCTA.label` “연락 섹션으로”→“연락하기”. href·approvedPaths·evidencePaths는 그대로, `digest`는 `validate.ts`의 `digest()`로 재계산, `version`은 `user-delegated-2026-11-18-redesign-v1`. 이유: 기존 라벨은 화면에서 길고 스크린리더용 설명처럼 읽힌다. 사실 주장이 아닌 UI 라벨이라 위험이 작다 |
| `src/lib/content/schema.ts`, 나머지 `src/content/*.ts` | **변경 없음** | R5의 `profile.ts` 외에는 receipt 재생성 없음. 각 단계에서 `git diff --stat src/content src/lib/content/schema.ts`가 R5 커밋의 `profile.ts` 외에는 비어 있어야 한다 |

### 5.2 테스트

| 파일 | 조치 | 변경 내용 |
| --- | --- | --- |
| `tests/e2e/intro.spec.ts` | **삭제 → `hero.spec.ts` 신규** | (1) `.intro` 없음, h1 1개, 헤더 `data-over-cover` 없음. (2) 1440×900에서 `.project-card` top < innerHeight, 390×844에서 `#projects` top < innerHeight×1.15. (3) Hero 왼쪽 정렬(h1 left ≈ container 내부 left). (4) 근거 링크 2개의 href·접근 이름·높이 ≥44px. (5) reduce·no-JS에서 Hero 즉시 표시. baseURL 사용 |
| `tests/e2e/phase5.spec.ts` | 수정 | 섹션 순서 `['hero','projects','open-source','experience','about','contact']`, h2 6→5, no-JS 섹션 7→6, 대비 검사 `#hero,#about,#contact` 유지, fixture 단정 `#skills a` → `#about a[href="/projects/test-0/"]`, 3000 하드코딩 → baseURL |
| `tests/e2e/phase6.spec.ts` | 수정 | 반복 재생 대상 `#skills .section-heading` → `#about .section-heading`, `aria-current` 확인 `/#about` → `/#experience`, 커버 관련 주석 정리, 상태 검사 id 목록에서 `skills` 제거, h2 6→5, duration 허용 목록에 0.24s 포함 유지 |
| `tests/e2e/phase7.spec.ts` | 수정 | h2 6→5, Tab 순서 `['Projects','Open Source','Experience','Contact']` 다음 테마 버튼(모바일은 이름 → 테마 → 메뉴), Shift+Tab 대상 `/#experience`, 터치 대상 검사 선택자에 `header button` 추가, no-JS 섹션 7→6, `emptySectionCount` 재계산(Skills가 About에 포함) |
| `tests/e2e/open-source.spec.ts` | 수정 | `.section-path` 단정 제거, 섹션 순서 갱신, 배지 테스트 → 근거 링크(`#hero a.hero-proof[href="/#open-source"]`), “seven anchors” 폭 테스트 → 메뉴 4개, `.hero-badges` → `.hero-proof-list` |
| `tests/e2e/murmur.spec.ts` | 수정 | 증거 경로를 `MURMUR_EVIDENCE_DIR` 환경변수 우선으로(D9). 홈 카드에 문제·설계 판단·검증 근거 텍스트 노출 단정 추가 |
| `tests/e2e/theme.spec.ts` | **신규** | (1) `colorScheme: 'light'`/`'dark'` 에뮬레이션별 `body` 배경이 해당 토큰. (2) 버튼 클릭 → `data-theme`·`aria-pressed` 변경, 새로고침 후 유지. (3) OS가 라이트인데 저장값이 다크일 때 `addInitScript`로 `DOMContentLoaded` 시점의 `body` 배경을 기록해 다크인지 확인(첫 페인트 전 적용). (4) localStorage가 throw해도 전환 동작·콘솔 오류 0. (5) no-JS에서 버튼 숨김·OS 테마 적용. (6) 하이드레이션 경고 포함 `console.error` 0 |
| CTA 라벨 단정 | 수정 | “프로젝트 섹션으로”를 이름으로 찾는 곳(phase5 tablet, phase6 responsive, phase7 ×2, open-source 배지 우선순위)을 “프로젝트 보기”로. `content.test.ts`의 공개 콘텐츠 검사도 새 digest로 통과해야 함 |
| 대비 테스트 2벌 | 수정 | phase5 “computed contrast”, phase6 responsive 대비, phase7 contrast를 desktop 프로젝트에서 `colorScheme` light·dark 각각 실행(모바일 프로젝트는 시스템 기본 1벌로 실행 시간 제한) |
| `tests/e2e/foundation.spec.ts` | 유지 | |
| `tests/support/render-fixture.tsx` | 수정 | `Skills` import·렌더 제거, 순서 갱신. 합성 프로젝트로 새 카드 필드 렌더 확인 |
| `tests/content.test.ts` | 수정·추가 | 카드 파생 필드 = 원본 project 값 단정, `murmur-flow.ts` 모든 `source.quote` 포함 검사, `/#skills` 내부 링크 거부 검사 |
| `tests/route.test.ts` | 유지 예상 | 실행으로 확인 |

### 5.3 문서

| 파일 | 조치 |
| --- | --- |
| `docs/DESIGN_SPEC.md` | R4 착수 시 §12 “Backend Clean” 신설: §4 결정 기록, §10.1–10.5 중 대체 항목(톤 교차·모션 목록·커버·먹 번짐·롤링·메뉴 7개) 명시. §11에 “§12로 구현” 링크 |
| `docs/COMPONENT_SPEC.md`, `docs/ARCHITECTURE.md` | `IntroCover`·`MurmurVisual`·`SectionHeading` 등 언급 갱신(두 문서에 해당 이름이 있음을 확인) |
| `docs/TASKS.md` | “2026-11-18 스타트업 백엔드 디자인 후속”을 이 계획의 단계 ID(R1–R9)로 연결, 미해결·사용자 결정 기록 |
| `docs/PROGRESS.md` | 단계별 완료·검증 결과만 기록 |
| `README.md` | R9에서 “현재 상태”를 실제 상태로 짧게 교체(10.2-11) |
| `docs/content-intake/2026-11-18/MURMUR_FLOW.md` | R3에서 신규 작성(§5.4 근거) |

### 5.4 실행 흐름 도식(MurmurFlow) 근거표 — 코드 대조 완료

**대조 범위(2026-11-18 확인)**: `yuhoyuho/murmur`(비공개), 브랜치 `dev`, 커밋 `3f14637`(2026-11-01). `gh api`로 읽은 파일: `PrimaryChatService`, `PrimaryChatPersistence`, `GenerationStreamService`, `SafeStreamBuffer`, `SafetyGateway`, `RelationshipStateUpdater`, `TurnAnalysisService`, `MemoryService`, 마이그레이션 `V5`, `V6`(경로는 모두 `backend/src/main/java/com/example/app/` 아래). 원본은 세션 scratchpad에만 두었고 이 저장소에 복사하지 않았다. 빌드·테스트 실행은 하지 않았다(코드 읽기만).

**공개 콘텐츠와의 대조 결과**: `projects.ts`의 “멱등성 키·Generation 상태·트랜잭션 잠금”, “SafeStreamBuffer로 문장 window… SafetyGateway를 통과한 구간만 SSE로 전송”, “임베딩 실패는 대화 실패와 분리”, “관계 변화량 clamp, 낙관적 잠금”은 모두 코드와 일치한다. 모순은 발견하지 못했다. 단, 비스트리밍 경로(`PrimaryChatService.generate`)는 전체 응답을 모은 뒤 한 번에 출력 검사하며, 도식은 실제 SSE 경로(`GenerationStreamService`)만 표현한다.

| 단계 | 표시(초안) | 종류 | 코드 근거 | 공개 문구 quote(있으면 단위 테스트로 검사) |
| --- | --- | --- | --- | --- |
| 1 | **전송** — 대화 행 잠금·소유권 확인, 같은 멱등성 키는 기존 결과 반환·내용이 다르면 충돌, 진행 중 생성이 있으면 거절, 메시지와 Generation을 `QUEUED`로 저장 | step | `PrimaryChatPersistence.prepare`(`… WHERE id = ? AND user_id = ? … FOR UPDATE`, `IdempotencyConflictException`, `status IN ('QUEUED','GENERATING','ANALYZING')` → `ConversationBusyException`) | `implementation.1`: `멱등성을 검사` |
| 2 | **구독** — SSE 구독 시 `QUEUED`→`GENERATING` 조건부 갱신으로 실행을 한 번만 선점 | step | `GenerationStreamService.subscribe`, `PrimaryChatPersistence.markGenerating`(`WHERE id = ? AND status = 'QUEUED'`) | `constraintsAndDecisions.0.decision`: `전송과 SSE 구독을 분리` |
| 2a | 재구독 시 완료된 생성은 저장된 응답을 다시 보내고 새 AI 호출을 하지 않음 | recover | `subscribe`의 `COMPLETED` 분기 → `savedMessage` 재전송 | `constraintsAndDecisions.0.reason`: `재접속을 새로운 AI 호출로 취급하지 않도록` |
| 3 | **입력 검사** — 입력 위반 시 생성 없이 안전 응답으로 대체 | step | `execute`: `safety.checkInput` → `replacesReply` | (공개 문구 없음 — 코드 근거만) |
| 4 | **문맥** — 최근 메시지·관계 상태·관련 기억·대화 요약으로 프롬프트 구성 | step | `execute`: `new PromptContext(… recentMessages, state, memories.relevant, summaries.context …)` | `constraintsAndDecisions.2.decision`: `최근 메시지·대화 요약·관련 장기 기억` |
| 4a | 기억 검색·임베딩이 실패해도 빈 목록으로 대화를 계속하고, 누락 임베딩은 다음 턴에 재시도 | recover | `MemoryService.relevant`(catch → `List.of()`), `retryMissingEmbeddings` | `constraintsAndDecisions.2.decision`: `임베딩 실패는 대화 실패와 분리` |
| 5 | **출력** — 문장 경계·창 단위로 모아 누적 텍스트가 검사를 통과한 부분만 `assistant.delta`로 전송 | step | `SafeStreamBuffer.accept/flush`, `execute`의 release 콜백 | `constraintsAndDecisions.1.decision`: `SafetyGateway를 통과한 구간만` |
| 5a | 차단되면 이후 내용은 보내지 않고 안전한 대체 응답을 저장·표시 | fail | `buffer.blocked()` → `safety.replyFor(OUTPUT…)` → `persistence.complete(turn, replacement)` | `implementation.3`: `미전송 내용을 버리고 대체 응답` |
| 6 | **반영** — 보조 분석의 관계 변화량을 clamp하고, 점수는 0–100, `version` 비교 갱신(낙관적 잠금) | step | `TurnAnalysisService.analyze`(`deltaPolicy.clamp`), `RelationshipStateUpdater.apply`(`WHERE id = ? AND version = ?`) | `implementation.2`: `낙관적 잠금` |
| 6a | Provider 오류는 `FAILED`로 기록하고 재시도 가능 여부를 알림. 재시도는 실패한 최신 생성만, 원본당 1회, 별도 멱등성 키 | fail | `execute` catch → `persistence.fail`, `PrimaryChatPersistence.retry`, `V6`(`uq_generations_retry_source`) | (공개 문구 없음 — 코드 근거만) |

- 도식에 새로 드러나는 것은 **상태 이름(`QUEUED`·`GENERATING`·`FAILED`)과 메서드 수준의 처리 순서**다. 클래스 이름(SafeStreamBuffer·SafetyGateway·Generation)은 이미 공개 콘텐츠에 있다. 코드 본문, 저장소 링크, 설정값(예: 출력 창 크기 기본값), 테스트 수는 새로 공개하지 않는다.
- 저장소가 비공개이므로 포트폴리오에 GitHub 링크를 추가하지 않는다(현재 공개 링크는 Notion 기록 1개).
- 상세 페이지 `ProjectDetail.tsx`의 하드코딩 아키텍처 문구(“인증·소유권 → Generation → 문맥 구성 → 출력 검사 → 응답·상태 저장”)는 위 순서와 일치하므로 유지한다.
- 캡션은 “dev 브랜치 코드와 공개 기록 기준 설계 흐름 · 출시 전”. 실행 로그·측정값·소요 시간처럼 보이는 표현은 넣지 않는다. Inngest(§10.3)에서 가져오는 것은 “설명 옆 상태 표시” 방식뿐이다.
- 코드가 바뀌면 도식이 낡을 수 있다. intake 문서에 커밋 해시를 남기고, 재대조 시점을 TASKS에 기록한다.

---

## 6. 구현 순서

각 단계는 하나의 커밋 후보 단위다(커밋은 사용자 요청 시에만). 공통 완료 조건: `npm run typecheck`, `npm run lint`, `npm test` 통과, `git diff --stat src/content src/lib/content/schema.ts`가 비어 있음(R5의 `profile.ts`만 예외).

| ID | 작업 | 의존 | 완료 조건 |
| --- | --- | --- | --- |
| **R1** | 테스트 위생: `intro.spec.ts`·`phase5.spec.ts`의 3000 하드코딩 → `test.info().project.use.baseURL`, `murmur.spec.ts` 증거 경로 환경변수화 | 없음 | 현재 UI에서 기존 E2E 통과(동작 변화 없음). E2E 후 `git status docs/visual-validation docs/phase*-evidence` 변화 없음 |
| **R2** | 콘텐츠 파생 확장: `types.ts`·`public-selectors.ts`·`validate.ts sections`, 단위 테스트 | 없음 | 새 단위 테스트 통과, UI 무변화, `npm run validate:content` 통과 |
| **R3** | `murmur-flow.ts` + `MurmurFlow.tsx` + quote 검사 테스트(페이지 미연결), `docs/content-intake/2026-11-18/MURMUR_FLOW.md` 작성 | R2 | quote 검사 통과. quote 하나를 임시로 바꾸면 실패하는지 1회 확인 후 원복. intake에 §5.4 코드 근거·커밋 해시 기록 |
| **R4** | 토큰·기본 스타일 교체: 라이트·다크 토큰 2벌(§4.1, CSS 미디어 쿼리만 — 아직 버튼 없음), base, header, 버튼, 카드, 섹션 프레임, `scroll-padding-top`, tone/inverse 제거. DESIGN_SPEC §12 기록 | 없음(R1 권장) | 빌드 통과, OS 설정 light/dark 각각에서 홈·상세가 해당 테마로 렌더, phase5/phase7 대비 테스트 두 테마 통과 |
| **R4b** | 테마 선택: `layout.tsx` head script·`suppressHydrationWarning`, `ThemeToggle.tsx`, Header 배치, `theme.spec.ts`, phase7 Tab 순서·터치 대상 갱신 | R4 | theme.spec 6항목 통과, 하이드레이션 경고 0, no-JS에서 버튼 숨김 |
| **R5** | 첫 화면 통합: `IntroCover` 삭제, `Hero` 재작성, `page.tsx`, 메뉴 4개, Header/Footer 정리, HomeEnhancement 커버·롤링 삭제, `profile.ts` CTA 라벨·digest 갱신(결정 ③), `hero.spec.ts` 신규·`intro.spec.ts` 삭제, CTA 라벨·open-source/phase7 메뉴·근거 링크 단정 갱신 | R4b | §7 항목 반영, `npm run validate:content` 통과(새 digest), hero.spec 첫 화면 위치 단정 통과(desktop·mobile). 이 시점 `main > section`은 **아직 7개**(Skills 존재) |
| **R6** | 섹션 재구성: `Section`/`SectionHeading` 단순화, `ProjectCard`+`MurmurFlow` 연결, Experience 2열, About+Stack 통합·`Skills` 삭제, Contact 정리, 순서 변경, render-fixture·phase5/6/7·open-source 갱신 | R2, R3, R5 | 섹션 6·h2 5 단정 통과. 홈에서 문제·역할·설계 판단·검증 근거가 hover 없이 보임. 320–1920 가로 넘침 0 |
| **R7** | 모션 축소: 키프레임·컴포넌트 모션 삭제, 먹 번짐·포인터 시차 JS 삭제, `home-enter`·`section-reveal` 8px/240ms, `ActionLink` 화살표 단순화 | R6 | phase6 전 항목 통과(반복 재생·reduce·observer 없음/예외·no-JS). 애니메이션 종료 후 motion 클래스 0개 |
| **R8** | 상세·공통 정리: `ProjectDetail` 토큰화·`MurmurFlow` 교체, `MurmurVisual` 삭제, 미사용 CSS 제거 | R6 | murmur.spec·phase5 detail 통과, 상세 320–1440 가로 넘침 0, `globals.css` 클래스 중 `src/`·`tests/` 사용처 0인 것 없음(`rg`로 대조) |
| **R9** | 통합 검증·visual-validation·문서 반영(§9, §5.3) | R1–R8 | §9 체크리스트 수행 결과 기록, 실패·미검증은 TASKS에 기록 |

R2·R3·R4는 서로 독립이라 순서를 바꿔도 된다. R4b는 R4 직후에 두어, 이후 모든 단계의 화면 확인을 두 테마로 할 수 있게 한다. R5에서 R6까지는 섹션 수 단정을 한 번에 바꾸지 않고, R5는 커버 제거만, R6에서 7→6으로 바꾼다.

---

## 7. IntroCover·Hero 통합의 영향

| 대상 | 현재 | 변경 | 근거 위치 |
| --- | --- | --- | --- |
| Header | 커버 위 투명(`data-over-cover`), 이후 반투명 바·그림자·진행선 | 항상 `--bg` 92% + 하단 1px 선, `data-scrolled` 시 선만 `--border-strong`. 높이 64→56px. 진행선 삭제. 테마 버튼 추가(R4b) | `globals.css:81`, 헤더 모션 블록(607행~), HomeEnhancement `scrolled()` |
| HomeEnhancement | `.intro` 탐색, `data-cover`, `--cover-p`, rAF `paint`, `intro-play`, `calm()` | 관련 코드·상태 전부 삭제. `scroll` 리스너는 `data-scrolled`용으로만 유지 | `HomeEnhancement.tsx:156-188, 248-252` |
| Hero 모션 | 커버 아래 Hero가 15% 보일 때 `motion-enter` + 이름 롤링 | 첫 로드에 `motion-enter`(8px·240ms)만 | `motionFor`(85행), `roll`(41행) |
| CSS | `.intro*`, `intro-rise`, `caret-blink`, `hint-shine`, `margin-top:-header` | 삭제. `.hero`의 `min-height:min(820px,…)`·가운데 정렬 삭제 | `globals.css:127-148, 536-562` |
| 앵커 | `.intro-hint` → `#hero`, Hero 스크롤 버튼 → `#projects` | 둘 다 삭제. 앵커는 메뉴·CTA·근거 링크만. `#hero`는 섹션 id로 유지하되 메뉴에 없음(이름 링크가 `/`) | `IntroCover.tsx`, `PortfolioSections.tsx:27` |
| `aria-current` | 해시 없으면 `hero` 표시 | Home 메뉴가 없으므로 Hero·About 구간에서는 강조 없음(정상 동작으로 정의) | HomeEnhancement `hash()`, navigation IO |
| 섹션 수 | `main > section` 7, h2 6 | R5 후 7/6, R6 후 **6/5** | phase5·6·7·open-source 테스트 |
| 기존 테스트 | `intro.spec.ts` 2건이 커버 동작 단정 | 삭제하고 `hero.spec.ts`로 대체 | 5.2 |
| 접근성 | 커버 문구가 h1 내용을 `<p>`로 중복 | 중복 제거로 읽기 순서 단순화 | `IntroCover.tsx` |

---

## 8. 상세 페이지·공통 스타일 영향

- 상세(`/projects/murmur/`)는 홈과 같은 토큰을 쓰므로 R4에서 함께 바뀌고, 테마 선택도 `layout.tsx` 수준이라 상세·404에 그대로 적용된다(상세에서 바꾼 테마가 홈으로 돌아와도 유지되는지 theme.spec에 포함). 헤더 블록의 `data-tone="inverse"`, `.architecture`·`.monogram`의 하드코딩 색(`#18241E`, `#C4E8A0`, `#F2F4E9`)은 R8에서 토큰으로 바꾼다.
- 상세 구조(브레드크럼, 목차, 8개 블록, `.decision` 3개, `.metric`, `figure`, “프로젝트 목록으로” → `/#projects`)는 유지한다. murmur.spec·phase5 detail 단정이 그대로 유효해야 한다.
- 목차 sticky 위치는 `--header-h`(64→56px)를 참조하므로 자동 조정된다. `.detail-block`의 `scroll-margin-top`과 새 `scroll-padding-top`이 이중 적용되지 않도록 R4에서 하나로 정리한다.
- `not-found.tsx`는 `.section-frame`만 사용하므로 토큰 교체 외 변경 없음.
- 클래스 이름(`.paper-card` 등)은 바꾸지 않고 값만 바꾼다. 이름 변경은 테스트·컴포넌트 수정 비용 대비 이득이 작아 범위 밖이다.

---

## 9. 검증 계획

### 9.1 자동 검증 (각 단계 + R9)

```bash
npm run typecheck
npm run lint
npm test                     # 단위: content·route + 신규 selector/quote 검사
npm run validate:content
npm run build                # 1회차가 Next 보안 권고로 exit 1일 수 있음(PROGRESS 2026-11-18) → 재실행 결과와 함께 기록
# E2E는 정적 export 대상 권장(dev 서버에서는 Next 오버레이가 phase7을 깨는 기존 문제)
#  - CI: E2E_STATIC=1 → python3 scripts/serve-export.py
#  - 로컬에 python3가 없으면 scratchpad의 임시 Node 정적 서버 + 임시 playwright config 사용(저장소에 추가하지 않음)
PHASE5_EVIDENCE_DIR=<scratch> PHASE6_EVIDENCE_DIR=<scratch> PHASE7_EVIDENCE_DIR=<scratch> \
OSS_EVIDENCE_DIR=<scratch> MURMUR_EVIDENCE_DIR=<scratch> npx playwright test --workers=2
```

- 기존 문제와 이번 변경을 구분한다: dev 서버 phase7 실패(Next 오버레이), 다중 뷰포트 테스트 병렬 타임아웃은 기존 기록이 있다.
- 증거 환경변수로 추적 중인 `docs/phase*-evidence`, `docs/visual-validation/*`, 미추적 `docs/phase5-evidence/detail-http-*.json`을 덮어쓰지 않는다.

### 9.2 E2E로 단정할 항목

| 영역 | 확인 |
| --- | --- |
| 반응형 | 320·360·390·767·768·1023·1024·1280·1440·1920 가로 넘침 0·잘림 0, Open Source 2열(≥1024), 프로젝트 카드 내부 2열(≥64rem)·모바일 1열, 텍스트 200% 확대 |
| 첫 화면 | 1440×900 `.project-card` top < 900, 390×844 `#projects` top < 971 |
| 키보드 | skip link → main, 이름 링크 → 메뉴 4개 Tab 순서, 모바일 `details` Enter/Escape/포커스 복귀, 브레이크포인트 포커스 이전, 근거 링크·CTA focus ring |
| 앵커 | 메뉴 4개·CTA 2개·근거 링크 2개 이동 후 대상 top이 0 이상·(헤더 높이+16px) 이하, `aria-current` 갱신, “상단으로” → `#top` |
| reduced motion | 실행 중 애니메이션 0, motion 클래스 0, 텍스트 opacity 1 |
| JS 비활성 | 6개 섹션 표시, 네이티브 `details` 메뉴, 도식 텍스트 표시 |
| Observer 없음/예외 | 콘텐츠 보존(기존 phase6·7 패턴) |
| 테마 | OS 라이트/다크, 버튼 전환·새로고침 유지·페이지 이동 유지, 저장값 첫 페인트 적용, localStorage 차단, no-JS 버튼 숨김, 두 테마 대비 |
| 콘솔 | `pageerror`·`console.error`(하이드레이션 경고 포함)·`requestfailed` 0, 폰트 요청 0, 이미지 0 |
| 콘텐츠 | 홈에 문제·역할·설계 판단·검증 근거, “출시 전 · 개발 중”, `verification.conditions` 노출. 사용자 수·성능 수치 없음 |

### 9.3 visual-validation 스킬 적용 시점

1. R5·R6 직후 간이 확인: 1440×900·390×844 스크린샷으로 첫 화면 위계·Projects 노출만 확인(보고서 없음).
2. R9에서 `.agents/skills/visual-validation/SKILL.md` 절차 전체 적용:
   - 도구: 스킬은 Playwright MCP를 지정하지만 현재 세션 카탈로그에는 없다. 실행 시 사용 가능한 도구(Playwright 테스트 러너 + ECC chrome-devtools MCP 또는 ego-browser)를 확인해 보고서에 실제 사용 도구를 적고, 도구 등록과 검증 성공을 구분한다.
   - 뷰포트 1440×900, 390×844 + 경계 767/768, 1023/1024. 주요 화면은 **라이트·다크 각각** 캡처.
   - 비교: `docs/reference-evidence/2026-11-18-backend-clean/current-*.png`(변경 전)과 같은 뷰포트로 전후 비교. Paco·Resend·Inngest 증거와는 구성·마감·설명 방식 수준으로만 비교하고 픽셀 복제를 목표로 하지 않는다.
   - 실제 상호작용: hover(카드 테두리·근거 행·링크 밑줄), focus, 클릭, 모바일 터치, 메뉴, 외부 링크 `target`/`rel`, reduce 모드.
   - 초기 로드와 각 동작 뒤 콘솔·실패 요청 확인.
   - 결과: `docs/visual-validation/<실행일>-backend-clean/REPORT.md` + 스크린샷. 문제별 ID·영향도·재현·기대·실제·증거·재검증 상태.
3. 미검증으로 남을 가능성이 높은 항목(사전 표시): Safari·Firefox, iOS 실기기, 원격 CI·Vercel 배포 화면.

---

## 10. 확정 사항·가정·사용자 결정

### 10.1 확정 가능(코드·문서로 확인)

- 공개 프로젝트는 Murmur 1건, 기여는 ECC PR 4건(모두 merged·main), Murmur는 출시 전·운영 배포 전(`verification.limitations`, `outcome`).
- 홈 카드의 문제·설계 판단·검증 근거 문구는 이미 승인된 project 레코드에 있다 → receipt 재생성 없이 selector 확장으로 가능.
- `validate.ts`의 `sections`는 내부 앵커 허용 목록으로만 쓰이며, 현재 콘텐츠의 내부 링크에 `/#skills`·`/#about`은 없다.
- 웹폰트 0개·이미지 0개·title 문자열은 phase7 테스트 계약이다.
- 정적 export이므로 서버 기능을 추가하지 않는다. 테마 저장도 localStorage + inline script로 클라이언트에서만 처리한다.
- Murmur 도식 단계는 `dev@3f14637` 코드로 확인했고, 공개 콘텐츠 주장과 모순이 없다(§5.4). Murmur 저장소는 비공개다.

### 10.2 합리적 가정(기본안으로 진행)

1. 첫 방문 테마는 OS 설정을 따르고, 선택값은 그 기기 브라우저에만 저장한다.
2. Skills를 About 안의 Stack 소블록으로 통합하고 독립 섹션·메뉴를 없앤다.
3. 홈에서 `about.backendFocus`, `skills[].usageContext`, statement형 근거를 표시하지 않는다(콘텐츠는 유지).
4. Hero 강점 문구는 기존 하드코딩 “Java · Spring · Mobile · AI”를 “Java · Spring”으로 줄인다.
5. (결정 ③ 위임) headline·intro는 승인 문구 그대로, CTA 라벨만 “프로젝트 보기”/“연락하기”로 바꾸고 receipt를 재생성한다. 새 사실 주장은 추가하지 않는다.
6. (결정 ②) 반복 재생 규칙은 Hero·섹션 제목에만 남긴다.
7. MurmurFlow는 컴포넌트 데이터로 관리하고 콘텐츠 schema에 넣지 않는다. 공개 문구가 있는 단계는 quote 자동 대조, 코드 전용 단계(입력 검사·재시도)는 intake 문서의 커밋 근거로 관리한다.
8. 도식에 상태 이름(`QUEUED`·`GENERATING`·`FAILED`)을 공개한다. 사용자가 이번 대조를 위해 저장소를 제공했으므로 도식 목적의 사용으로 판단했다. 원하지 않으면 상태 이름을 한국어 설명(“대기”·“생성 중”·“실패”)으로 바꾸면 되고, 구조는 같다.
9. Home 메뉴 삭제, 이름 링크가 홈 역할.
10. `.paper-card` 등 클래스 이름은 유지하고 값만 바꾼다.
11. README “현재 상태”는 R9에서 실제 상태로 교체한다.

### 10.3 사용자 결정

| # | 결정 | 상태 |
| --- | --- | --- |
| ① | 테마 | **결정됨**(2026-11-18): 라이트·다크 선택 가능 → §4.1 |
| ② | 반복 재생 | **결정됨**: 범위를 줄여 유지 → §4.5 |
| ③ | Hero 문구·CTA | **위임됨**: CTA 라벨만 변경 → §5.1 `profile.ts` |
| ④ | Murmur 코드 대조 | **완료**: `dev@3f14637`, §5.4 |
| ⑤ | 기존 미결: ECC #3920 제목 수정 | 미결(이번 재구성과 독립). 현행 유지 |
| ⑥ | 기존 미결: Next 16.4.3 보안 권고 업그레이드 | 미결, 이번 범위 밖 |

구현 시작 전에 추가로 막히는 결정은 없다.

---

## 11. 위험

| 위험 | 가능성 | 대응 |
| --- | --- | --- |
| CSS 대폭 삭제 중 누락 클래스로 화면 깨짐 | 중 | R8에서 `rg`로 클래스 사용처 대조, 단계마다 1440/390 간이 스크린샷 |
| 테스트를 UI에 맞춰 느슨하게 고쳐 회귀를 가림 | 중 | 단정을 지우지 않고 새 값으로 교체. 삭제하는 intro 단정은 hero.spec 대응 단정으로 대체 |
| 모바일 h1이 3줄이 되어 Projects가 밀림 | 중 | h1 최소 30px, hero.spec 위치 단정으로 감지 |
| 카드 정보가 많아져 깔끔함을 해침 | 중 | 행당 최대 3항목, 검증 근거는 observations+conditions 2문장, 시각 확인 후 조정 |
| Murmur 코드가 바뀌어 도식이 낡음 | 중(미완성 저장소) | intake에 커밋 해시, 캡션에 “dev 브랜치 기준”, 재대조를 TASKS에 기록 |
| 테마 inline script로 하이드레이션 경고·깜빡임 | 중 | `suppressHydrationWarning`은 `<html>`에만, 버튼 SSR 출력은 테마와 무관, theme.spec의 첫 페인트·콘솔 단정 |
| 라이트 `--subtle` 대비 여유 부족(약 4.7) | 중 | 두 테마 대비 테스트, 미달 시 `#636A63`으로 낮춤 |
| 대비 테스트 2벌로 E2E 시간 증가 | 중 | 두 테마 실행은 desktop 프로젝트에서만 |
| dev 서버 E2E 오탐(Next 오버레이) | 높음(기존) | 정적 export 대상으로 실행, 결과에 실행 모드 기록 |

복잡도: **중상**. 컴포넌트 약 11개·CSS 1개·콘텐츠 계약 파일 3개 + `profile.ts`·테스트 약 10개 수정, 새 의존성 없음.

---

## 12. StayGate 추가 (2026-11-18 사용자 요청)

### 12.1 확인한 근거

| 출처 | 확인 내용 |
| --- | --- |
| Notion “vacatio” 페이지(ego-browser, 로그인된 사용자 브라우저로 열람) | StayGate — 멀티채널 재고·출입권한 정합성 엔진. 공고 과제 3개(8채널 오버부킹·실시간 가격·예약=출입권한), Phase 0–6 표. **Phase 0만 완료로 표시**(2026-11-05, PR #1) |
| 로컬 저장소 `C:\Users\hiq\desktop\vacatio`, GitHub `yuhoyuho/vacatio`(**비공개**, 기본 `main`) | `main`에 PR #1(Phase 0)·#2(Phase 1 예약·재고)·#3(Phase 2 채널 연동 모델 A) 병합, 마지막 2026-11-13. 세 PR 모두 GitHub Actions `build`·`infra` 통과. 로컬 `phase/3-ops-evidence`에 미병합 커밋 1개(`fa94d40`) |
| `docs/PLAN.md` v3.1, ADR 0001–0009 | Mongo 단일 트랜잭션(재고·예약·멱등·원장·Outbox), Redis는 캐시·레이트리밋 전용, 모델 A/B 보장 범위 분리, 상태 기반 Outbox 전송(`commandId = hash(대상, 리소스, 버전)`, 수신 측 `409 STALE`), 트랜잭션 밖 fan-out, 30초 대사 |
| `docs/experiments/02-channel-model-a.md`(2026-11-12) | faults 50 VU·10분: 초과 확정 0(모델 A), 종료 후 수렴 4초, 중복 적용 0. normal 50 VU: 전파 p95 ≈ 10초로 **목표 2초 미달**(ADR 0009로 이월). 환경: 로컬 단일 PC, 가상 채널 계약 |
| `core/src/test/.../HoldConcurrencyTest.kt` | 재고 10에 1,000건 동시 요청 → 확정 ≤ 10·재고 음수 0, 503 재시도 시 정확히 10건 확정, 겹치는 1–3박 500건 → 날짜별 판매 ≤ 총재고, 마지막에 독립 검사기 위반 0 단정 |

- **Notion과 코드의 차이:** Notion 진행표는 Phase 0까지만 갱신되어 있다. 공개 문구는 저장소(main) 기준 “Phase 0–2 완료, Phase 3 진행 중”으로 쓴다. 미병합 커밋은 결과로 쓰지 않는다.
- 이번 작업에서 StayGate 테스트·실험을 **재실행하지 않았다**. 수치는 저장소 리포트와 CI 결과를 인용하며, 그 사실을 `verification.conditions`에 적는다.

### 12.2 공개 범위 기본안

- **회사명·채용 공고는 공개 문구에 넣지 않는다.** PLAN.md의 목적은 특정 회사 지원용이지만, 포트폴리오는 다른 곳에도 보낼 수 있다. 도메인은 “숙박 PMS·채널 매니저형 백엔드”로 일반화한다.
- 실제 OTA 이름은 쓰지 않고 “가상 채널 8개”로 쓴다(실험 리포트도 “모든 채널 계약은 가상”이라고 명시).
- 저장소가 비공개이고 Notion 페이지에 회사·공고 링크가 있으므로 **외부 링크는 두지 않는다**(`links` 생략).
- “초과 확정 0”은 항상 “중앙 승인 모델(A)·가상 채널·로컬 실험” 조건과 함께 쓴다(PLAN 3.1과 ADR 0002의 규칙을 그대로 따름).
- 성능 미달(50 VU 전파 p95 ≈ 10초)도 함께 공개한다. 미달을 숨기면 PLAN이 피하려던 “결과 부풀리기”가 된다.
- 도어락·가격 배치·모델 B는 계획 단계이므로 구현한 것처럼 쓰지 않는다.

### 12.3 콘텐츠 레코드 (R2에서 `src/content/projects.ts`에 추가)

`id/slug: staygate`, receipt `version: user-requested-2026-11-18-staygate-v1`, 모든 필드 approvedPaths·evidencePaths 등록, 입력 기록은 `docs/content-intake/2026-11-18/STAYGATE.md`. 문구 초안은 그 intake 문서에 전문으로 남기고, 사용자가 화면에서 검토 후 수정할 수 있게 한다. 요지:

| 필드 | 초안 요지 | 근거 |
| --- | --- | --- |
| summary | 숙박 재고·채널 동기화를 한 규칙으로 맞추는 정합성 엔진. 가상 채널 8개에 장애를 주입하며 초과 확정을 막는 조건과 복구를 실험으로 확인 | PLAN 3, 실험 02 |
| roleSummary | 개인 프로젝트. Kotlin·Spring Boot 백엔드, MongoDB 트랜잭션, 채널 시뮬레이터, 독립 검사기, k6 장애 실험 설계·구현 | 커밋 작성자 1인, 모듈 구조 |
| overview | 목적·대상(일반화)·`2026.11 — 진행 중 (Phase 0–2 완료)`·`1인` | PR 병합 이력 |
| roles | frontend `none`(UI는 범위 제외), backend·database·integration `direct` | PLAN 6 Phase 0 제외 범위 |
| stack | Kotlin 2.2·JDK 21·Spring Boot 4(MVC) / MongoDB 7.0 replica set / Redis(캐시·레이트리밋) / JUnit5·MockK·Testcontainers / k6·Micrometer·Prometheus·Grafana / Docker Compose·GitHub Actions. **Spring Batch는 Phase 5라 제외** | PLAN 4, ADR 0006, 테스트 목록 |
| problem ×3 | 동시 노출 재고의 초과 확정 / 지연·재시도로 인한 순서 역전 / 확정 시점에 따라 달라지는 보장 범위 | PLAN 1·3.1, ADR 0002·0003 |
| constraintsAndDecisions ×3 | 단일 Mongo 트랜잭션 + Redis 비책임 / 상태 기반 Outbox + 버전·commandId·STALE / 모델 A·B 분리 | ADR 0001·0003·0002 |
| implementation ×6 | 여러 날짜 원자적 HOLD·롤백 / 멱등 동시 요청 처리·422 / Quote 스냅샷 / 트랜잭션 밖 fan-out·채널별 실행기 분리 / 30초 대사·DLQ 재개방 / 독립 검사기 | ADR 0007·0008, 테스트 이름 |
| verification `performed` | method: Testcontainers 동시성·장애 테스트(CI 통과)·독립 검사기·k6 장애 주입 실험 / conditions: 2026-11-12 로컬 단일 PC·가상 채널·이번에 재실행 안 함 / observations: 1,000건 동시 → 확정 ≤ 10, faults 50 VU 초과 확정 0·4초 수렴·중복 적용 0, 정상 50 VU p95 ≈ 10초 미달 / limitations: 가상 채널·로컬·모델 B·도어락·가격 배치 미구현·p95는 버킷 상한 | 실험 02 §2·§4, HoldConcurrencyTest |
| metrics ×3 | `0 건`(초과 확정), `4 초`(수렴), `10 초`(정상 50 VU 전파 p95, 목표 2초 미달) — 각 measuredAt·environment·method·baseline·sourceLabel 채움 | 실험 02 |
| retrospective ×3 | 보장 범위를 먼저 정의 / 미달을 목표 조정 없이 기록 / 다음 과제(디스패처 처리량·모델 B·도어락) | ADR 0002·0009 |
| tags | `개발 중`, `Backend · Kotlin`, `정합성 실험` | — |

### 12.4 화면·코드 변경 (§2·§5·§6 갱신)

- **Projects 순서:** StayGate → Murmur. 이유: 백엔드 정합성 문제·측정 근거가 가장 직접적인 작업을 앞에 둔다. 둘 다 “개발 중/출시 전” 상태 배지를 단다. 두 카드 모두 같은 4행 구조(문제·역할·설계 판단·검증 근거) + 흐름 도식.
- **Hero 근거 링크 3줄:** StayGate(`개발 중 · 초과 확정 0 (중앙 승인 모델 실험)`) → `#projects`, Murmur → `#projects`, ECC → `#open-source`. 데스크톱 첫 화면 높이가 약 48px 늘어나므로 hero.spec 위치 단정으로 확인한다.
- **도식 컴포넌트 일반화:** `MurmurFlow` 대신 `ProjectFlow.tsx` + `src/components/projects/flows/{murmur,staygate}.ts`. slug로 데이터를 고르고, 없으면 도식 없음. quote 검사 테스트는 두 데이터 모두에 적용.
- **StayGate 흐름(코드 근거: ADR 0001·0003·0008, 실험 02):** ① 견적(Quote)으로만 HOLD ② 한 트랜잭션: 날짜별 조건부 차감·예약·멱등 기록·원장·Outbox ↳ 같은 키 재시도: 기존 결과 반환 ③ 디스패처가 트랜잭션 밖에서 채널별 작업으로 fan-out, 리소스당 최신 버전 1건 ④ 보내기 직전 최신 상태를 버전과 함께 전송 ↳ 오래된 버전: 수신 측 `409 STALE` ↳ 실패·타임아웃: 백오프 재시도, 한 채널 장애는 다른 채널과 분리 ⑤ 30초 대사로 채널 노출 재고 수렴 ↳ DLQ 작업도 다시 엶 ⑥ 독립 검사기가 불변식 판정.
- **상세 페이지:** `/projects/staygate/`가 `generateStaticParams`로 자동 생성된다. `ProjectDetail`의 Murmur 전용 블록(`detail-status`, `.architecture`)은 slug 조건을 유지하고, StayGate는 공통 블록 + `ProjectFlow` + metrics 표시(`.metric` 3개)를 쓴다.
- **상세 페이지 상태 줄:** Murmur 전용 하드코딩 상태 문구와 같은 형태를 StayGate에 새로 하드코딩하지 않는다. 상태는 `tags[0]`과 `overview.periodLabel`로만 보여 준다.

### 12.5 테스트 변경 추가

| 파일 | 변경 |
| --- | --- |
| `tests/content.test.ts` | “only the Murmur route” → 정적 params가 `['staygate','murmur']`(projects.ts 순서). StayGate `metrics` 3건 형태 검사, 공개 문구에 회사명(`바카티오`, `vacatio`)·실제 OTA 이름이 없는지 검사 |
| `murmur.spec.ts` | `.project-card` 1 → 2, Murmur 상세 흐름 유지. StayGate 상세 200·`.metric` 3·`#verification`에 “가상 채널”·“미달” 포함 단정 추가(파일명은 유지하되 테스트 이름 구분) |
| `phase5.spec.ts`, `phase7.spec.ts` | `#projects a[href^="/projects/"]` 1 → 2(카드당 상세 링크 1개). 상세 폭 순회에 `/projects/staygate/` 추가 |
| `hero.spec.ts` | 근거 링크 3개 |

### 12.6 실행 순서 반영

R2에 “StayGate 레코드 추가 + intake 기록 + `validate:content`”를 포함한다. R3은 `ProjectFlow` + 데이터 2벌로 바꾼다. R6에서 카드 2개를 연결한다. 나머지 단계는 그대로다.

### 12.7 사용자 확인 권장(구현은 기본안으로 진행)

- StayGate 공개 문구 전문(intake 문서)을 구현 후 화면에서 검토. 특히 측정값 3개와 미달 표기 방식.
- 회사명 비공개·외부 링크 없음 기본안 유지 여부.
- Notion 진행표를 저장소 상태(Phase 0–2 완료)에 맞춰 갱신할지 — 포트폴리오 작업 범위 밖이라 손대지 않는다.
