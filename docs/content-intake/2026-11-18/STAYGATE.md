# StayGate 프로젝트 입력 기록 — 2026-11-18

- 요청: 2026-11-18 사용자 요청 “murmur 이외에 Notion `vacatio` 페이지를 참고해서 이 프로젝트도 추가”.
- 게시 승인: 사용자가 프로젝트 추가를 직접 요청했다. 공개 문구는 아래 근거에서 확인한 범위로 Claude가 작성했으며, receipt 버전은 `user-requested-2026-11-18-staygate-v1`이다. 모든 필드를 approvedPaths·evidencePaths에 등록했다. **문구는 화면에서 사용자 검토가 필요하다**(docs/TASKS.md).
- 데이터 위치: `src/content/projects.ts`의 첫 레코드(`id/slug: staygate`). 기존 `PublicRecord` + receipt digest 계약을 그대로 따른다. 생성은 세션 scratchpad의 일회용 스크립트로 했고 저장소에는 넣지 않았다.

## 확인한 근거

| 출처 | 확인 방법 | 확인 내용 |
| --- | --- | --- |
| Notion `vacatio` 페이지 | ego-browser로 사용자 로그인 상태의 브라우저에서 열람(텍스트만 수집, 페이지 수정 없음) | 프로젝트명·한 줄 주장(“8개 채널을 만들었다”가 아니라 초과 확정을 막는 조건과 외부 실패의 탐지·복구를 수치로 설명), 스택, 과제 3개, Phase 0–6 표(Phase 0만 완료 표시) |
| 로컬 저장소 `C:\Users\hiq\desktop\vacatio` | `git log`, `git show main:<path>` 읽기 | `main` = `c6b8521`(PR #3). 커밋 작성자 1인(본인). 로컬 `phase/3-ops-evidence`에 미병합 커밋 `fa94d40` 1개 |
| GitHub `yuhoyuho/vacatio` | `gh repo view`, `gh pr list`, `gh pr checks` | **비공개 저장소**. PR #1 Phase 0(2026-11-05), #2 Phase 1 예약·재고(2026-11-10), #3 Phase 2 채널 연동 모델 A(2026-11-13) 모두 MERGED, 세 PR 모두 `build`·`infra` 체크 통과 |
| `docs/PLAN.md` v3.1 | 읽기 | 보장 범위(모델 A 초과 확정 0 / 모델 B 탐지·보류), 기술 결정, Phase 계획(Phase 0 제외 범위: 결제·실제 OTA·프론트엔드 UI) |
| ADR 0001 · 0002 · 0003 · 0007 · 0008 · 0009 | 읽기 | 단일 Mongo 트랜잭션·Redis 비책임, 모델 A/B, 상태 기반 Outbox·`commandId`·`409 STALE`, 멱등 동시 요청 처리, 트랜잭션 밖 fan-out·채널별 실행기, 50 VU 전파 p95 미달의 이월 결정 |
| `docs/experiments/02-channel-model-a.md` | 읽기 | 아래 수치 표 |
| `core/src/test/.../HoldConcurrencyTest.kt` | 읽기(실행하지 않음) | 재고 10에 1,000건 동시 요청 → 확정 ≤ 10·재고 음수 0, 503 재시도 시 정확히 10건, 겹치는 1–3박 500건 → 날짜별 판매 ≤ 총재고, 마지막에 독립 검사기 위반 0 단정 |

## 공개한 수치와 원문

| 공개 값 | 실험 리포트 02 원문 | 조건 |
| --- | --- | --- |
| 초과 확정 0건 | faults · 50 VU · 10분 · PLAN 장애 비율: “0 / 52 표본, 최종 0” | 중앙 승인 모델(A), 가상 채널, 로컬 단일 PC |
| 장애 해제 후 수렴 4초 | 같은 실행 “종료 후 수렴 4초” | 수렴 정의: 남은 HOLD 0건 + 검사기 위반 0이 처음 성립(10초 간격 확인) |
| 정상 50 VU 전파 p95 약 10초, 목표 2초 미만 미달 | normal · 50 VU · 2분: “≈ 10초 · 미달” | Micrometer 버킷 상한 기준, ADR 0009로 Phase 3에 이월 |
| 중복 적용 0 | 모든 모드 “중복 적용 0” | 시뮬레이터의 (리소스, 버전) 기준 |

- 이번 포트폴리오 작업에서 StayGate의 테스트·실험을 **재실행하지 않았다.** `verification.conditions`에 그 사실을 적었다.

## 공개 범위와 제외한 주장

- **회사명·채용 공고는 공개 문구에 넣지 않았다.** PLAN.md의 목적은 특정 회사 지원이지만 포트폴리오는 다른 곳에도 제출될 수 있다. 도메인은 “숙박 예약 관리(PMS)·채널 매니저형 백엔드”로 일반화했다. 단위 테스트가 회사명·실제 OTA 이름이 없는지 검사한다.
- **외부 링크 없음.** 저장소가 비공개이고, Notion 페이지에는 회사·공고 링크가 있다.
- “초과 확정 0”은 항상 “중앙 승인 모델” 조건과 함께 쓴다(PLAN 3.1·ADR 0002의 규칙).
- 성능 미달(50 VU 전파 p95)을 함께 공개한다.
- 아직 계획 단계인 기능은 구현한 것처럼 쓰지 않는다: 채널 선확정 모델 B, 도어락 출입권한(Phase 4), 가격 Spring Batch(Phase 5). 스택에서 Spring Batch를 제외했다.
- Notion 진행표(Phase 0만 완료)와 저장소 상태(Phase 0–2 병합)가 다르다. 공개 문구는 저장소 기준이다. Notion은 수정하지 않았다.
- 로컬 미병합 커밋 `fa94d40`(전달 지연 단계별 계측)은 결과로 쓰지 않았다.
