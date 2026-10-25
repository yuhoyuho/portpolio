# Phase 5 UI 구현·검증 보고서

2026-10-24 KST. 기존 미커밋 변경 위에서 콘텐츠 비의존 UI만 구현했다. Phase 5 전체 완료/실제 콘텐츠 승인/정적 export/배포 성공 보고서가 아니다.

## 구현 범위와 상태

T0501→T0502→T0503→T0504→T0505→T0506 순서로 전부 처리했다. 판정의 단일 기준은 [루트 TASKS](../../TASKS.md)의 Phase 5 표다.

| 태스크 | 상태 | 근거 / 차단 |
| --- | --- | --- |
| T0501 | DONE | 6앵커·native 메뉴·홈/상단·skip-link, 키보드/마우스 탐색 PASS. 실제 연락 연결은 T0506 승인 대기 |
| T0502 | BLOCKED | typography/dark grid/Hero CTA·DTO 렌더/빈 상태 구현·검사. 실제 핵심 카피/표기명·CTA 승인 및 화면 검토 필요 |
| T0503 | BLOCKED | About·구조화 경력/기간/업무/프로젝트 연결 구현·합성 화면 검사. 실제 정확성/게시 승인 필요 |
| T0504 | BLOCKED | 카드·상세8블록/목차·metadata·정적 params 구현. 실제 프로젝트 근거/게시 승인·실제 상세 export/직접 경로/404 필요 |
| T0505 | BLOCKED | 기술 분류·용도·프로젝트/확인 설명 근거 구현·합성 화면 검사. 실제 경험/과장 여부·게시 승인 필요 |
| T0506 | BLOCKED | 승인 연락 DTO·전체 섹션 통합 구현. 실제 연락 링크/전체 실제 콘텐츠 탐색 검사 필요 |

Phase 5 1/6 DONE·5개 BLOCKED. Phase 6 공식 착수 불가/미착수. 기존 P0·태스크 본문/수용 기준·QA10/E04·배포 게이트를 유지한다. 이번 UI 착수 예외를 Phase 6로 확장하지 않았다.

## 파일

- 수정: src/app/page.tsx, src/app/layout.tsx(정적 navItems 연결만), src/app/globals.css, tests/content.test.ts, TASKS.md, docs/TASKS.md, docs/PROGRESS.md.
- 생성: src/components/sections/PortfolioSections.tsx, src/components/projects/ProjectDetail.tsx, src/app/projects/[slug]/page.tsx.
- 테스트 생성: tests/e2e/phase5.spec.ts, tests/support/tsx-hooks.mjs, tests/support/render-fixture.tsx.
- 증거: 이 폴더의 baseline.json, verify.py/integrity.txt, lint/typecheck/unit/playwright/build/direct-build 로그, viewports.json, 화면 PNG. docs/visual-validation/2026-10-24-phase5/REPORT.md.
- 기존 공통 Header/Footer/Container/SectionHeading/ActionLink/Badge/EmptyState/ProjectCard 재사용. 모든 앱 컴포넌트는 Server, 신규 Client/Provider/라이브러리 없음. 모션·게임·임시 앱·실제 콘텐츠·배포 구현 없음.

## 데이터·공개 정책

기존 src/content 및 src/lib/content 계약/validator/selector를 변경하지 않았다. 부모 페이지가 검증된 공개 DTO만 준비한다. 카드와 generateStaticParams·상세 조회/metadata는 같은 검증된 projects를 사용하며 slug를 합성하지 않는다. dynamicParams=false, params Promise를 await한다. 내부 문서/편집 값은 UI props로 전달하지 않는다.

- 미입력: 실제 profile=null·나머지=[] 유지. 여섯 섹션/heading/정적 탐색은 유지한다. 설명은 기존 development+LOCAL_CONTENT_PREVIEW=1에서만 렌더한다.
- review/pending: 편집 계약 상태로 공개 Content 계약에 유입 시 runtime shape/승인 검사로 거부한다. UI에 초안/이름을 표시하지 않는다.
- withheld/private: 편집 상태·사유/값은 앱에 넣지 않는다. 잘못 들어오면 공개 validator/selector/params가 거부한다.
- 공개 승인: 필드별 승인/근거·version digest·필수/참조 검사를 통과한 공개 DTO만 렌더한다. DTO receipt는 수동 검토 기록이며 테스트 receipt는 사용자 승인 증명이 아니다.

Hero의 기본 직무 표기와 섹션 이동 문구는 구조용 UI다. 승인되지 않은 소개/전문성/회사/기간/성과/연락처를 생성하지 않았다. 선택 데이터는 있을 때만 렌더한다. 검증 미실시는 승인된 statement와 limitations, 검증 실시는 method/conditions/observations/limitations 그대로 표시한다. metrics가 있으면 값 외 환경/방법/시점/기준/출처 모두 표시한다.

## 실제 실행

