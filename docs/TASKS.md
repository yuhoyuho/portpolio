# 작업 목록 및 잔여 조사

## 여러 페이지 구조 전면 개편 이후 남은 일 — 2026-12-29

구현과 검증 결과는 [PROGRESS](PROGRESS.md)와 [보고서](visual-validation/2026-12-29-multipage/REPORT.md)에 있다.

- [ ] 사용자 확인 후 커밋·PR. `main` 병합은 운영 배포로 이어지므로 따로 승인받는다.
- [ ] 실제 휴대폰(iOS Safari, Android Chrome)과 화면 낭독기(NVDA, VoiceOver)로 확인한다.
- [ ] 검색 공개 전환: `noindex` 해제, canonical, sitemap, 공유용 이미지(아래 P08과 같은 일).
- [ ] 시안의 99.9%, 131ms, "Aegis AI Security"는 근거 기록이 생기면 다시 검토한다.

## 현재 UI/UX 개선 결과 — 2026-11-01

사용자 지정 프로젝트는 Murmur 하나다. [구현계획](PORTFOLIO_IMPLEMENTATION_PLAN.md)의 페이지 구현과 실제 정적 사이트 검증을 수행했다. [최종 보고서](visual-validation/2026-11-01-murmur/REPORT.md)가 이번 결과의 근거이며 아래 과거 Phase 기록의 차단 상태와 구별한다. 이전 프로젝트 자료와 기존 dirty 변경은 보존했다.

- [x] P01 Notion 프로필·Murmur 상세에서 역할·기간·사례·검증 한계 정리.
- [x] P02 홈/상세 디자인·콘텐츠·컴포넌트·검증 명세 갱신.
- [x] P03 실제 Murmur 공개 콘텐츠1개 및 AI/Mobile 근거 연결.
- [x] P04 대표 프로젝트 하나에 맞춘 홈·헤더 UI/UX 개선.
- [x] P05 Murmur 상세·시스템 일러스트/도식·사례·검증/회고 완성. 실제 앱 캡처는 아래 후속 자산 항목.
- [x] P06 경로별 메뉴·모바일·키보드·reduce/JS off/observer 실패 동작 검증.
- [x] P07 실제 상세200/reload/왕복·unknown404·strict export·정적 사이트39 E2E/단위15·lint/typecheck 검증.
- [ ] P08 도메인·canonical·sitemap·robots 공개 전환·공유용 래스터 OG 및 실호스트 검증. 이름/설명/페이지별 OG 텍스트/favicon은 구현됨.
- [ ] 공개용 실제 Murmur 앱 화면2~3장. 이번 Simulator 상태는 테스트 입력·디버그 오버레이로 게시하지 않았고 현재는 시스템 일러스트 사용.
- [ ] 실제 브라우저200% zoom·VoiceOver/TalkBack·Safari/Firefox·실기기. CSS 텍스트200%/Chromium 에뮬레이션 검사는 완료.
- [ ] Lighthouse performance 점수·TBT·실사용 INP. 모바일CPU4x/Slow4G3회 lab LCP/CLS는 측정 완료.

현재 로컬 포트폴리오의 필수 콘텐츠/build 차단과 P5-R01은 해소됐다. Murmur 서비스 자체의 실제 Provider 평가·운영 배포가 완료됐다는 의미는 아니다. 원격 배포는 실행하지 않았다.

진척의 단일 기준은 [루트 TASKS.md](../TASKS.md)다. 이 파일은 잔여 질문·차단 항목·예정 작업을 관리한다.

## Phase 1 종료 (2026-10-24)

T0101~T0106 DONE(6/6). [분석 보고서](REFERENCE_ANALYSIS.md) 7절에 작업별 수용 기준 검증을 기록했다. REA 우선으로 공개 번들을 분석한 뒤 Playwright로 대조했다. 원본 전체 복원 완료라는 뜻은 아니다.

## 차단 및 미검증 항목

