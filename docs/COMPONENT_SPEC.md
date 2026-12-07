# 페이지·컴포넌트 계약 — Phase 3

작성일: 2026-10-24 KST. A01 디자인 방향·독립 상세/문제 해결 구성과 A02 공통 기반 범위 승인 반영. 세부 구성은 승인 방향에 일치하는 명세이며, 실제 콘텐츠 공개 승인·완성형 섹션/상세 구현 권한을 뜻하지 않는다. 콘텐츠 의미/필수성은 [CONTENT_SPEC.md](CONTENT_SPEC.md), 값·상태는 [DESIGN_SPEC.md](DESIGN_SPEC.md), 파일/타입 경계는 [ARCHITECTURE.md](ARCHITECTURE.md)가 소유한다.

## 1. 합성 구조

```text
RootLayout (Server)
├─ SkipLink → #main
├─ Header → home + section anchors / mobile details
├─ main#main
│  ├─ Home: Hero → About → Experience → Projects → Skills → Contact
│  └─ Project detail: Breadcrumb → Project header → TOC → 8 detail blocks → #projects link
└─ Footer
```

메인 외 상세의 Header 앵커는 `/#about` 등 홈을 가리킨다. Hero H1, 메인 각 섹션 H2, 경력/프로젝트 항목 H3. 상세는 프로젝트명 H1·본문 블록 H2. 내부 빈 상태에서도 승인 순서를 삭제하지 않는다.

## 2. 공통 UI 계약

| 컴포넌트 | 입력/책임 | 의미·상태·경계 |
| --- | --- | --- |
| Container | children, 폭 variant(default/readable) | 콘텐츠 폭/여백만, 데이터 조회 없음 |
| SectionHeading | id, title, optional description | section aria-labelledby 연결, 왼쪽 정렬 제목만(2026-11-18 경로 라벨 제거), 가짜 통계 없음 |
| ActionLink | 실제 href, label, primary/secondary/text | 탐색은 a/Next Link, 동작은 button. 과한 polymorphic API 없이 구분. 접근성 이름에 목적 포함 |
| Badge | text | span, 기술·역할 텍스트, 버튼처럼 꾸미지 않음 |
| Header | 승인 표기명, 정적 navItems | nav label, native details/summary. ≥768px inline, mobile44px summary. 시각적 이중 nav 중 하나만 접근성 트리에 노출 |
| Footer | 공개 표기명, 빌드 기준 연도 | copyright·상단 링크. 시간 client 갱신 없음 |
| EmptyState | sectionName, missingFields | 로컬 내부 검토 전용, “실제 자료 미입력”. private 사유/값 노출 금지 |
| RoleList | 네 역할 + status/description | dl 또는 목록, 직접/공동/미담당을 글자로 표시, unknown 공개 금지 |
| EvidenceSummary | 공개된 검증 방법·결과·한계 | 비공개 evidence 원문을 prop으로 받지 않음 |
| MediaFigure | 승인 src/alt/size/caption | figure, 공간 예약. 이미지 없으면 컴포넌트 자체 생략 |

링크에 외부 이동 표시를 할 경우 “새 탭”을 접근 가능한 텍스트로 알린다. 기본은 동일 탭; 새 탭이 필요한 승인 링크만 target=_blank + rel=noopener noreferrer. 이메일은 mailto, 복사 버튼/연락 폼은 초기 범위 제외. 아이콘만 있는 링크는 접근 가능한 이름 필수, 장식 SVG는 aria-hidden/focusable=false.

## 3. 섹션 데이터 책임

| 섹션 | 데이터 입력 | 출력·누락 처리 |
| --- | --- | --- |
| Hero | PublicProfile.hero | 직무·표기명·제목·소개·두 CTA. CTA href 존재 검사. 카피 미승인 시 로컬 표식 |
| About | PublicProfile.about | 개발 관점·풀스택 맥락·확인된 백엔드 기여. 초안 전문성 주장을 자동 삽입하지 않음 |
| Experience | PublicExperience[] | 회사/기간/직책/역할, 공개된 프로젝트만 링크. 공개명은 익명 승인 가능, 빈 경력 제외 |
| Projects | selectPublicProjectCards() | 모든 공개 카드, 0개는 로컬 빈 상태/릴리스 실패 |
| Skills | PublicSkill[] | 기술명·맥락·공개 근거 링크, 근거 없는 항목 생략. 분류가 없어도 목록 가능 |
| Contact | approved channels[] | 승인된 수단·링크만. 0개는 로컬 빈 상태/릴리스 실패 |

부모 페이지가 selector로 준비한 공개 DTO만 전달한다. UI는 승인 상태를 임의 해석하거나 missing을 숫자0/“없음”으로 변환하지 않는다. 상세에서 공개할 수 없는 필수 사실은 승인된 대체 표현을 받거나 레코드 전체 보류다. 선택값 누락은 빈 제목/테두리 영역 없이 생략한다.

## 4. ProjectCard

정보 순서: 선택 thumbnail → 공개 프로젝트명(H3) → 목적/문제 summary → 개인 roleSummary → 확인된 기술·용도 → outcomeSummary와 한계 → “프로젝트명 상세 보기” 링크. 기간/tag는 제공 시 메타 영역에만 추가한다.

