# 실제 콘텐츠 수령 및 부분 연결 — 2026-10-25

## 승인·출처·공개 경계

- 출처: 같은 채팅에서 사용자가 제공한 Experience·Skills·FIVLO·Deokhugam·Findex 본문. 아래 사실은 **사용자 진술**이며 독립적인 코드/성과 감사 결과가 아니다.
- 사용자 후속 답변: **“제공한 문구·프로젝트명·GitHub 링크 공개 승인”**. 실제 문구/명칭/링크의 공개 승인을 확보했다. 누락 정보나 새 문구·전체 콘텐츠 명세/완성된 profile 승인으로 확대하지 않는다.
- 성능 측정 환경·방법/횟수·개선 방식·결과 자료 질문에 **“없어”**라고 답했다. 수치의 사용자 진술과 증명 가능한 측정 근거를 구분한다.
- [승인 기록](approval.json) version `user-approved-2026-10-25-experience-skills-v1`. 공개 데이터의 receipt는 이 승인 버전과 정확한 값의 SHA-256/필드 경로를 연결한다. evidencePaths는 사용자 진술/편집 검토 확인이지 외부 실증 인증이 아니다.
- 공개 연결: Experience 1항목·Skills 5분류. 실제 프로젝트는 필수 상세 계약 미충족으로 docs에 보관한다. Hero/About/Contact는 미입력. 앱의 production gate·타입/validator·프로젝트 필수 정책을 완화하지 않는다.

## Experience — 사용자 제공 사실

**Backend Developer | 프로젝트 기반 개발 경험**, **2025.07 – 2025.11**.

Spring 기반 백엔드 개발을 중심으로 루틴 관리 애플리케이션, 독서 커뮤니티, 주가 분석 서비스 개발에 참여했습니다. 인증과 외부 API 연동, 배치 처리, 데이터베이스 마이그레이션, 배포 자동화 및 모니터링 기능을 구현했습니다.

- 백엔드 API 및 인증: JWT 인증, 소셜 로그인, Redis 기반 Refresh Token 관리 기능 구현
- 데이터 처리: Spring Batch를 활용한 대용량 데이터 처리 및 외부 OpenAPI 데이터 연동
- 배포 자동화: Docker, AWS EC2, GitHub Actions 기반 배포 환경 및 CI/CD 파이프라인 구축
- 데이터베이스 관리: Flyway를 활용한 데이터베이스 스키마 버전 관리
- 모니터링 및 장애 대응: MDC 로그 관리, Prometheus·Grafana 기반 배치 실행 지표 시각화 및 설정 오류 해결

주요 기술: Java · Spring · MySQL · Redis · Docker · AWS · GitHub Actions · Spring Batch.

`organizationLabel=프로젝트 기반 개발 경험`, `position=Backend Developer`, 시작2025.07/종료2025.11/current=false로 연결했다. 회사 재직/고용 형태/학력·교육기관으로 추정하지 않는다. 이전 회사 프론트엔드/백엔드 경험(F01)을 이 자료로 대체하거나 같은 경력으로 합치지 않는다. 공개 상세가 아직 없으므로 projectIds는 넣지 않았다.

대표 성과 원문 **“약 10만 건의 데이터 처리 시간을 47초에서 3.2초로 단축하여 약 93%의 처리 시간 개선”**은 아래 M01로 보관하며 공개 Experience 책임 목록/성과/metrics에 삽입하지 않았다.

## Skills — 승인 내용과 연결

| 분류 / 기술 | 제공된 사용 맥락 |
| --- | --- |
| Backend / Java · Spring · Spring Batch | Java와 Spring 기반 백엔드 기능 및 비즈니스 로직 개발 / Spring Batch를 이용한 대용량 데이터 일괄 처리와 외부 API 데이터 관리 / JWT 인증, 소셜 로그인 및 Refresh Token 관리 기능 구현 |
| Database & Cache / MySQL · PostgreSQL · Redis · Flyway | 관계형 데이터베이스를 활용한 서비스 데이터 관리 / Redis 기반 Refresh Token 관리 / Flyway를 활용한 DB 스키마 변경 및 마이그레이션 관리 |
| DevOps & Infrastructure / Docker · AWS EC2 · GitHub Actions | Docker를 활용한 애플리케이션 배포 환경 구성 / AWS EC2 기반 서비스 배포 / GitHub Actions CI/CD 파이프라인 구축 / Docker 이미지 캐시 및 배포 환경 문제 분석·해결 |
| Monitoring & Logging / Prometheus · Grafana · MDC | Prometheus와 Grafana를 활용한 Spring Batch 실행 지표 시각화 / MDC 기반 로그 헤더 관리 / 모니터링 수집 대상 설정 오류 분석 및 해결 |
| Additional Experience / JavaScript · Python · React.js | 프론트엔드 및 기타 애플리케이션 개발 관련 기술 경험 |