| ID | 상태 | 잔여 항목 / 해제 조건 |
| --- | --- | --- |
| B01 | BLOCKED | REA vendor 번들 worker heap 소진 및 semantic graph 한도/동적 호출. 전체 호출 그래프를 요구할 때 해당 파일만 지원 예산으로 좁혀 추가 분석. 핵심 페이지 함수·시각 후보 분석 근거는 확보됨 |
| B02 | BLOCKED | Wakaru recovery는 현 macOS에서 unavailable. 원본 이름/모듈 복원이 필요하면 Linux x64 + 제공된 Wakaru/prlimit 환경 필요. 무단 설치하지 않음 |
| D01 | 일부 해소 / BLOCKED | Backend Developer 방향·풀스택 사실 유지·백엔드 우선 설명은 사용자 확정. 실제 경력/프로젝트/연락처 및 최종 콘텐츠 승인은 미제공 |
| U01/U02 | 미확인 | exact 패키지 버전/원본 TypeScript/빌드 설정/소스맵, inline JS 전체 자동 분석 |
| U03 | 미검증 | 모든 reduced-motion 경로·대비·보조공학·키보드 순서·태블릿 및 breakpoint 경계. 구현 시 독자 명세로 검증 |
| U04 | 미검증 | 404 도착·외부 링크/영상 재생·발송·AUTO 시간 경계 및 query 우선순위. 현재 분석을 전수 정상 판정으로 읽지 않음 |

## Phase 2 현재 상태 — 게이트 개선 반영 (2026-10-24)

T0201·T0202·T0204 DONE(3/5), T0203·T0205 BLOCKED(2/5). T0202의 순서·기본 목적은 이번 사용자 메시지로 승인됐으며 전체 명세·실제 콘텐츠 승인은 아니다.

- [ ] T0203: 실제 프로젝트 자료에 사실·근거·미확인 구분 적용. 계약/입력 양식 작성과 구분한다.
- [ ] T0205: 전체 계약·정책 명세, Hero/About 및 실제 게시 문구·공개 이름·익명화·연락처·링크·제공 자산·TODO/공개 데이터 분리 승인.
- [ ] 실제 경력/프로젝트/기술/검증 자료 및 공개 연락 수단 확보. CONTENT_SPEC.md 5절 확인 목록 참조.

## 다음 단계와 게이트

- [x] G-DESIGN 충족: Phase 3 설계·A01/A02 범위 승인 반영, Phase 3 5/5 DONE.
- [x] G-IMPLEMENT READY(Phase 4 기반 한정): A01/A02 및 관련 P0 충족. 이번 실행 미착수. 실제 콘텐츠 연결·완성형 섹션·고급 인터랙션은 제외.
- [ ] G-RELEASE BLOCKED: Phase 2 전체 완료·실제 필수 콘텐츠·공개 연락 수단·공개 검사·구현/품질 검증·사용자 배포 승인 확보.
- [ ] 구현 후 visual-validation Skill로 실제 화면·상호작용 검증.

P0는 의존하는 후속 작업에 계속 적용한다. 기존 전체 완료 기준과 개선된 착수 게이트는 [루트 TASKS.md](../TASKS.md)의 단계별 게이트 표를 따른다. 선택 사진·수치·이력서의 부재를 가짜 값으로 채우지 않는다.
위 문장은 Phase 3 당시 기록이며 현재 실행 결과는 아래 Phase 4 판정을 따른다.


## Phase 3 승인 반영 및 별도 결정 — 2026-10-24

T0301~T0305 DONE(5/5). A01 디자인 방향과 기존 세부 명세의 일치를 확인했고 A02 기반 범위 승인을 반영했다. 상세 대조·게이트 판정은 루트 TASKS.md Phase 3을 따른다.

- [ ] Phase 4 실행 요청 후 승인된 기반만 구현. 현재 T0401~T0404 전부 미착수.
- [ ] T0203/T0205: 실제 자료·전체 콘텐츠/게시 승인 유지. A02는 타입/검증/상태 처리의 기반 범위 승인이다.
- [ ] 호스팅·도메인·공개/배포 승인, 커스텀 폰트·전체 테마 전환·고급 효과, Lucide 의존성 도입은 별도 결정.
- [ ] 필수 콘텐츠 검사를 우회하는 별도 로컬 production 모드는 명시 승인되지 않아 보류. 기반 착수를 차단하지 않음.
- [ ] 패키지/Node 버전은 T0401에서 확인·고정. 실제 브라우저/접근성/성능 검증은 구현 후 실행.