| 명령/검사 | 결과 | 한계 |
| --- | --- | --- |
| npm run lint | 최종 exit0 | 최초 상세 breadcrumb의 raw a 경고2개를 Next Link로 수정 |
| npm run typecheck | exit0 | 실제 Next export 성공과 별도 |
| npm test | exit0·11/11 | 빈 데이터 strict 거부·승인 누락/digest/참조·review/withheld route 거부 포함 |
| CI=1 LOCAL_CONTENT_PREVIEW=1 npm run test:e2e | exit0·14/14 | desktop/mobile 프로젝트 각7개(중복 viewport 보조 검사는 mobile에서 조기 return); 실제 상세 성공 아님 |
| npm run build | exit1 | strict preflight에서 필수4개 누락. 예상 정책 차단 |
| npx next build | exit1 | compile/type PASS, page-data에서 empty generateStaticParams export 제약. RootLayout guard 실행 전에 차단 |
| 문서/불변 검사·git diff --check | PASS | integrity.txt 참조 |

CI=1은 Playwright의 서버 재사용 방지이며 콘텐츠 모드가 아니다. LOCAL_CONTENT_PREVIEW는 기존 dev 빈 상태 설명 플래그이며 production 필수성 검사를 끄지 않는다. 별도 테스트 앱/route fixture를 만들지 않았다.

초기 브라우저 실행 8 PASS/4 FAIL: 테스트 Node 렌더기의 Next subpath 확장자 resolve 문제와 빈 params URL의 실제500/기대404 불일치였다. 테스트 resolver를 고쳤고, 테스트용 근거 설명의 금지 표식을 수정했다(실제 validator는 불변). 실제500을404 PASS로 바꾸지 않고 알려진 차단을 검증하는 테스트로 구분했다. 최종14/14는 이 차단 확인을 포함한다.

## 브라우저·화면 검사

Playwright MCP browser_navigate는 기존 profile 점유로 실패했다. 반복 재시도하지 않고 기존 Playwright CLI/Chrome channel로 검증했다. Node24.22.1·Next16.4.3·Playwright1.64.1, 루프백 http://127.0.0.1:3000 새 dev 서버를 사용했다. 실제 화면 이미지를 열어 직접 확인했다.

- 폭320/390/767/768/769/1023/1024/1025/1440, 높이900: main 6섹션 순서·가로 overflow0. PNG는390/768/1440 대표 폭 저장.
- 실제 홈: H1 하나·H2 다섯·main 하나, skip-link→main focus, mobile summary Enter·키보드 Projects 이동·상단 복귀, focus outline, JS off/reduce 기본 콘텐츠/탐색 확인. 홈 pageerror/console error/requestfailed0.
- 실제 computed 주 섹션 text/background 대비: Hero/Contact15.90:1, About15.49:1. 전체 요소·모든 hover/focus·그리드 선 합성 대비를 전수 통과했다고 주장하지 않는다.
- tests/support의 합성 공개 DTO를 별도 Node 프로세스에서 검증·React static markup으로 렌더하고, 브라우저 setContent로 검사했다. 실제 src/content·Next 공개 route·HTML 배포 산출물로 공급하지 않았다. screenshots의 TEST_FIXTURE_ONLY·합성 명칭은 실제 실적이 아니다.
- 합성1/3카드, 긴 제목/공백 없는120자 기술명, 선택 media/metrics 없음, 역할3종·검증 실시/미실시, 기간 연/월 정밀도·분류/근거 링크·상세8 H2·목차 Enter/회고 앵커를 검사했다. 모바일390×844·desktop1440×900, 추가 tablet768×1024 populated home/detail 검사. 상세 목차는 일반 흐름(모바일 위/desktop 옆), 모든 본문 정적 visible.
- Dark Hero→Light Content→Dark Contact, 녹색 semantic 토큰·편집형 번호/선/시스템 폰트·가로 넘침 없는1/2열을 DESIGN_SPEC/기존 분석 근거와 비교했다. 원본 픽셀 복제/재분석은 하지 않았다.

## Export와 미검증

승인 프로젝트가0개여서 generateStaticParams는[]다. 설치된 Next16.4.3은 output:export에서 최소1개 params를 요구하므로 dev `/projects/not-approved/`도500이고 직접 build도 page-data에서 실패한다. 이 응답은 콘텐츠/프레임워크 차단이며 실제404 성공이 아니다. sentinel slug를 넣거나 output/production guard를 바꾸지 않았다. 실제 자료 승인 후 params가 존재하는 실제 앱 export·직접 상세 새로고침·unknown404·out 공개정보/HTML/RSC/JS/자산을 검사해야 한다. T0404 BLOCKED 유지.

실제 승인 데이터·연락 링크·실제 상세 URL/호스트·메타 origin·이미지/선택 metrics 화면, 200% 확대·VoiceOver·WebKit/Firefox·모든 대비/포커스 및 열린 메뉴 breakpoint focus 유지·성능은 미검증이다. 신규 고급 모션은 구현하지 않았다. Phase 6/commit/push/배포 안 함.
