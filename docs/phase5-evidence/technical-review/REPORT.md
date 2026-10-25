# Phase 5 기술 결함 재검토·Phase 6 착수 범위

2026-10-24 KST. 기존 미커밋 변경 보존. 앱·콘텐츠·설정·production 정책은 수정하지 않았다. Phase 6 구현 없음. 기존 [Phase 5 보고서](../REPORT.md)는 당시 실행 이력이다.

## 원인과 실제 확인

1. src/app/projects/[slug]/page.tsx의 generateStaticParams는 기존 selectStaticProjectParams(content)를 반환한다. 실제 승인 projects=[]이므로 반환은[]이다. 가짜/sentinel slug 없음.
2. dynamicParams=false이며 page/metadata는 Promise params를 await하고 같은 공개 selector에서 slug를 조회한다. 없으면 notFound한다. validator는 slug 정규식/고유성·레코드 shape·필드 승인/근거/digest를 검사한다. pending/private 편집 레코드를 Content로 넣으면 selector/params가 throw한다. URL 문자열이 있다는 이유만으로 데이터/승인이 생성되지 않는다.
3. 설치 Next16.4.3 node_modules/next/dist/build/static-paths/app.js:457~458에서 isStaticExport && generatedParams.length===0이면 일반 Error를 던진다. :625는 nextConfigOutput==='export'를 전달한다. dev/static-paths-worker.js:67도 같은 buildAppStaticPaths를 사용한다. [소스 줄 증거](framework-evidence.txt).
4. 따라서 dev 상세 요청은 실제 페이지 JSX/metadata 조회의 notFound보다 앞선 정적 경로 계산에서500이다. [desktop](detail-http-desktop.json)/[mobile](detail-http-mobile.json) 모두 actualStatus500·detailHeadings0·emptyParamsError=true다. 성공한 상세 렌더가 아니라 오류 화면이다.
5. 테스트 전용 Node 프로세스에서 실제 route 모듈/실제 빈 콘텐츠를 import해 generateStaticParams=[]·dynamicParams=false, missing/UpperCase/invalid_slug 각각 page/metadata의 NEXT_HTTP_ERROR_FALLBACK;404를 확인했다. [함수 결과](route-functions.json). 이는 프레임워크를 통과한 HTTP404 증거가 아니다.
6. 직접 next build도 compile/type 통과 후 page-data에서 같은 예외. npm build는 그 전 strict preflight에서 필수4개 누락으로 차단. production RootLayout guard는 그대로 있으나 직접 build는 이번에도 그 guard에 도달하기 전에 실패했다.

판정: 현재500의 직접 원인은 설치 프레임워크의 **빈 export params 거부**다. 현재 앱은 승인0개와 독립 동적 export route를 함께 사용해 이 제약에 걸린다. 상세 컴포넌트가 정상 HTTP에서 동작한다고 증명한 것은 아니며 실제 HTTP 결함/P5-R01 BLOCKED로 관리한다. dynamicParams=false는 정상적인 params 생성 이후 미등록 경로 처리 정책이지, 이 선행 예외를 잡는 설정이 아니다.

## 수정과 대안

앱 내부 notFound 추가/slug 필터 중복은 이 선행 예외를 해결하지 않으므로 하지 않았다. 정책을 유지한 채 적용 가능한 지원된 라우트 수정은 이번에 확인하지 못했다. 테스트의 성공 오인만 수정했다.

| 대안 | 영향/판정 |
| --- | --- |
| 실제 승인 프로젝트 확보 후 현 구조 검증 | output/계약 유지. 사용자 자료 입력은 Phase 7 이후 계획이므로 현재 대기. 실제 params가 생긴 뒤 export/HTTP404 성공을 다시 확인해야 하며 성공을 보장하지 않음 |
| dev에서만 output:export 해제 | production export를 유지할 수 있어도 dev가 다른 라우팅 정책을 검사하게 됨. 설정/검증 환경 변경 승인 없이는 미적용. strict 콘텐츠 검사 해제와는 별개 |
| dynamicParams=true 또는 generateStaticParams 제거 | static export 지원 계약 위반. 설치 가이드 static-exports의 Unsupported Features에도 명시되어 미채택 |
| 임의 sentinel/fixture slug 삽입 | 공개 params 계약 위반·미승인 URL 생성. 미채택 |
| 빈 상태에서 라우트 제외/다른 URL 구조·Proxy/rewrites로 dev 요청 우회 | 라우트/검증 정책 변경이고 일부는 export 미지원. 현재 구조 검증을 대체하므로 임의 적용하지 않음 |
| Next 버전 변경/패치 | 동작 재현·호환성/lockfile·전체 회귀가 필요한 별도 기술 결정. 특정 대체 버전에서 해결된다고 주장하지 않음. 미적용 |