완성형 섹션·프로젝트 상세 화면·고급 인터랙션은 Phase 4에 포함하지 않는다. 이번 승인 반영에서는 앱 생성·npm 설치·UI 구현·배포를 하지 않았다.


## Phase 4 실행 후 잔여 항목 — 2026-10-24

- [x] T0401 초기화·dev 실행·버전/lockfile.
- [x] T0402 토큰/공통 UI·데스크톱/모바일 골격.
- [x] T0403 타입/빈 데이터·공개 selector/runtime validator·단위8개.
- [ ] T0404 BLOCKED: 검증 설정·lint/typecheck/E2E 통과. 엄격 production export는 필수 승인 profile/experience/project/skill 부재로 실패. 콘텐츠 게이트 우회 금지, 실제 자료·T0203/T0205 승인 후 재실행.
- [ ] export 성공 후 out/HTML/RSC/JS/자산 공개정보 스캔, 승인 slug 직접 새로고침·unknown404 및 호스트 basePath 검사.
- [ ] 전체 섹션/메뉴 연결·공통 카드 상태/긴 문구·확대·스크린리더/다른 브라우저 검증은 구현 단계에 맞춰 수행.
- [ ] 당시 Phase 5 BLOCKED. 현재는 아래 착수 게이트 승인 반영 판정을 따른다. 실제 콘텐츠 연결에는 관련 자료·게시 승인 필요.

이 절이 현재 상태다. 위 Phase 3 “미착수/예정” 목록은 당시 이력이다. 상세 명령/제약은 phase4-evidence/REPORT.md 참조.


## 게이트 분리 검토 후 잔여 작업 — 2026-10-24

- [x] 원본 코드의 preflight/RootLayout 결합 위치 분석, 기존 lint/typecheck/단위10개/smoke2개 재실행, production gate 예상 실패 확인.
- [ ] 승인 대기: 저장소 밖 별도 테스트 앱/fixture·임시 route probe와 원본 불변/import·산출물 분리 검증 실행기. [구체 설계](phase4-evidence/gate-separation/DESIGN.md) 참조. 실제 앱에 로컬 production 모드/검사 비활성화 플래그를 추가하는 안이 아니다.
- [ ] 실제 앱 정적 export 성공·실제 상세 경로·out 공개정보 검사. 현재 기술 부분 검사 PASS와 콘텐츠 BLOCKED를 구분한다.
- [ ] T0404의 설정/명령 기록 조건은 충족했지만 이번 실행은 기존 체크/Phase 게이트 판정을 자동 변경하지 않음. 정적 export 성공은 아직 미확인이고 원문 완료 조건·Phase 게이트는 그대로 유지.
- [ ] 실제 콘텐츠/승인 T0203/T0205·G-RELEASE 차단 유지. Phase 5 UI 착수는 아래 별도 게이트 적용.

## Phase 5 착수 승인 반영 후 잔여 작업 — 2026-10-24

- [x] 게이트 분리 승인 반영: G-P5-START READY. dev·lint·typecheck·단위10/10·기본 smoke2/2 및 Phase 3 설계 승인 확인. 상세 기준은 루트 TASKS.md 참조.
- [ ] Phase 5 실행 요청 후 콘텐츠 비의존 UI 구현. 현재 TODO 0/6, 이번에는 구현하지 않음.
- [ ] 실제 콘텐츠 연결 전 T0203 정리·T0205 관련 계약/문구/자산/링크·공개 승인 확보. 전체 명세/Phase 2 완료 조건 유지.
- [ ] T0404 BLOCKED 유지: 실제 필수 콘텐츠 승인 후 strict build/export 재실행. Phase 5 관련 정적 경로/완료 검증·QA10/E04·Phase 7/8 배포 검증 생략 금지.
- [ ] 호스팅/도메인·배포 및 기존 선택사항 승인 유지. 별도 임시 테스트 앱/fixture probe는 이번 승인에 포함하지 않으며 구현하지 않음.

