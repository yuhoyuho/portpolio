# StayGate 콘텐츠 근거 (2026-12-09, v2)

- 요청: 2026-12-09 사용자 요청 "노션 링크의 vacatio 내용과 github 레포 참고해서 portpolio의 staygate 프로젝트 내용 정리해줘. 구현 및 트러블 슈팅 위주로 정리하고 입사지원 시에 제출할 포폴이니까 최대한 깔끔하게 정리해야해."
- receipt version: `user-requested-2026-12-09-staygate-v2`. 이전 근거 docs/content-intake/2026-11-18/STAYGATE.md(v1, Phase 0–2 기준)를 대체한다.

## 출처
| 출처 | 확인 방법 | 사용 범위 |
|---|---|---|
| GitHub `yuhoyuho/vacatio` | `gh repo view`(현재 **공개**), 로컬 클론 `git fetch` 후 `origin/main` = `6f58285`(2026-12-07, PR #9) | README 요약표·보장 범위·한계, 실험 리포트 01–06 날짜와 수치, ADR 0015(EC2 4대 · 2 vCPU 구성), Phase 0–6 PR 이력 |
| 로컬 저장소 `drafts/` (application-freeform, blog-1-overbooking, blog-2-doorlock) | 읽기 | 모델 A/B 보장 범위 서술, 멱등성 설계, 도어락 묘비·안전성/진행성 구분, 검사기 거짓 양성 사례 |
| Notion `vacatio` 페이지와 하위 "트러블 슈팅" DB (TS-1–28) | ego-browser로 사용자 로그인 브라우저에서 열람(텍스트만 수집, 수정 없음) | 트러블슈팅 6건: TS-16(동시 객실 배정), TS-22(Batch 청크 재시도), TS-14(채널 자체 판매 수렴), TS-11·12(전파 지연 원인), TS-18(검사기 읽기 순서), TS-8(멱등 응답 코드). 회고의 검사기 사례는 TS-17·18·27 |
| 테스트 클래스 존재 | `grep`으로 core 테스트 경로 확인 | flows.ts의 `code` 항목(HoldQuoteValidationTest, HoldAtomicityTest, HoldIdempotencyConcurrencyTest, OutboxDispatcherTest, DeliveryVersionTest, ChannelIsolationTest, ChannelReconcilerTest) |

## 공개 원칙
- "초과 확정 0"은 항상 "중앙 승인 모델" 조건과 함께 쓴다. 채널 선확정 모델은 탐지·보류만 주장한다.
- 전파 지연 목표(정상 50 VU p95 < 2초)는 미달로 공개한다. 수치는 EC2 분리 환경 2초 안 71~85%(리포트 03 9절, ADR 0016).
- 모든 측정값은 저장소 리포트 기록이며 이번 작업에서 재실행하지 않았다.
- **외부 링크 없음.** 저장소는 공개로 바뀌었지만 저장소 이름과 Notion 페이지가 지원 대상 회사를 가리킨다. 링크 추가는 사용자 결정 사항으로 남긴다.
- 실제 회사·채널명(시뮬레이터 채널 이름 포함)은 쓰지 않는다.

## 확인하지 못한 것
- Notion TS-8 "해결" 본문은 페이지 렌더링에서 잘려 한 줄 요약까지만 확인했다. 공개 문구의 해결 내용은 한 줄 요약 범위로 제한했다.
- Notion TS-23 상세 페이지는 본문을 읽지 못했다(사용하지 않음).

## 원격 최신화(2026-12-04)와 합치며 바꾼 점
- 측정값 비교 기준에서 “달성” 표현을 뺐다(원격 테스트 규칙: StayGate 문구에 “달성”을 쓰지 않는다). 수치와 조건은 그대로다.
- 검증 한계에 “정상 50 VU 전파 지연 목표는 로컬과 EC2 분리 환경 모두 미달”을 추가했다.
- 진행 트랙: Phase 6 완료일 12.07(PR #9 병합 2026-12-07T04:11Z, `gh pr list`로 확인). Phase 7은 계획상 선택 단계이며, 트랙 규칙(진행 중 단계 1개)에 따라 진행 중으로 표시한다.
- 참고(수정하지 않음): `gh`의 병합 시각을 KST로 바꾸면 Phase 1은 11.10, 2는 11.13, 5는 11.29다. 원격이 기록한 날짜(11.09·11.12·11.28)는 그대로 두었다.