공개 Skill의 category/name/usageContext/evidenceRefs.statement로 연결했다. 공개 프로젝트를 가리키는 가짜 참조를 넣지 않았다. 기술별 숙련도/연차·PostgreSQL 사용 프로젝트·Python/React 세부 기능을 추정하지 않았다. 추가 경험의 구체적인 프로젝트 사용 맥락은 더 보강할 수 있지만 사용자 확인된 업무 설명 statement를 허용하는 기존 계약을 적용했다.

## 프로젝트별 사실·미확인 구분

### FIVLO — 루틴 관리 애플리케이션

- 기간: **2025.07 – 2025.09**.
- 팀: **3명 (Backend 2명, Frontend 1명)**.
- 사용자 역할: **Backend Developer**.
- 소개: 사용자의 루틴과 일정을 관리하고, AI 기반 맞춤 일정 추천 및 알림 기능을 제공하는 애플리케이션.
- 제공한 구현: JWT 기반 인증 및 Google·Kakao·Apple 소셜 로그인 / Redis 캐시 Refresh Token 관리 / Spring Batch 대용량 일괄 처리 / Gemini API 사용자 맞춤 일정 추천 / Kakao Map API 및 Firebase 기반 알림 관련 연동 / Flyway 마이그레이션 / Docker·AWS EC2·GitHub Actions CI/CD.
- 제공한 결과: Spring Batch 기반 데이터 처리 성능 개선. 전후 수치는 M01로 분리한다. 개선한 구체 처리 방식/성능 원인은 미확인이다.
- 승인 GitHub: [yuhoyuho/fivlo_backend](https://github.com/yuhoyuho/fivlo_backend).
- 공개 페이지 관측: GitHub에서 Public 및 fork 표시를 확인했다. 저장소 존재/공개 조회 가능을 확인했을 뿐 사용자 개인 기여·성능 측정을 입증한 것은 아니다. README/코드 전수 감사는 하지 않았다.

| 상세 필드 | 근거 상태 |
| --- | --- |
| overview·기간·팀·stack·implementation | 사용자 진술 확보·제공 표현 공개 승인 |
| roles 4영역 direct/shared/none | Backend 직무는 확인. 기능별 개인 단독/공동 수행·Frontend/Database/Integration 상태 및 설명은 추가 확인 필요. 다른 팀원 수로 본인 미담당을 추정하지 않음 |
| problem / constraintsAndDecisions | 개선 필요 현상·영향, 실제 제약·선택·주체·이유 미제공 |
| verification / metrics | 전후 수치 진술만 확보. 방법/환경/측정 시점/횟수/자료 없음. unknown을 notPerformed로 바꾸지 않음 |
| outcome / retrospective | 정량 근거·확인 가능한 효과의 한계 및 실제 회고 미제공 |

### Deokhugam — 독서 커뮤니티 서비스

- 기간: **2025.10 – 2025.11**.
- 팀: **5명 (Backend 3명, Frontend 2명)**.
- 사용자 역할: **Backend Developer**.
- 소개: 독서를 좋아하는 사용자를 위한 커뮤니티 서비스. 도서 정보 처리와 서비스 운영을 위한 로깅·모니터링 환경 구현.
- 제공한 구현: OCR API ISBN 추출 / MDC 로그 헤더 관리 / Docker·AWS·GitHub Actions CI/CD / Prometheus·Grafana 커스텀 메트릭 시각화.
- 문제: Spring Batch 실행 지표가 Grafana 대시보드에 반영되지 않음.
- 확인 원인(사용자 진술): Prometheus 수집 대상이 애플리케이션이 아닌 Prometheus 자체 포트를 가리키는 설정 오류.
- 해결(사용자 진술): Spring Boot `/actuator/prometheus` 엔드포인트 대상으로 수정하여 메트릭 수집 정상화.
- 기술: Java · Spring · Docker · AWS · GitHub Actions · Prometheus · Grafana.
- 승인 GitHub: [sb5-part3-team6/sb5-deokhugam-team6](https://github.com/sb5-part3-team6/sb5-deokhugam-team6). 공개 페이지가 조회됐으나 일부 GitHub 동적 요소 로딩 오류 문구가 있었다. 코드/개인 기여·장애 재현은 미검증.

원인/수정/관찰 결과는 다른 프로젝트보다 구체적이다. 다만 roles 네 영역의 본인 단독/공동 수행, 실제 제약·결정 주체·선택 이유, 검증 환경/방법·한계, 회고는 미확인이다. 사용자 진술만으로 요청/로그/대시보드 재검증을 실행했다고 기록하지 않는다. Batch 지표를 모니터링했다고 이 프로젝트의 Batch 기능 전체를 본인이 개발했다고 확대하지 않는다.

### Findex — 주가 분석 웹 애플리케이션

- 기간: **2025.08 – 2025.09**.
- 팀: **5명 (Backend 3명, Frontend 2명)**.
- 사용자 역할: **Backend Developer / Project Leader**.
- 소개: 외부 금융 데이터를 활용하는 주가 분석 웹 애플리케이션.
- 제공한 구현: Spring Batch를 활용한 외부 OpenAPI 데이터 연동 및 관리 / 데이터 기반 분석 로그 관리 / 프로젝트 리더(PL).
- 기술적 경험: 외부 API 데이터를 배치 처리 흐름으로 관리하고 분석 로그를 다루는 기능 개발.
- 기술: Java · Spring · Spring Batch · OpenAPI.
- 승인 제공 URL: [yuhoyuho/sb05-findex-team6](https://github.com/yuhoyuho/sb05-findex-team6).
- **링크 상태**: 2026-10-25 비로그인 web 조회에서404. 삭제/비공개/주소 오류 중 원인은 미확인이다. 유사 URL로 임의 교체하지 않았고 현재 앱 링크로 공개하지 않았다.

roles 네 영역별 실제 범위, PL로 실제 내린 판단과 책임, 문제·제약·결정/이유, 검증 방법/결과/한계와 회고 미확인. 특정 금융 API 사업자·분석 알고리즘·수익 예측 성능·운영 규모를 생성하지 않는다. OpenAPI를 OpenAI로 바꾸지 않는다.

## M01 — 성능 진술 보관·공개 보류

| 항목 | 현재 상태 |
| --- | --- |
| 사용자 제공 수치 | 약10만 건,47초→3.2초,약93% 처리 시간 단축 |
| 산술 확인 | `(47 - 3.2) / 47 * 100 ≈ 93.19%`, 약93%라는 반올림은 맞음 |
| 측정 환경 / 방법 / 횟수 / 시점 / 비교 조건 / 출처 | 자료 없음(사용자 답변). 원래 수치를 독립 검증할 수 없음 |
| 실제 개선 방식 | 미제공. chunk 크기·bulk insert·병렬화·Redis가 원인이라고 추정하지 않음 |
| 공개 판정 | 기존 CONTENT_SPEC.metrics 조건 미충족으로 수치 보류. 공개 승인은 받았으나 측정 사실 증명이 아님 |

## 남은 입력과 게이트

1. 이름/표기명, Hero/About 실제 소개·기존 풀스택 경험 맥락, 공개 연락 수단. 회사 경력과 프로젝트 기반 경험 관계는 자동 추정하지 않는다.
2. 각 프로젝트의 Frontend/Backend/Database/Integration 실제 direct/shared/none와 담당 설명, 실제 제약/결정 주체/이유, 수행한 검증과 한계·회고. 확인되지 않은 것을 “미실시”나 “미담당”으로 대체하지 않는다.
3. Findex 정확한 공개 URL 또는 링크 제외 여부. 수치 M01은 추가 자료가 없으므로 계속 보류한다.

T0203은 실제 자료3건·확인/미확인 구분이 진전됐지만 필수 상세 부족으로 부분 수령/BLOCKED 유지. T0205는 제공 문구/명칭/링크 부분 승인 확보, 전체 명세/프로필·누락 필드 승인까지 완료한 것은 아니다. Phase7-B 전체/상세/export·T0404·G-RELEASE·P5-R01은 계속 차단되며 Phase8 미착수다.

## 실제 연결 검증 결과

- `npm run lint`, `npm run typecheck`: exit0. `npm test`:14 PASS/0 FAIL(exit0). 빈 데이터4차단 검사는 실제 데이터와 별도 empty fixture로 유지했고 승인 부분 데이터/수치 비노출·profile/프로젝트 차단 검사를 추가했다.
- 전체 `npm run test:e2e -- --workers=1` (PHASE5/6/7_EVIDENCE_DIR을 본 장부 evidence로 지정):34 PASS/2 FAIL/2 SKIP(exit1). 실패는 기존 P5-R01 기대404/실제500, 원래 assertion/파일 보존. 기존 SKIP은 모바일 중복 검사다. 실제 H3 콘텐츠와 남은 빈 섹션에 맞춰 Phase7 heading 계층 검사를 확장하고 preview 빈 섹션 개수를 현재 공개 데이터에서 산출한다. heading 규칙/콘텐츠 게이트를 완화하지 않았다.
- `npm run build`:exit1. 기존 strict preflight는 이제 `hero/about/contact: approved profile required`, `projects: required` 두 항목에서 차단된다. Experience/Skills 차단 해소가 전체 build/export 성공이 아니다.
- 첫 회차는 기존 개발 서버와 실행 충돌/HMR WebSocket 오류로11 FAIL/25 PASS/2 SKIP이었다. 로컬 개발 서버를 한 개로 재시작 후 위 최종 결과를 확보했다. 초기 로그 `evidence/playwright-server-conflict.txt`, `server-conflict.txt`를 보존했고 테스트에서 오류를 숨기지 않았다.
- 기존 Chromium 대표폭/키보드/대비/reduce/noJS/IO 실패·긴 fixture 회귀를 재실행했다. 390/1440 실제 Experience/Skills PNG를 이미지 도구로 직접 검토했다. `content-ui.json`에 두 폭의 본문·overflow=false·unverifiedMetricLeak=false·internalReceiptLeak=false를 기록했다. 자동 HTML/DOM 검사를 수동 스크린리더 검사로 주장하지 않는다.
- Firefox/WebKit·VoiceOver·실제 확대/기기·production 성능/최종SEO·정적export는 이번에 실행하지 않았으며 이전 차단/미검증 상태를 유지한다. Phase7-A의 기본/preview 전체 기록은 당시 코드의 역사적 증거다. 이번 변경 후 preview=1 재실행은 하지 않았다.
- 시각 검수는 기존 visual-validation 스킬 절차/CLI를 재사용했다. MCP profile점유 제한은 직전 검증에서 확인한 상태이며 이번 재호출/성공을 주장하지 않는다.

증거: [전체 E2E](evidence/playwright.txt), [단위](evidence/unit.txt), [lint](evidence/lint.txt), [타입](evidence/typecheck.txt), [build](evidence/build.txt), [직접 관측](evidence/content-ui.json), [모바일 Experience](evidence/experience-390.png), [모바일 Skills](evidence/skills-390.png).

## FIVLO 추가 조사 — 현재 상태

이번 사용자 직접 확인한 Batch 경험·실제 소스 정적 조사·필드별 공개 판정은 [FIVLO 검토본 v1](FIVLO.md)을 따른다. Batch 전반 담당·학습 목적·약10만건 Chunk별 시간/CPU 비교 진술을 추가 확보했다. 현재 코드 상수를 과거 실험값으로 사용하지 않는다. DB 종류 불일치·Actions 파일 미발견을 기록했다. 필수 역할/결정 주체/회고·신규 문구 공개 승인이 부족해 프로젝트 공개 보류 유지. 기존 M01 성능 수치는 공개하지 않는다. 다른 프로젝트 상태는 변경하지 않았다.