이 절이 현재 착수 판정이다. 위 기반 한정 READY·Phase 5 BLOCKED 기록과 설계 문서의 당시 미착수 문구는 각 작성 시점의 기록이며 현재 진척/게이트는 루트 TASKS.md를 따른다. production 콘텐츠 검증과 원래 태스크 수용 기준은 변경하지 않았다.

## Phase 5 UI 실행 후 잔여 작업 — 2026-10-24

현재 상태는 루트 TASKS의 Phase 5 판정을 따른다. T0501 DONE, T0502~06 BLOCKED(1/6).

- [ ] T0203/T0205 실제 카피·경력·프로젝트/기술·연락처·자산/링크·게시 승인 후 T0502~06 실제 화면/정확성/연결 검증.
- [ ] 승인 프로젝트 확보 후 실제 상세 route·generateStaticParams·export·직접 새로고침·unknown404 검증. 현재 빈 params는 Next16.4.3 export 제약으로 dev500/direct build 실패. 가짜 slug 추가 금지.
- [ ] T0404 strict export·QA10/E04·out 공개정보 검사, Phase 7/8 품질·실호스트/도메인 검증 유지.
- [ ] 실제 콘텐츠·전체 상태 대비/스크린리더·200% 확대·WebKit/Firefox·승인 이미지/선택 metrics 화면 검증. 이번 대비는 주 섹션 text/background computed 값만 검사.
- [ ] Phase 6 공식 착수는 의존 P0 해소/별도 승인 전 불가. 이번에는 실행하지 않음.

UI 구현 및 테스트 검증 증거는 [Phase 5 보고서](phase5-evidence/REPORT.md)에 기록했다. 기존 저장소 밖 임시 테스트 앱 제안은 구현하지 않았다.

## Phase 5 기술 재검토 후 잔여 작업 — 2026-10-24

- [ ] 상세 HTTP500/P5-R01: export+빈 params의 설치 Next 제약. 실제404 기대 테스트를 유지하고 실제 콘텐츠 승인 후 상세 URL·정적 params/export·unknown404·산출물을 검증. 정책 변경 대안은 임의 적용하지 않음.
- [ ] G-P6-START 기술 부분 READY 범위는 루트 TASKS 참조. 메인/공통·격리 컴포넌트 작업은 준비됐으나 이번 검토에서는 구현/새 P0 예외 적용 없음. 다음 실행 요청에서 범위를 명시할 수 있음. 상세 HTTP 의존 작업은 BLOCKED.
- [ ] 실자료는 사용자 계획상 Phase 7 이후 입력 예정. T0203/T0205·T0502~06·T0404 전체 완료 및 배포 전 검증 조건은 유지.
- [ ] 실제 상세 HTTP·전체 E2E는 현재 FAIL; 함수404/격리 상세 렌더/메인 PASS를 전체 정상으로 해석하지 않음.

현재 증거: [기술 재검토](phase5-evidence/technical-review/REPORT.md). 위 과거 Phase 6 일괄 차단 기록은 현재 범위별 기술 검토와 구분한다.


## Phase 6 부분 착수 승인 반영 후 잔여 작업 — 2026-10-24

현재 판정은 [루트 TASKS.md](../TASKS.md)의 G-P6-START 부분 착수 승인 절을 따른다. 위 “별도 승인 전 불가/예외 미적용”은 과거 기록이다. 이번에는 게이트·문서만 갱신했고 구현하지 않았다. Phase 6 TODO 0/5 유지.