desktop 2열·한 카드 내부 세로 흐름, mobile1열. 이미지가 있다면16:10 aspect-ratio/object-fit:contain 기본(화면 자르기 승인 시 cover), 없으면 텍스트부터 시작한다. 카드 전체에 click handler를 붙이지 않고 상세 링크 하나를 명확히 둔다. 다른 링크 중첩 금지. hover/focus는 border 강조만, 숨은 본문·추가 CTA 없음. 긴 제목·기술명은 줄바꿈, 고정 높이 없음. 서로 다른 콘텐츠 길이를 맞추려고 글을 자르지 않는다.

카드와 상세는 동일 PublicProject에서 파생하며 detailRef=id, 공개 slug가 없으면 카드도 공개하지 않는다. 가상 프로젝트 placeholder를 실제 카드처럼 렌더하지 않는다. 합성 테스트 fixture는 실제 업무명이 아닌 “레이아웃 테스트”로만 별도 tests에 둔다.

## 5. ProjectDetail

상단은 breadcrumb → 공개명/목적·기간 → 본인 역할 요약 → 기술·관련 승인 링크다. desktop max1200px 안에서 본문760px + 목차220px, mobile 목차가 본문 위에 오는 단일 열. 목차는 일반 흐름이며 sticky 필수 아님.

본문 anchor/순서:

1. `#overview` 개요: 목적·대상·기간, 선택 팀 규모.
2. `#roles` 담당 범위: Frontend/Backend/Database/Integration 각각 실제 상태·설명.
3. `#stack` 기술 스택: 이름·실제 사용 목적.
4. `#problem` 해결할 문제: 현상·영향·근거.
5. `#decisions` 제약과 판단: 결정 주체·선택 이유, 미검토 대안 생성 금지.
6. `#implementation` 구현: 실제 API·DB·트랜잭션·연동 중 관련 내용만, 선택 도식/이미지.
7. `#verification` 검증/결과: 실제 방법·조건·관찰·결과·한계. 미실시도 승인된 사실 그대로.
8. `#retrospective` 회고: 완료 개선과 향후 아이디어 구분.

목차는 이 8개를 사용하고 누락을 감추기 위한 빈 accordion을 만들지 않는다. 읽기 콘텐츠는 모두 펼친 정적 HTML. code/pre·넓은 도식만 별도 수평 스크롤, 해당 영역에 이름/키보드 접근 제공. 이미지 도식에는 본문 텍스트 대체 설명을 둔다. 전후 수치가 없으면 metric panel을 만들지 않는다.

## 6. 상호작용과 접근성

skip-link는 `main`으로 이동하며 main은 필요 시 tabindex=-1. 네이티브 앵커를 기본으로 하고 임의 포커스 이동은 최소화한다. mobile details는 summary Enter/Space 열기·닫기, Tab으로 링크 순회. optional enhancement 적용 시 Escape 닫기 후 summary focus 복귀, 링크 선택 시 닫기와 목적지 포커스 보존을 함께 검증한다. modal/overlay가 아니므로 focus trap 금지. JS 미실행 시 details는 열린 채 링크 선택 후에도 사용 가능하다.

화면 폭 전환으로 현재 포커스가 display:none 영역에 숨지 않도록 메뉴 열린 상태와 breakpoint 양쪽을 검증한다. 수정 전 승인 필요한 실제 콘텐츠는 초안→승인 입력 과정으로 해결하며 client에서 private 데이터를 숨기는 방식으로 구현하지 않는다.


## 7. 실제 Contact 소개 문구 연결 — 2026-10-25

사용자 제공 소개를 위한 optional `PublicProfile.contact.intro`를 추가했다. Contact는 승인된 소개가 있으면 lead 문단 뒤에 기존 연락 링크 목록을 표시한다. 소개가 없으면 기존 링크 목록만 표시한다. channels의 필수성·승인/근거·digest 검사는 유지하며 연락 수단을 새 필드로 대체하지 않는다.

## 2026-11-01 Murmur 구현 갱신

> 2026-11-18 갱신: 아래 문단의 `.project-grid-single`·`.project-featured`·MurmurVisual은 삭제되었다. 현재 Projects는 카드 1열(요약·성과 한 줄 기본 노출, 문제·역할·설계 판단·검증 근거 + ProjectFlow는 “자세히 보기” details 안, 2026-11-21)이며 상세는 DESIGN_SPEC §12를 따른다.

Projects는 1개일 때 `.project-grid-single`과 `.project-featured`를 사용한다. MurmurVisual은 앱 스크린샷이 아닌 구성 일러스트이며 홈/상세에서 재사용한다. ProjectDetail은 기존8개 블록 계약을 유지하고 Murmur 개요에 시스템 도식과 개발 상태를 추가한다. Header의 native details와 HomeEnhancement는 모든 경로에서 작동하고 pathname 변경 시 listener/observer를 재연결한다. 공개 DTO의 구조를 확장하지 않았다.

## 2026-11-18 Open Source 구현

`OpenSource`(PortfolioSections)는 `contributions` 배열을 받아 `ContributionCard`(`src/components/open-source/`)를 렌더링하고, 비어 있으면 기존 EmptyState 규칙을 따른다. `Hero`는 선택 prop `contribution`이 있을 때만 `/#open-source` 배지를 표시한다. 섹션 id와 배지 링크는 같은 상수를 쓴다. 건수·라벨은 `mergedChanges`/`mergedLabel`(public-selectors)에서만 계산한다. `ActionLink`의 `newTab`은 sr-only "(새 탭)"과 aria-hidden ↗를 함께 출력한다. 제목 계층은 h2 섹션 → h3 저장소 → h4 PR이다.
