# 콘텐츠 게이트와 기술 검증 분리 검토

2026-10-24 KST. 상태: 분석·기존 범위 검증 완료, 격리 export 실행 구조는 설계안/승인 대기. 실제 앱/콘텐츠/게이트/빌드 명령은 변경하지 않았다.

## 1. 코드에서 확인한 결합 위치

1. package.json:15 `build = npm run validate:content && next build`.
2. scripts/validate-content.ts:3 `validateContent(content)`의 기본값 release=true. 오류가 있으면5~6행에서 CONTENT_GATE_BLOCKED/exit1. 따라서 npm build는 Next 컴파일 전에 중단한다.
3. src/app/layout.tsx:13~16 `NODE_ENV === production`에서 동일한 strict validator를 실행하고 throw한다. 직접 next build는 컴파일·타입 검사 후 이 RootLayout을 prerender하면서 중단한다. npm script만 바꾸어도 우회되지 않는다.
4. src/lib/content/validate.ts:8 기본 release=true,62~68행 profile 및 experiences/projects/skills 필수성 검사. profile은 Hero/About/Contact 필드를 포함한다. 현재 src/content는 profile=null, 나머지=[]이므로 오류4개가 발생한다.
5. src/lib/content/public-selectors.ts:4는 validateContent(content,false)를 사용한다. false는 사이트 전체 컬렉션의 필수성만 제외하며, 들어온 레코드의 shape/승인 경로/근거 경로/digest/필수 필드/참조 검사까지 끄지 않는다. 환경 플래그도 아니고 production RootLayout의 검사를 대체하지 않는다.

실제 실패 이유는 Next 정적 export 기능 충돌이 아니라 필수 실제 콘텐츠 부재다. 그렇다고 게이트 뒤에 실행되지 못한 export 단계까지 정상이라고 판정할 수는 없다. NODE_ENV는 Next 최적화/렌더링 환경이며 사용자 콘텐츠가 게시 준비됐다는 의미가 아니지만, 현재 RootLayout에서는 두 조건이 결합된다.

## 2. 기존 구조의 장점과 한계

- 장점: npm preflight는 일찍 실패하고 RootLayout은 직접 Next 실행도 방어한다. 하나의 validator를 공유하여 정책 규칙은 중복 작성하지 않는다.
- 한계: 실제 게시 데이터 없이 실제 앱의 정적 렌더/최종 HTML·RSC·404·자산 산출물을 끝까지 검사할 수 없다. 외부 preflight와 render guard라는 두 실행 지점이 있으므로 로그 단계도 다르게 읽어야 한다.
- dev smoke는 개발 서버/키보드/골격 검증이다. production 최적화·정적 파일 배포를 증명하지 않는다.
- 기존 fixture는 tests/content.test.ts의 함수/메모리 안에 있고 src/content가 import하지 않는다. selector/validator를 검증할 수 있지만 Next 라우트가 아니다.
- 실제 src/app에는 projects/[slug]가 아직 없다. selectStaticProjectParams 함수의 반환값 검사는 generateStaticParams/직접 상세 새로고침/정적404 검사를 대신하지 못한다. 상세 화면 구현을 앞당기지 않는다.
- 현재 validator의 approval receipt는 수동 검토 기록이다. 테스트에서 만든 digest/경로 목록은 사용자 게시 승인이 아니다. 검증기를 통과한 합성 데이터가 실제 승인 데이터가 됐다고 해석하지 않는다.
- noindex는 접근 제한/배포 방지 장치가 아니다. fixture에 noindex만 달고 실제 앱 경로에 넣는 방안은 채택하지 않는다.

## 3. 이번 실행에서 가능한 검증

| 범위 | 실제 실행/결과 | 한계 |
| --- | --- | --- |
| lint/typecheck | exit0 | export 성공과 별도 |
| 기존 계약·정책 단위8개 | PASS | 실제 사실성/승인 증명 아님 |
| fixture1/3개 카드·static params 투영 | 신규 단위 PASS | Next 라우트 자체가 아님 |
| false에서도 필드 승인 거부/selector throw | 신규 단위 PASS | validator 비활성화 아님 |
| 실제 빈 데이터 strict gate | npm build/direct next build exit1 예상 일치 | export 성공 없음 |
| 기존 LOCAL_CONTENT_PREVIEW=1로 npm build | exit1 예상 일치 | production 우회 불가 |
| desktop1440×900/mobile390×844 smoke | 2/2 PASS, 별도 새 dev 서버 사용 | dev 결과, 실제 모바일/production 아님 |

실행 로그는 같은 디렉터리 checks.json/build.txt/direct-build.txt/preview-gate.txt/smoke.txt. smoke의 CI=1은 기존 서버 재사용을 막는 테스트 실행 설정이며 콘텐츠 검증/production 동작에는 영향을 주지 않는다. 색상/화면/모션 코드는 변경하지 않았으므로 시각 baseline 재생성은 하지 않았다.

## 4. 추가 구현 제안 — 승인 대기

추천안은 실제 앱에 모드를 추가하는 것이 아니라, 저장소 밖 임시 디렉터리에 생성되는 **별도의 테스트 앱/실행기**다. 이 절은 아직 구현·실행하지 않았다. 신규 harness/fixture 공급과 테스트 전용 route 생성은 이번 요청의 ‘방안 검토’ 및 기존 A02의 범위를 넘어갈 수 있으므로 설계만 남긴다. 필수 콘텐츠 검사 제외 예외는 제안하지 않는다.

### 입력과 실행 경계