- [ ] T0601 부분 READY: 메인 공통 진입/스크롤·상태 전환, M01~M06·visible fallback 범위만 구현/검증.
- [ ] T0602 부분 READY: 공통 Hover / Focus / Active·키보드/touch 및 기존 테스트 격리 카드 상태만 구현/검증.
- [ ] T0603 부분 READY: 메인/공통·기존 격리 UI 반응형/키보드/접근성 개선. 실제 콘텐츠·승인 자산·상세 URL 최종 검증은 BLOCKED.
- [ ] T0604 부분 READY: 위 범위 reduced-motion·JS off/observer 실패·과부하 점검. 실제 상세/production 성능·export 검증은 BLOCKED.
- [ ] T0605 TODO·이번 미승인: 선택 고급 효과의 별도 승인·성능 확인 조건 유지.
- [ ] T0203/T0205·T0404·T0502~T0506·G-RELEASE BLOCKED 유지. Phase 5 수용 기준/완료 조건 변경 없음. P0 착수 예외는 위 비의존 범위에만 적용.
- [ ] P5-R01 상세 HTTP 결함 BLOCKED 및 desktop/mobile 기대404·실제500의 테스트 2건 FAIL 추적 유지. 최신 전체 E2E 10 PASS/2 FAIL/2 SKIP(exit1); 상세 실패 skip/기대500/xfail 변경 금지. 이번 재실행 없음.
- [ ] 실제 필수 콘텐츠 정리·관련 명세/게시 승인·연결 후 strict build로 T0404 재판정, 실제 상세200/metadata·직접 새로고침·unknown404·params/export·out 공개정보 검사. QA10/E04·Phase 7 전체 완료/Phase 8 배포 전 검증 및 실호스트/basePath 재검증 필수.

실제 경력/프로젝트/연락처·가짜 slug 생성, production gate 우회, Export 정책/Next 버전 변경, 미승인 라이브러리 설치는 승인 범위 밖이다. 부분 착수 승인은 전체 태스크 DONE이나 콘텐츠/배포 승인으로 확대하지 않는다.


## Phase 6 실제 구현 후 잔여 항목 — 2026-10-25

현재 상태는 [루트 TASKS](../TASKS.md)의 Phase 6 실행 판정과 [증거 보고서](phase6-evidence/REPORT.md)를 따른다. 위 미착수 기록은 과거 이력이다.

- [ ] T0601~T0604 전체 BLOCKED: 승인된 메인/공통 모션·인터랙션·반응형·접근성·fallback 구현/검증은 완료. 실제 콘텐츠·상세 URL·production 성능 의존 최종 검증은 남아 있어 전체 DONE 체크하지 않음.
- [ ] T0605 TODO·미승인/미구현 유지.
- [ ] P5-R01: desktop/mobile 기대404·실제500 2 FAIL 지속. 이번 전체 E2E22 PASS/2 FAIL/2 SKIP(exit1), 신규 Phase 6 12검사 PASS. 기존 상세 assertion 보존.
- [ ] 실제 자료/승인 T0203/T0205·T0502~T0506·T0404·G-RELEASE 및 상세 라우팅/export BLOCKED 유지. 자료 승인·연결 후 strict build·실제 slug200/metadata/reload·unknown404·산출물 공개정보 검사.
- [ ] 전체 상태 대비 전수·VoiceOver/실제200% 브라우저 zoom·WebKit/Firefox·실기기·실제 OS 탭 복귀·production 성능·실호스트/basePath 검증. 이번은 200% root 글자 확대·Chrome/touch 에뮬레이션·visibilitychange 합성 이벤트까지 확인.
- [ ] Phase 7 실행 요청 후 메인/공통·격리 UI의 가능한 품질 검증. 이번 자동 착수 없음, 전체 완료/배포 검증 면제 없음.


## Phase 7-A 검증 후 잔여 항목 — 2026-10-25

현재 판정은 [루트 TASKS](../TASKS.md)의 Phase7-A 표와 [검증 보고서](phase7-evidence/REPORT.md)를 따른다. 앞 절의 Phase7 미착수는 당시 이력이다. 이번은 별도 콘텐츠 비의존 수행 범위이며 기존 태스크 완료 조건/체크박스는 유지했다.