## 테스트 보완·실행

- tests/e2e/phase5.spec.ts:500을 기대하던 테스트를 실제404 기대 assertion으로 변경. 실패 전에 실제 HTTP 상태/오류 종류/상세 heading 수를 JSON과 attachment로 남기고 fixture 노출 부재도 확인한다. xfail/test.fail/skip으로 해당 실패를 숨기지 않았다.
- 기존 두 desktop 전용 검사의 mobile 조기 return을 명시적 skip으로 바꿔 집계를 정확히 했다. HTTP 테스트2건은 skip 대상이 아니다.
- PHASE5_EVIDENCE_DIR로 이번 증거 폴더를 분리해 이전 로그/PNG를 덮어쓰지 않았다.
- tests/content.test.ts:대문자/underscore/경로 탐색/공백/한글/빈 slug가 params 생성까지 도달하지 못하는 회귀 추가. 기존 pending/private·digest·필드 승인·필수 콘텐츠 거부 검사는 유지.
- tests/route.test.ts, tests/support/check-empty-route.ts:실제 빈 route 함수의404 신호 검사 추가. tsx-hooks.mjs는 test process의 next/navigation 해석만 추가. 테스트 helper를 앱에 import하지 않음. 신규 합성 실적/실제 데이터/fixture route 없음.

| 명령 | 실제 결과 |
| --- | --- |
| npm run lint | exit0 |
| npm run typecheck | exit0 |
| npm test | exit0·13/13 |
| CI=1 LOCAL_CONTENT_PREVIEW=1 PHASE5_EVIDENCE_DIR=docs/phase5-evidence/technical-review npm run test:e2e | **exit1·10 PASS/2 FAIL/2 SKIP**. desktop/mobile 상세 기대404·실제500 두 건 실패 |
| npm run build | exit1·strict CONTENT_GATE_BLOCKED·profile/experiences/projects/skills 미입력 |
| npx next build | exit1·compile/type PASS·빈 params export 제약 |

로그는 이 폴더의 lint.txt/typecheck.txt/unit.txt/playwright.txt/build.txt/direct-build.txt다. CI=1은 새 dev 서버용, 기존 LOCAL_CONTENT_PREVIEW=1은 dev 빈 상태 설명용이며 strict bypass가 아니다.

브라우저는 기존 Playwright CLI/Chrome channel·1440×900/390×844 및 경계9폭·tablet768×1024, http://127.0.0.1:3000 실제 dev 서버다. 기존 MCP profile 점유 한계에 따라 CLI 검증을 재사용했다(이번 MCP 재호출 없음). 메인 순서/키보드·skip-link·메뉴·focus·overflow·JS off/reduce/홈 console/request 검사를 재실행했다. 테스트 격리 static detail/1·3카드/긴 텍스트 렌더도 재검사했다. 새 screenshots는 이 폴더에 저장했다. UI 변경이 없어 이전 Phase 5 화면과 같은 범위의 회귀 검사다.

**전체 E2E/실제 상세는 FAIL**이다. 10개 PASS는 메인/공통·격리 렌더와 그 기본 접근성 근거다. 실제 승인 상세200·정상 Next 렌더/metadata·unknown404·export·산출물 공개정보/실호스트 검증은 미수행/BLOCKED. 함수별404와 setContent 상세 렌더로 대체하지 않는다. 전체 대비/보조공학/200% 확대·production 성능도 이번 통과 항목이 아니다.

## Phase 6 게이트 검토 결과

루트 TASKS의 G-P6-START 정의 참조. 메인/공통 UI·격리 카드/상세 컴포넌트 수준의 승인 모션/반응형·접근성 작업은 기술적으로 부분 READY. 실제 상세 URL/직접 접근/경로 전환·production 측정 의존 작업은500 해소/실제 경로 검증까지 BLOCKED. T0605 선택 효과는 기존 별도 승인 유지.

이번 요청은 정의·검토이며 Phase 6 구현/새 P0 예외 실제 적용을 하지 않는다. 다음 실행 요청에서 준비된 범위만 명시해 착수 예외를 적용할 수 있다. 태스크 전체 완료 기준과 콘텐츠·배포 게이트를 바꾸지 않았다. T0501 DONE·T0502~06 BLOCKED(1/6), T0404 BLOCKED 유지. 실자료 Phase 7 이후 입력 계획은 전체 품질/배포 완료 전에 실제 콘텐츠 승인·연결·export 검증을 해야 한다는 조건을 면제하지 않는다.