- tests 아래 합성 fixture를 둔다. 명시적인 TEST_FIXTURE_ONLY 식별자, 실제 인물·회사·연락처가 아닌 테스트 전용 값, 테스트용 receipt를 쓴다. 실제 src/content에는 추가하지 않는다.
- 실행기는 임시 폴더를 생성하고 검증 대상 src/app·공통 컴포넌트·스타일·validator/selector·설정의 필요한 파일만 allowlist로 복사한다. 원본 파일 수정/일시 교체/복원 방식은 사용하지 않는다.
- fixture 공급 파일은 복사본의 src/content에만 생성한다. NODE_ENV=production, strict validator 기본값과 RootLayout guard는 그대로 유지한다. 실제 앱과의 유일한 의도적 차이는 테스트 데이터/테스트 라우트이며 manifest로 기록한다.
- 완전한 양성 fixture는 필수 레코드를 전부 갖춰 strict 검사를 통과시키고, 필수값 누락/승인 경로 누락/변경 digest fixture는 같은 strict 검사에서 실패해야 한다. 실제 자료에 대한 승인으로 기록하지 않는다.
- 실제 next.config의 output:export/trailingSlash/unoptimized 정책을 복사본에서도 유지한다. 원본 package-lock의 도구 버전을 재사용하고 새 의존성 설치/외부 네트워크는 필요 없게 설계한다.
- 원본의 .env, docs, .git, 실제 private 원문은 복사하지 않는다. fixture 전용 빌드라는 표기는 파일명/manifest와 합성 콘텐츠에 넣고 정상 사이트 공개 경로와 구분한다.

### 정적 생성과 라우팅 검증

- 1/3개 fixture를 각각 strict 검사 후 next build. HTML/RSC/JS/CSS/404 파일의 존재와 내부 링크/자산 경로 확인.
- 테스트 전용 `/projects/[slug]/` 어댑터가 필요하면 임시 앱에만 만든다. 공용 selectStaticProjectParams를 generateStaticParams로 연결하고 dynamicParams=false를 적용한다. 화면은 합성 데이터 확인용 최소 probe로 한정하고 Phase 5 상세 화면은 만들지 않는다.
- 승인 누락/비공개 모양 레코드는 validator가 거부하며 slug를 생성하지 않아야 한다. 0개 프로젝트 strict fixture는 의도한 콘텐츠 실패가 정답이다. empty dynamic route의 Next 동작만 따로 조사하려면 최소 framework probe로 분리하고 실제 앱의 production 게이트 통과라고 부르지 않는다. fake sentinel slug를 만들지 않는다.
- out을 loopback 정적 서버로 제공하여 공개 fixture slug 직접 요청/새로고침·unknown404·back link·자산을 검사한다. unknown 요청 시404.html과 HTTP404를 반환하는 정적 서버를 사용한다. 호스트 설정에 의한404와 Next 출력 파일의 존재는 구분한다.
- fixture probe 성공은 테스트 데이터/어댑터에 대한 기술적 증거다. 아직 없는 실제 프로젝트 상세 라우트나 실제 호스트 배포 검증으로 확대하지 않는다.

### 게시 경로와 산출물 분리

- 빌드 산출물은 임시 폴더 안에만 둔다. 저장소 루트 out/.next를 대상으로 쓰지 않는다. 결과 로그/해시/파일명 목록만 저장소 증거 폴더로 가져오고 HTML/JS/자산은 커밋/업로드/배포하지 않는다.
- 승인 후 구현 시 원본 app/content/설정/package의 전후 해시 동일, 실제 app의 import graph에 tests/fixture 참조0, fixture 산출물이 루트 out에 복사되지 않음, 실제 npm build가 여전히 콘텐츠 부족으로 실패함을 회귀 검사한다.
- release 검사에 fixture marker/import 차단을 추가하는 방안은 별도 승인 변경으로 제안한다. 단순 정규식 검색만으로 모든 유출을 증명한다고 주장하지 않는다.
- 실패 시에도 자신이 만든 임시 디렉터리만 정리한다. 배포 커넥터/등록/배포 명령 호출 없음. 수동으로 파일을 다른 곳에 복사하는 행위까지 기술적으로 불가능하게 한다고 주장하지 않는다.

## 5. 승인 항목 및 상태 판정

승인 대기 대상: (1) 위 별도 테스트 앱 실행기/fixture 저장 규칙, (2) 임시 테스트 route probe, (3) fixture import/산출물 차단 회귀 검사 및 필요 시 release 스캐너. 실제 공개 정책, 기존 build 명령, production guard, 필수성 검사 비활성화 플래그는 변경 대상이 아니다.

T0404 원문 수용 기준은 ‘실행한 검사 명령과 결과 기록’이며 이를 변경하지 않았다. 검증 설정/명령 기록 부분은 충족했다. 다만 기존 TASKS Phase 4의 build 통과 게이트 및 TEST_PLAN QA10은 여전히 미충족이고 실제 앱의 정적 export 성공이 미확인이다. 이번에는 T0404 체크를 자동 승격하지 않고 기존 BLOCKED 상태를 유지하되, 기술 검사 PASS와 게시 콘텐츠 BLOCKED를 별도 축으로 기록한다. 이를 T0404 원문에 ‘콘텐츠 승인 완료’를 새로 추가했다는 의미로 읽지 않는다. 추가 승인 대상은 위 격리 검증 구현이며, 기존 원문 수용 기준이나 Phase 게이트를 바꾸는 예외는 제안하지 않는다.

Phase 4 전체 완료/Phase 5 착수/실제 배포 가능 판정은 하지 않는다. 실제 T0203/T0205·G-RELEASE는 계속 BLOCKED. 격리 fixture export가 나중에 성공하더라도 실제 콘텐츠/게시 승인과 실제 앱의 strict build 게이트를 대신하지 못한다.