- [ ] T0701~T0705 전체 BLOCKED·Phase7 0/5: 메인/공통/격리UI 검증은 완료. 실제 콘텐츠/상세·production/보조공학/교차엔진 조건이 남았다.
- [ ] P5-R01: 기대404·실제500 desktop/mobile 두 실패 유지. 최종 전체 Playwright34 PASS/2 FAIL/2 SKIP, exit1. 기존 실패 assertion 보존. preview 제한24 PASS는 상세 HTTP 성공이 아니다.
- [ ] T0203 실제 자료·T0205 관련 명세/게시 문구·이름/익명화/연락처/링크/자산 공개 승인. 실제 필수 자료 연결 범위와 Phase7-B 실행 요청이 필요하다.
- [ ] 실제 승인 slug200/metadata/reload·Home→Detail→Home·unknown404/P5-R01 해소·strict build/export(T0404)·out/HTML/RSC/JS/자산 공개정보 검사. production gate 변경/가짜 slug 금지 유지.
- [ ] 실제 긴 카피/URL·이미지/역할/검증 결과·메일/외부링크·카드/상세 대비·반응형/alt 재검증.
- [ ] Firefox/WebKit 실행 파일 준비 후 교차 엔진 검사. 현재 launch 실패·미검증, PASS 아님. VoiceOver/Safari·실제200%zoom·실기기·OS 탭복귀·느린 네트워크/승인 이미지 실패 보완.
- [ ] production Lighthouse3회·번들/이미지/폰트/레이아웃·실제 도메인 canonical/OG/robots/sitemap. 현재 dev 표본을 최종 성능/SEO로 사용하지 않는다.
- [ ] G-RELEASE·T0404·T0502~06·기존 전체 콘텐츠 의존 조건 유지. 호스트/basePath/HTTP404는 실환경에서 재검증하며 Phase8은 시작하지 않았다.


## 실제 자료 수령 후 잔여 입력 — 2026-10-25

- [x] 제공 Experience/Skills/FIVLO/Deokhugam/Findex를 사용자 진술과 미확인 필드로 정리, 제공 문구/명칭/링크의 명시적 공개 승인 기록. Experience1·Skills5분류만 승인 receipt로 부분 연결.
- [ ] 이름/표기명·Hero/About 문구·기존 풀스택 경험 맥락·공개 연락 수단. 프로젝트 기반 경험과 회사 경력 관계를 자동 추정하지 않음.
- [ ] 프로젝트별 Frontend/Backend/Database/Integration 실제 direct/shared/none·담당 설명, 제약/판단 주체/이유, 검증 방법/조건/관측/한계·회고. unknown을 none/notPerformed로 바꾸지 않음.
- [ ] Findex 제공 GitHub URL 비로그인404: 정확한 주소/공개 여부 또는 링크 제외 확인.
- [ ] FIVLO 수치 약10만건·47초→3.2초는 측정 자료 없음(사용자 확인)으로 공개 보류. 추가 근거가 없으면 숫자 성과 없이 상세를 완성할 공개 문구 확보.
- [ ] T0203/T0205·실제 상세/P5-R01·T0404/export·전체Phase7/production 검증·G-RELEASE 차단 유지. Phase8 미착수. 자세한 장부: [CONTENT](content-intake/2026-10-25/CONTENT.md).


## Hero/About/Contact 입력 반영 후 — 2026-10-25

- [x] 표기명 이유호·제공 Hero/About·Contact 소개·GitHub·leeyuho123@naver.com 연결 및 검증. 앞 절의 해당 입력 대기는 당시 이력이다.
- [ ] 프로젝트별 역할/실제 판단/검증 조건·한계/회고, Findex 링크 확인, FIVLO 수치 근거/보류 유지.
- [ ] strict build는 프로젝트 부재1항목으로 BLOCKED. 실제 상세·P5-R01·Export/산출물·production 품질·전체Phase7/G-RELEASE·Phase8 조건 유지.

## FIVLO 상세 콘텐츠 준비 후 잔여 항목 — 2026-10-25

- [x] 기존 계약 확인·커밋 고정 코드 근거와 사용자 진술 분리·초안 작성·자동 테스트 실행.
- [ ] 네 역할 영역 direct/shared/none와 설명·도입 결정 주체·실험 대상 Job 확인.
- [ ] 제공 MySQL과 현재 PostgreSQL/PostGIS 차이, GitHub Actions 파일의 다른 위치/브랜치 확인.
- [ ] 신규 설계·결과 요약·Trade-offs·실제 회고 확인 및 FIVLO 검토본 버전별 공개 승인.
- [ ] 승인 후 기존 DTO/receipt/selector/UI로 연결, 실제 상세200/metadata/reload·홈 왕복·unknown404/P5-R01·strict Export 검증.
- [ ] P5-R01 기대404/실제500 유지. 전체 E2E34 PASS/2 FAIL/기존2 SKIP. T0203/T0205·T0404·Phase7-B 전체·G-RELEASE BLOCKED 유지, Phase8 미착수.

[초안](content-intake/2026-10-25/FIVLO.md) · [검증](content-intake/2026-10-25/FIVLO_VALIDATION.md).


## CI/CD 계정 연결 — 2026-11-01

- [ ] docs/DEPLOYMENT.md에 따라 Vercel Hobby 프로젝트와 GitHub production environment 연결, VERCEL_TOKEN/VERCEL_ORG_ID/VERCEL_PROJECT_ID 등록.
- [ ] main 브랜치 보호/필수 Quality checks 설정 및 실제 GitHub Actions 검사·배포 성공 확인.
- [ ] 깨끗한 CI 환경에서 production 빌드 재검증. 로컬 기존 .next 캐시의 중복 디렉터리 scandir 오류로 이번 빌드 실패.
- [ ] Production 공개 URL 비로그인 접속·상세 새로고침·404 및 rollback 확인.


## CI 정적 E2E 수정 후

- [ ] 수정 push 후 GitHub Actions 전체 E2E·production 배포 성공 확인.
- [ ] 로컬 중복 캐시 scandir 오류 해소 후 새 build·전체 정적 E2E 재검증.

## 2026-11-04 Kimi 모션 후속
- [ ] CI 정적 export 모드에서 전체 E2E 확인(push 후 GitHub Actions).
- [ ] 카드 펼침(E) 중간 프레임 캡처 및 실제 사용 시 겹침 구간 가독성 확인.
- [ ] Safari·Firefox에서 먹 번짐 SVG 마스크·문자 롤링 위치 확인.
- [ ] 인트로 커버: CI 정적 export E2E, iOS Safari 주소창 변화 시 고정·진행률, Firefox background-clip:text 확인.
- [ ] 기본 병렬 워커에서 다중 뷰포트 E2E 2건의 dev 서버 타임아웃 여유 확보 여부 검토(CI 정적 서버 결과로 판단).

## 2026-11-18 Open Source 후속
- [ ] (사용자 결정) #3920 공개 제목: 원문 주제가 컬럼 이름 변경(rename)이므로 "컬럼 이름 변경 과정의 데이터 정합성 개선"으로 바꿀지 결정. 바꾸면 `contributions.ts` receipt digest를 다시 생성해야 한다.
- [x] Next.js 16.4.3 보안 권고: 2026-12-29에 16.5.3으로 업그레이드했다. 검증 결과는 [PROGRESS](PROGRESS.md)에 적었다.
- [ ] `tests/e2e/intro.spec.ts:35`, `phase5.spec.ts:59`의 `http://127.0.0.1:3000` 하드코딩을 baseURL 기준으로 바꿀지 검토(로컬 3000 점유 시 오탐).
- [ ] 커밋·push 후 GitHub Actions 정적 E2E와 Vercel 배포 화면에서 Open Source 섹션·배지 확인.
- [ ] Safari·Firefox에서 sticky 요약(`overflow:clip`)과 inline 제목 링크 밑줄, 실기기 터치 확인.

## 2026-11-18 스타트업 백엔드 디자인 후속 (레퍼런스 조사 완료, 구현 미착수)

- [ ] 리디자인 요청 시 REFERENCE_ANALYSIS §10 / DESIGN_SPEC §11을 기준으로 채택할 방향과 기본 테마를 구체화.
- [ ] 인트로·Hero 통합, 내비게이션 압축, 프로젝트/기여 요약의 정보 위계 개선을 작은 작업 단위로 구현.
- [ ] Murmur 기술 도식을 실제 구현 근거와 대조하고, 기존 공개 상태·콘텐츠 계약·모션 요구의 변경 범위를 점검.
- [ ] 구현 후 실제 데스크톱/모바일·키보드·앵커 이동·reduced motion·콘솔을 검증. 이번 레퍼런스 조사 결과를 구현 검증으로 대체하지 않음.

## 2026-11-18 Backend Clean 재구성 후속

- [ ] (사용자 검토) StayGate 공개 문구 전문([입력 기록](content-intake/2026-11-18/STAYGATE.md))과 측정값 3개·미달 표기를 화면에서 확인. 회사명 비공개·외부 링크 없음 기본안 유지 여부.
- [ ] (사용자 검토) Murmur 실행 흐름에 상태 이름(`QUEUED`·`GENERATING`·`FAILED`)을 공개하는 것에 동의하는지. 원하지 않으면 한국어 설명으로 교체.
- [x] 커밋·push 후 GitHub Actions 정적 E2E(Linux, python 서버) — 2026-11-18 실행 44250471635 성공, 배포 job 성공.
- [ ] 배포된 production 화면을 브라우저로 직접 확인(두 테마, 모바일).
- [ ] Safari·Firefox에서 테마 script·`color-scheme`·sticky 헤더 확인, iOS 실기기 터치.
- [ ] 모바일 홈 길이(390px 기준 약 10,000px): 프로젝트 카드 2개가 길다. 카드 4행을 줄일지 화면 검토 후 결정.
- [ ] StayGate Phase 3 병합 또는 Murmur 저장소 변경 시 콘텐츠·흐름 도식 재대조(각 intake의 커밋 해시 기준).
- [ ] Notion `vacatio` 진행표는 Phase 0까지만 갱신되어 있다(저장소는 Phase 2까지 병합). 포트폴리오 범위 밖이라 수정하지 않았다.
- 해결됨: 2026-11-18 Open Source 후속의 “하드코딩 3000 → baseURL” 항목, 스타트업 백엔드 디자인 후속 4개 항목.

## 2026-11-28 화면별 UI 개선 후속

세부 화면과 수용 조건은 [DESIGN_SPEC §13](DESIGN_SPEC.md#13-2026-11-28-화면별-ui-개선안)에 정리했다.

- [x] P0. 공통 헤더·Hero와 프로젝트 카드의 링크/토글 순서를 정리하고 데스크톱·390px 화면을 검증했다.
- [x] P1. StayGate 검증과 Murmur 생성·재연결 흐름을 상단에 요약했다. 기존 상세 경로와 본문 앵커를 확인했다.
- [x] P2. PR, 경력, 소개·스택, 연락 및 복귀 링크의 정보 위계를 맞췄다.
- [x] 320·390·768·1440px 두 테마, 키보드·터치·해시·no-JS·reduced motion과 정적 export를 검증하고 lint·typecheck·단위 테스트·E2E를 실행했다. [화면 검증 보고서](visual-validation/2026-11-28-ui/REPORT.md)

## 2026-12-04 — 프로젝트 최신화 후속

- [ ] StayGate·Murmur 최신화 문구와 진행 단계 트랙을 화면에서 사용자 검토 (docs/content-intake/2026-12-04/PROJECTS.md)
- [ ] `docs/visual-validation/2026-11-01-murmur/detail-*.png` 5장: 2026-12-04 디버그 E2E가 증거 경로 없이 실행돼 덮어씀. 유지 또는 `git checkout`으로 복원 결정 필요

## 2026-12-12 — TripRush 후속

- [ ] TripRush 제품 API와 검증 결과가 공개되면 구현 단계, 실측 수치와 GitHub 링크를 업데이트한다.

## 2026-12-29 — UI/UX 고도화 후속

- [ ] 사용자 검토 후 `feat/ui-polish`를 PR로 올리고 배포 승인 받기. 승인 전에는 `main`에 병합하지 않는다.
- [x] Firefox와 WebKit(Windows용) 확인: 다섯 폭 조작 통과. 200% 확대도 통과.
- [ ] 실제 Safari(macOS, iOS)와 실기기 확인: 한글 굵기, 고정 헤더와 목차, 터치.
- [ ] VoiceOver·NVDA로 장애 선택, 전송 재생의 상태 안내(`role="status"`)를 들어 보기.
- [ ] 모바일 첫 화면 속도: Noto Sans KR 웹폰트 전송량이 크다. 글자 범위 축소나 시스템 한글 폰트 사용은 디자인이 바뀌므로 따로 결정한다.
- [ ] 무채색·굵기 500 이하 원칙(§14)을 계속 유지할지 결정. 상태 색을 한 가지 더하면 장애와 복구를 더 빨리 구별할 수 있다.
