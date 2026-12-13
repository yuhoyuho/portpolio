import type { Content } from '../lib/content/types.ts';
// StayGate sources: public repository yuhoyuho/vacatio (main 6f58285: README, experiment reports 01–06, ADR) and its Notion troubleshooting log TS-1–28, checked 2026-12-09 (docs/content-intake/2026-12-09/STAYGATE.md).
// StayGate submission update: main d6d5ea5 and experiment report 03 §9, checked 2026-12-12.
// TripRush: local PROJECT_PLAN.md and docs/HARNESS.md, Phase 0 as of 2026-12-12.
// Murmur: local dev fa43629 plus the 2026-11-01 Notion record, checked 2026-12-04 (docs/content-intake/2026-12-04/PROJECTS.md).
export const projects: Content['projects'] = [
  {
    "value": {
      "id": "staygate",
      "category": "personal",
      "slug": "staygate",
      "publicTitle": "StayGate",
      "summary": "가상 판매 채널 8개의 숙소 재고를 동기화하고, 예약 확정과 장애 복구를 검증한 Kotlin 백엔드입니다. 채널이 중앙 승인을 기다리는 경우와 직접 판매한 뒤 웹훅을 보내는 경우를 나눠 재고를 처리합니다.",
      "roleSummary": "1인 프로젝트로 Kotlin·Spring Boot REST API, MongoDB 재고 트랜잭션, Redis 캐시·요청 제한, 채널별 비동기 전파와 운영자 API를 구현했습니다. k6와 Grafana로 장애·부하를 관측하고 AWS에서 전파 지연을 재측정했습니다.",
      "overview": {
        "purpose": "여러 채널이 같은 객실을 판매할 때 예약·가격·재고를 일관되게 유지하고, 외부 채널 장애를 격리한 뒤 데이터를 복구하는 흐름을 검증했습니다.",
        "audience": "숙박 예약 관리(PMS) · 채널 매니저처럼 외부 시스템과 재고 · 예약 상태를 계속 맞춰야 하는 백엔드 도메인",
        "periodLabel": "2026.11 — 2026.12 · Phase 0–6 완료",
        "teamSize": "1인"
      },
      "roles": {
        "frontend": {
          "status": "none",
          "description": "프론트엔드 UI는 범위에서 제외했습니다. 공개 · 채널 · 운영자 API와 Grafana 지표로 동작을 확인합니다."
        },
        "backend": {
          "status": "direct",
          "description": "견적 · HOLD · 확정 · 취소 API, 채널 선확정 웹훅 수신과 리뷰 큐, 객실 배정 · 출입 권한, 요금 버전 · 가격 배치, 운영자 API(전달 재처리 · 예약 타임라인 · 대사 실행)를 구현했습니다."
        },
        "database": {
          "status": "direct",
          "description": "MongoDB 7.0 replica set의 멀티 도큐먼트 트랜잭션으로 재고 · 예약 · 멱등 기록 · 원장 · Outbox를 함께 커밋하고, 고유 인덱스로 객실 이중 배정과 요금 버전 중복을 막았습니다. Redis는 캐시와 레이트리밋에만 사용합니다."
        },
        "integration": {
          "status": "direct",
          "description": "HMAC 서명 가상 채널 계약(중앙 승인 · 채널 선확정)과 도어락 게이트웨이 계약, 별도 프로세스 시뮬레이터와 런타임 장애 주입, 리소스 버전 기반 상태 전송을 구성했습니다."
        }
      },
      "stack": [
        {
          "name": "Kotlin · JDK 21 · Spring Boot 4",
          "usage": "동기 MVC 기반 예약 · 재고 · 채널 · 도어락 · 운영자 API"
        },
        {
          "name": "MongoDB 7.0 · Redis",
          "usage": "트랜잭션 재고 원천(replica set)과 캐시 · 레이트리밋"
        },
        {
          "name": "Spring Batch 6",
          "usage": "점유율 기반 가격 배치 (Mongo JobRepository, 청크 트랜잭션)"
        },
        {
          "name": "JUnit 5 · MockK · Testcontainers",
          "usage": "실제 DB 동시성 · 장애 테스트 반복 실행과 독립 검사기 판정"
        },
        {
          "name": "k6 · Micrometer · Prometheus · Grafana",
          "usage": "부하 · 장애 주입 실험과 전파 지연 계측"
        },
        {
          "name": "Docker Compose · GitHub Actions · AWS EC2",
          "usage": "실험 환경 구성, CI, 다중 인스턴스 재측정"
        }
      ],
      "problem": [
        "하나의 객실 재고를 8개 채널에 팔면 동시 요청과 동기화 지연이 겹칠 때 초과 판매가 생깁니다. 그런데 채널이 먼저 팔고 나중에 알려 주는 경우에는 초과 판매를 원천적으로 막을 수 없어, “오버부킹 0”을 조건 없이 말할 수 없었습니다.",
        "외부 전송은 실패 · 타임아웃 · 재시도로 순서가 뒤바뀝니다. 늦게 도착한 오래된 명령이 최신 재고를 덮거나, 취소된 예약의 도어락 권한을 되살리면 안 됐습니다.",
        "가격은 매일 바뀌고 예약은 실시간으로 들어옵니다. 배치가 도중에 죽거나 운영자가 동시에 요금을 바꿔도 예약 가격과 요금 이력이 어긋나지 않아야 했습니다."
      ],
      "constraintsAndDecisions": [
        {
          "constraint": "채널이 승인을 받고 확정하는지, 스스로 확정한 뒤 알려 주는지에 따라 달라지는 보장 범위",
          "decision": "중앙 승인 모델(A)과 채널 선확정 모델(B)을 나눴습니다. A는 여러 날짜 원자적 HOLD로 초과 확정 0을 보장하고, B는 외부 상태를 먼저 기록한 뒤 재고 확보에 실패한 판매를 PENDING_REVIEW로 보류해 운영자가 수용 · 거절하게 했습니다.",
          "owner": "도메인 설계",
          "reason": "채널이 먼저 판 건은 중앙에서 막을 수 없으므로, B에서는 보장 범위를 빠짐없이 탐지하고 보류하는 데까지로 정했습니다. 외부 확정을 일단 CONFIRMED로 저장하고 나중에 보정하는 방식은 재고 없이 확정 수량이 늘어 불변식을 깨므로 택하지 않았습니다."
        },
        {
          "constraint": "여러 숙박일의 재고 차감과 예약 · 멱등 기록 · 이벤트가 함께 남아야 하는 조건",
          "decision": "재고 차감 · 예약 상태 전이 · 멱등 기록 · 원장 · Outbox를 하나의 MongoDB 멀티 도큐먼트 트랜잭션으로 묶고, 날짜별 차감은 held + confirmed + 1 ≤ total 조건부 갱신으로 처리했습니다.",
          "owner": "백엔드 설계",
          "reason": "이중 쓰기 없이 “전부 되거나 전부 안 된다”로 정합성을 설명할 수 있습니다. 쓰기 충돌 재시도를 다 쓰면 매진(409)이 아니라 503 RETRY_LATER로 구분해, 재고가 남았는데 매진으로 답하는 판매 손실을 막았습니다."
        },
        {
          "constraint": "지연 · 중복 · 순서 역전이 섞이는 채널 · 도어락 전송",
          "decision": "Transactional Outbox → 대상별 전달 작업 → 채널별 워커로 나누고, 이벤트가 아니라 보내기 직전의 최신 상태를 리소스 버전과 함께 보내며 수신 측은 같거나 낮은 버전을 거절합니다. 도어락 권한은 권한별 단조 버전과 회수 묘비를 두고, 회수된 권한을 다시 활성화하는 경로를 없앴습니다.",
          "owner": "백엔드 · 연동 설계",
          "reason": "오래된 재시도가 최신 값을 되돌리지 못하고, 한 채널의 장애가 다른 채널을 막지 않습니다. 재시도로 빨리 반영하고, 재시도가 소진된 작업은 주기적 대사(채널 30초 · 도어락 1분)가 다시 열어 수렴시킵니다."
        },
        {
          "constraint": "배치가 가격을 바꾸는 동안에도 예약이 들어오고, 배치가 도중에 죽을 수 있는 조건",
          "decision": "HOLD는 견적에서만 가격을 가져와 스냅샷을 고정하고, 요금은 수정하지 않고 버전으로만 추가합니다. 점유율 가격 배치는 Spring Batch 청크 쓰기와 읽은 위치를 한 트랜잭션에 넣고, 실행 키(runDate#trigger) 고유 인덱스로 중복 실행을 막았습니다.",
          "owner": "백엔드 설계",
          "reason": "강제 종료 후 재시작해도 커밋된 위치부터 이어 가 요금 버전이 중복되지 않습니다. Batch 청크 재시도는 Mongo 트랜잭션 경계와 맞지 않아 쓰지 않고, 같은 파라미터로 실행을 재시작합니다."
        }
      ],
      "implementation": [
        "재고 · 예약 — 여러 숙박일 HOLD를 숙박일 순으로 조건부 차감하고, 한 날짜라도 매진이면 트랜잭션 전체를 abort해 앞 날짜의 차감 · 원장 · Outbox를 남기지 않습니다. 확정과 만료가 겹쳐도 재고 반환은 한 번만 일어나도록 상태 전이를 조건부로 처리했습니다.",
        "멱등성 — Idempotency-Key를 Redis가 아닌 Mongo 영속 기록으로 남기고 그 삽입을 트랜잭션 첫 단계에 둡니다. 같은 키 동시 요청은 먼저 커밋된 기록을 짧게 대기 조회해 처음 응답을 그대로 돌려주고, 같은 키에 다른 내용이면 거절합니다.",
        "채널 전달 — 디스패처가 Outbox를 대상별 전달 작업으로 나누고 리소스마다 최신 버전 하나로 합칩니다. 채널별 워커가 대상 · 리소스 · 버전으로 만든 명령 ID로 상태를 보내고, 30초 대사가 채널 노출 재고와 비교해 어긋난 작업을 다시 엽니다.",
        "채널 선확정 수신 — 웹훅을 이벤트 ID로 한 번만 처리하고, 외부 예약 버전 비교로 순서 역전(취소 v2 → 생성 v1)을 STALE로 거절합니다. 재고를 확보하지 못한 판매는 원장 없이 PENDING_REVIEW로 두고, 운영자 API로 수용 · 거절과 예약 타임라인 조회를 제공합니다.",
        "객실 배정 · 출입 권한 — 체크인 당일 체크인 순 그리디 배정과 RoomNight 고유 인덱스로 이중 배정을 막고, 권한(예약 × 객실)마다 발급 v1 · 회수 v2를 같은 Outbox 경로로 도어락에 전달합니다. 회수 확인이 2분을 넘으면 경보, 15분을 넘으면 운영자 큐로 보냅니다.",
        "가격 배치 — 매일 00:10 기준가 × 점유율 구간 배수로 목표 가격을 계산해 BATCH 요금 버전을 추가하고, 다음 견적부터 적용합니다. 운영자 요금 변경은 MANUAL 버전으로 추가됩니다.",
        "독립 검사기 — 앱 코드를 쓰지 않고 Mongo와 도어락 상태를 직접 읽어 초과 확정 · 카운터 · 원장 재생 · 채널 수렴 · 배정 · 권한 · 가격 스냅샷 불변식을 판정합니다. 종료 코드를 0 위반 없음 · 1 위반 · 2 판정 불가로 나눠 모든 테스트와 실험의 최종 판정에 씁니다."
      ],
      "troubleshooting": [
        {
          "title": "동시 객실 배정이 고유 인덱스 충돌 대신 503으로 끝남",
          "symptom": "같은 날 체크인하는 예약 20건을 동시에 배정하는 테스트가 20회 반복 중 20회 실패했습니다. 모두 “번호가 가장 작은 빈 객실”을 골라 쓰기 충돌 재시도 소진(503)으로 끝났습니다.",
          "cause": "RoomNight 고유 인덱스 충돌이 DuplicateKey로 와서 다음 객실을 고를 것이라 가정했지만, 상대 트랜잭션이 커밋 전이면 Mongo는 DuplicateKey가 아니라 WriteConflict(TransientTransactionError)를 냅니다. 트랜잭션 재시도(3회)마다 모두 같은 다음 객실을 다시 골라 재시도가 소진됐습니다.",
          "solution": "배정 서비스가 RETRY_LATER를 받으면 새 트랜잭션에서 빈 객실을 다시 읽어 고르도록 했습니다(상한 10라운드). 매 라운드 적어도 한 쪽은 커밋하므로 반드시 끝납니다. 테스트도 실제 구조(인스턴스당 배정 워커 1개)에 맞춰 워커 4개 동시 처리로 바꿨습니다.",
          "result": "20회 반복 전부 통과, 이중 배정 0. 실패하던 때에도 워커 경로는 다음 회차에 다시 시도해 정합성은 깨지지 않았고 배정만 밀렸다는 점을 함께 확인했습니다."
        },
        {
          "title": "Spring Batch 청크 재시도가 Mongo 쓰기 충돌에서 항상 소진됨",
          "symptom": "가격 배치 중 운영자 요금 변경(50ms마다 MANUAL 버전 추가)과 예약 500건을 섞자 배치가 FAILED로 끝났습니다. 로그는 “Retry policy … exhausted ← WriteConflict(112)”였습니다.",
          "cause": "청크 재시도가 새 트랜잭션으로 돈다면 3회 연속 충돌은 드물어야 하는데 매번 소진됐습니다. 재시도가 이미 abort된 같은 Mongo 트랜잭션 안에서 쓰기만 다시 시도하고 있었고, Mongo 트랜잭션은 쓰기 오류 하나로 전체가 abort되므로 항상 실패합니다. 재시도 경계와 트랜잭션 경계가 어긋난 것이 원인이었습니다.",
          "solution": "청크 재시도를 제거하고, 일시적 오류로 FAILED가 되면 실행기가 같은 파라미터로 실행을 최대 3회 재시작해 커밋된 위치부터 새 트랜잭션으로 이어 가게 했습니다. 일시적 오류를 결정적으로 주입하는 재현 테스트를 추가하고 설계 기록(ADR)을 개정했습니다.",
          "result": "재시작 테스트 4/4, 배치 중 예약 테스트 5회 반복 통과. 실험에서도 배치 도중 kill -9 후 재시작해 날짜마다 BATCH 요금 버전이 1개(중복 0)였습니다."
        },
        {
          "title": "채널 자체 판매 뒤 채널 재고가 영영 수렴하지 않음",
          "symptom": "채널 선확정 실험에서 판매 탐지는 통과했지만, 검사기가 채널 수렴 위반 2건을 냈습니다. 채널 노출 재고 2 ≠ core 재고 3 상태가 120초 넘게 이어졌습니다.",
          "cause": "시뮬레이터가 자체 판매 때 노출 수량만 줄이고 반영 버전은 그대로 둬 “같은 버전, 다른 값”이 됐습니다. 대사는 같은 버전의 값 차이를 자동 보정하지 않고, 확보 실패 · 취소처럼 core 재고가 바뀌지 않는 경로에서는 새 버전도 오지 않습니다. 기존 E2E는 확보 성공(버전 상승) 경로만 봐서 놓쳤습니다.",
          "solution": "판매 시 그 날짜의 반영 버전을 -1(모름)로 바꿔 대사가 뒤처짐으로 판단하고 다시 열게 했습니다. 코드 리뷰에서 같은 버전은 같은 명령 ID로 재전송돼 저장된 응답이 그대로 재생될 수 있다는 점을 찾아, 마지막 적용 명령의 응답도 함께 잊도록 고쳤습니다.",
          "result": "채널 선확정 실험(50 VU · 3분)에서 장애 해제 후 26초에 수렴하고 검사기 위반 0. 회귀 테스트가 다른 명령 ID를 써서 재생 경로를 놓쳤던 점도 테스트에 반영했습니다."
        },
        {
          "title": "전파 지연 목표 미달, 처음 의심한 fan-out은 원인이 아니었음",
          "symptom": "장애 없는 50 VU에서 채널 전파 지연 p95가 약 10초로 목표(2초 미만)에 크게 못 미쳤습니다. 처음에는 디스패처가 재고 변경 1건마다 채널 8개에 쓰는 fan-out을 원인으로 봤습니다.",
          "cause": "단계별로 계측하자 디스패처는 조회 640회 중 406회가 빈 결과일 만큼 놀고 있었습니다. 실제로는 @Scheduled 기본 스레드 1개에 워커 · 만료 · 대사가 줄 서 있었고, 워커가 작업마다 완료 기록(findAndModify 평균 76~114ms)을 남겼으며, 만료 이벤트의 발생 시각이 배치 시작 시각으로 찍혀 지연이 부풀려졌습니다.",
          "solution": "스케줄러 풀 확장 · 일괄 잡기 · 대상별 bulk 병렬화, 완료 · 실패 기록 bulk 처리와 lease 검사, 발생 시각을 기록 시점으로 재정의했습니다. 남은 미달은 구성 요소를 EC2 4대로 분리해 다시 쟀습니다.",
          "result": "10 VU는 p95 1.79초 이하로 통과했지만, 50 VU 목표는 EC2 분리 환경에서도 2초 안 전파 71.3~84.6%로 미달이었고 병목은 Mongo CPU였습니다. 기준을 낮추지 않고 미달로 기록했으며, 두 환경 모두 정합성 위반은 0이었습니다."
        },
        {
          "title": "검사기가 “core가 모르는 활성 권한”을 거짓 양성으로 보고",
          "symptom": "도어락 전면 장애 실험 첫 실행에서 안전성 표본 하나가 “core가 모르는 활성 권한 3건”으로 실패했습니다. 트래픽이 많을 때만 가끔 나타났습니다.",
          "cause": "처음에는 core가 커밋 전에 권한을 보내는 버그를 의심했지만, 전달은 같은 트랜잭션의 Outbox → 워커이고 워커는 커밋된 권한만 읽습니다. 실제 원인은 검사기가 Mongo 스냅샷을 먼저 잡고 도어락 상태를 나중에 읽어, 그 사이 발급 · 전달된 권한이 스냅샷에 없던 것이었습니다.",
          "solution": "“도어락에 있으면 core에도 있어야 한다”를 검사하려면 도어락을 먼저 읽어야 합니다. 스냅샷을 열기 전에 도어락 상태를 읽는 단계(Check.prepare)를 추가하고 회귀 테스트를 남겼습니다.",
          "result": "재실행에서 안전성 표본 48개 모두 위반 0. 서로 다른 두 시스템을 비교할 때는 어느 쪽을 먼저 읽느냐에 따라 판정이 달라질 수 있다는 점을 확인했습니다."
        },
        {
          "title": "같은 멱등 키 동시 요청 일부가 201 대신 200을 받음",
          "symptom": "멱등 기록 만료 후 재시도 처리를 고친 뒤 같은 키 동시 50건 테스트를 30회 반복하자, 몇 회에 한 번 일부 요청이 201이 아닌 200을 받았습니다. 예약은 1건으로 중복은 없었지만 “재전송은 처음 응답 그대로” 계약을 어겼습니다.",
          "cause": "Redis 캐시 가설은 캐시를 끄고도 재현돼 기각했습니다. 조회 순서가 멱등 기록 → 생성 키였는데, 멱등 기록을 볼 때는 상대 요청이 커밋 전이라 없고 생성 키를 볼 때는 커밋이 끝나 예약이 보였습니다. “예약은 있는데 멱등 기록이 없다”를 기록 만료로만 해석한 것이 원인이었습니다.",
          "solution": "생성 키로 예약을 찾으면 멱등 기록을 다시 조회해, 기록이 있으면 처음 응답(201)을 우선 돌려주도록 했습니다.",
          "result": "같은 키 50건 동시 요청은 반복 실행에서 예약 1건과 처음 응답을 유지했고, 검사기 위반 0이었습니다. 이후 조회 순서를 정할 때는 두 조회 사이에 다른 요청이 커밋할 수 있다고 가정합니다."
        }
      ],
      "verification": {
        "status": "performed",
        "method": "Testcontainers 동시성 테스트, k6 부하·장애 주입, MongoDB를 직접 읽는 독립 검사기, Micrometer·Prometheus·Grafana 지표 관측, AWS EC2 분리 환경 비교",
        "conditions": "2026-11-09 ~ 2026-12-04 로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)와 AWS EC2 4대 분리 환경에서 가상 계약으로 실행한 저장소 실험 리포트 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
        "observations": "중앙 승인 모델 기준 초과 확정 0건을 확인했습니다. 재고 10에 동시 요청 1,000건을 보낸 실험 20회와 50 VU·10분 장애 주입 실험에서의 결과입니다. 채널 선확정 모델은 외부 판매 531건을 기록했고 재고 확보에 실패한 303건을 운영자 검토로 보냈습니다. 도어락 전면 장애 10분을 해제한 뒤 73초에 수렴했고, 가격 변경 중 예약 500건씩 5회 모두 사용한 견적과 일치했습니다. 정상 50 VU의 2초 내 전파율 목표 95%는 로컬과 EC2에서 모두 미달했습니다.",
        "limitations": "실제 OTA · 도어락이 아닌 가상 채널 계약과 시뮬레이터입니다. 채널 선확정 모델은 초과 판매 자체를 막지 못하고 탐지 · 보류까지 보장합니다. 도어락의 늦은 명령 거절은 도어락이 권한별 버전과 회수 묘비를 유지한다는 가상 계약 위에 있고, 장애 중에는 회수가 확인될 때까지 출입 가능한 창이 생깁니다(경보 · 운영자 큐 · 유효기간으로 관리). 단일 노드 replica set이라 primary 교체 중 동작은 범위 밖이고, 정상 50 VU 전파 지연 목표는 로컬과 EC2 분리 환경 모두 미달입니다. 정상 50 VU에서 2초 안 전파율은 로컬 89.2~93.1%, EC2 기본 재고 분포 71.3~84.6%였습니다. EC2에서 재고를 넓게 분산했을 때는 10.3~11.6%로 떨어졌고 MongoDB 호스트 CPU는 평균 96~98%였습니다."
      },
      "outcome": "중앙 승인 모델의 초과 확정 0, 채널 선확정 판매의 빠짐없는 탐지, 출입 권한 안전성, 배치 재시작 안전성을 독립 검사기로 확인했습니다. 성능 목표(정상 50 VU 전파 p95 < 2초)는 EC2 분리 환경에서도 2초 안 전파 71.3~84.6%로 미달이었고, 병목을 Mongo CPU로 확인한 뒤 기준을 낮추지 않고 미달로 기록했습니다.",
      "outcomeSummary": "장애 주입 50 VU·10분에서 중앙 승인 초과 확정 0건. 정상 50 VU의 2초 내 전파율은 EC2 71.3~84.6%로 목표 95% 미달.",
      "retrospective": [
        "“오버부킹 0”을 조건 없이 쓸 수 없어서 보장 범위부터 정했고, 그 정의를 설계 · 테스트 · 문서에 그대로 썼습니다. 지금은 안전성은 “항상 0”, 진행성은 “측정값”으로 나눠 적습니다.",
        "검사기에도 버그가 있었습니다. 검사기 CLI가 한 검사를 빠뜨린 채 돌았고, 읽기 순서 때문에 거짓 양성을 냈고, 메모리 부족을 “위반”으로 보고했습니다. 모두 원인을 찾아 고치고 실험 리포트에 정정으로 남겼습니다.",
        "성능 미달의 원인은 단계별로 계측해서 찾았습니다. 처음 의심한 fan-out은 원인이 아니었고, 실제 원인을 고친 뒤 남은 미달은 다중 인스턴스 재측정으로 확정했습니다. 다음 개선 후보는 Mongo 증설, 채널 일괄 전송, Change Streams 전환입니다."
      ],
      "metrics": [
        {
          "value": 0,
          "unit": "건 · 초과 확정 (중앙 승인 모델)",
          "measuredAt": "2026-11-12",
          "environment": "로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 계약으로 실행한 저장소 실험 리포트 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "k6 50 VU · 10분, 수신 실패 20% · 타임아웃 10% · 응답 유실 5% · 순서 역전 10% · 중복 전송 15% 주입, 종료 후 독립 검사기 판정",
          "baseline": "목표: 중앙 승인 모델에서 초과 확정 0 · 장애 해제 후 채널 재고 수렴 관측값 4초, 중복 적용 0",
          "sourceLabel": "StayGate 실험 리포트 02"
        },
        {
          "value": 0,
          "unit": "건 · 채널 선확정 판매 미탐지 (외부 판매 531건 중)",
          "measuredAt": "2026-11-20",
          "environment": "로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 계약으로 실행한 저장소 실험 리포트 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "k6 50 VU · 3분, 웹훅 지연으로 초과 판매를 실제로 재현하고 중복 · 순서 역전 · 응답 유실 주입",
          "baseline": "목표: 확보하지 못한 외부 판매를 빠짐없이 탐지 · 확보 실패 303건 전부 PENDING_REVIEW, 중앙 재고 초과 0",
          "sourceLabel": "StayGate 실험 리포트 04"
        },
        {
          "value": 73,
          "unit": "초 · 도어락 전면 장애 해제 후 수렴",
          "measuredAt": "2026-11-23",
          "environment": "로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 계약으로 실행한 저장소 실험 리포트 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "예약 1,000건 생명주기 중 도어락 100% 장애 10분 → 해제, 10초마다 독립 검사기 판정",
          "baseline": "목표: 5분 이내 · 안전성 표본 48개 위반 0, 되살아난 권한 0",
          "sourceLabel": "StayGate 실험 리포트 05"
        },
        {
          "value": 0,
          "unit": "건 · 배치 강제 종료 후 요금 버전 중복",
          "measuredAt": "2026-11-28",
          "environment": "로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 계약으로 실행한 저장소 실험 리포트 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "360항목 가격 배치 도중 kill -9 → 재시작, 4회 반복 후 독립 검사기 판정",
          "baseline": "목표: 날짜마다 BATCH 요금 버전 1개 · 가격 변경 중 예약 500건 스냅샷 = 사용한 견적 500/500",
          "sourceLabel": "StayGate 실험 리포트 06"
        },
        {
          "value": 84.6,
          "unit": "% · 정상 50 VU 2초 안 전파 비율 (최대)",
          "measuredAt": "2026-12-04",
          "environment": "AWS EC2 4대(Mongo · core · 채널 시뮬레이터 · k6를 각각 분리, 각 2 vCPU)에서 가상 계약으로 실행한 저장소 실험 리포트 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "장애 없는 k6 50 VU · 2분씩 3회. 기본 재고 분포 71.3~84.6%, 재고를 넓게 분산한 조건 10.3~11.6%.",
          "baseline": "목표 95% 대비 미달. 재고를 넓게 분산한 조건에서 MongoDB 호스트 CPU 평균 96~98%.",
          "sourceLabel": "StayGate 실험 리포트 03 · ADR 0016"
        }
      ],
      "tags": [
        "Phase 0–6 완료",
        "Backend · Kotlin",
        "정합성 실험"
      ]
    },
    "receipt": {
      "digest": "2093e4f2bfd84c43fd1633a004ef196c39df7d0e9efd8135eb6768345faa10ab",
      "approvedPaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "overview.teamSize",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "stack.4.name",
        "stack.4.usage",
        "stack.5.name",
        "stack.5.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "constraintsAndDecisions.3.constraint",
        "constraintsAndDecisions.3.decision",
        "constraintsAndDecisions.3.owner",
        "constraintsAndDecisions.3.reason",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "implementation.4",
        "implementation.5",
        "implementation.6",
        "troubleshooting.0.title",
        "troubleshooting.0.symptom",
        "troubleshooting.0.cause",
        "troubleshooting.0.solution",
        "troubleshooting.0.result",
        "troubleshooting.1.title",
        "troubleshooting.1.symptom",
        "troubleshooting.1.cause",
        "troubleshooting.1.solution",
        "troubleshooting.1.result",
        "troubleshooting.2.title",
        "troubleshooting.2.symptom",
        "troubleshooting.2.cause",
        "troubleshooting.2.solution",
        "troubleshooting.2.result",
        "troubleshooting.3.title",
        "troubleshooting.3.symptom",
        "troubleshooting.3.cause",
        "troubleshooting.3.solution",
        "troubleshooting.3.result",
        "troubleshooting.4.title",
        "troubleshooting.4.symptom",
        "troubleshooting.4.cause",
        "troubleshooting.4.solution",
        "troubleshooting.4.result",
        "troubleshooting.5.title",
        "troubleshooting.5.symptom",
        "troubleshooting.5.cause",
        "troubleshooting.5.solution",
        "troubleshooting.5.result",
        "verification.status",
        "verification.method",
        "verification.conditions",
        "verification.observations",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "retrospective.2",
        "metrics.0.value",
        "metrics.0.unit",
        "metrics.0.measuredAt",
        "metrics.0.environment",
        "metrics.0.method",
        "metrics.0.baseline",
        "metrics.0.sourceLabel",
        "metrics.1.value",
        "metrics.1.unit",
        "metrics.1.measuredAt",
        "metrics.1.environment",
        "metrics.1.method",
        "metrics.1.baseline",
        "metrics.1.sourceLabel",
        "metrics.2.value",
        "metrics.2.unit",
        "metrics.2.measuredAt",
        "metrics.2.environment",
        "metrics.2.method",
        "metrics.2.baseline",
        "metrics.2.sourceLabel",
        "metrics.3.value",
        "metrics.3.unit",
        "metrics.3.measuredAt",
        "metrics.3.environment",
        "metrics.3.method",
        "metrics.3.baseline",
        "metrics.3.sourceLabel",
        "metrics.4.value",
        "metrics.4.unit",
        "metrics.4.measuredAt",
        "metrics.4.environment",
        "metrics.4.method",
        "metrics.4.baseline",
        "metrics.4.sourceLabel",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "evidencePaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "overview.teamSize",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "stack.4.name",
        "stack.4.usage",
        "stack.5.name",
        "stack.5.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "constraintsAndDecisions.3.constraint",
        "constraintsAndDecisions.3.decision",
        "constraintsAndDecisions.3.owner",
        "constraintsAndDecisions.3.reason",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "implementation.4",
        "implementation.5",
        "implementation.6",
        "troubleshooting.0.title",
        "troubleshooting.0.symptom",
        "troubleshooting.0.cause",
        "troubleshooting.0.solution",
        "troubleshooting.0.result",
        "troubleshooting.1.title",
        "troubleshooting.1.symptom",
        "troubleshooting.1.cause",
        "troubleshooting.1.solution",
        "troubleshooting.1.result",
        "troubleshooting.2.title",
        "troubleshooting.2.symptom",
        "troubleshooting.2.cause",
        "troubleshooting.2.solution",
        "troubleshooting.2.result",
        "troubleshooting.3.title",
        "troubleshooting.3.symptom",
        "troubleshooting.3.cause",
        "troubleshooting.3.solution",
        "troubleshooting.3.result",
        "troubleshooting.4.title",
        "troubleshooting.4.symptom",
        "troubleshooting.4.cause",
        "troubleshooting.4.solution",
        "troubleshooting.4.result",
        "troubleshooting.5.title",
        "troubleshooting.5.symptom",
        "troubleshooting.5.cause",
        "troubleshooting.5.solution",
        "troubleshooting.5.result",
        "verification.status",
        "verification.method",
        "verification.conditions",
        "verification.observations",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "retrospective.2",
        "metrics.0.value",
        "metrics.0.unit",
        "metrics.0.measuredAt",
        "metrics.0.environment",
        "metrics.0.method",
        "metrics.0.baseline",
        "metrics.0.sourceLabel",
        "metrics.1.value",
        "metrics.1.unit",
        "metrics.1.measuredAt",
        "metrics.1.environment",
        "metrics.1.method",
        "metrics.1.baseline",
        "metrics.1.sourceLabel",
        "metrics.2.value",
        "metrics.2.unit",
        "metrics.2.measuredAt",
        "metrics.2.environment",
        "metrics.2.method",
        "metrics.2.baseline",
        "metrics.2.sourceLabel",
        "metrics.3.value",
        "metrics.3.unit",
        "metrics.3.measuredAt",
        "metrics.3.environment",
        "metrics.3.method",
        "metrics.3.baseline",
        "metrics.3.sourceLabel",
        "metrics.4.value",
        "metrics.4.unit",
        "metrics.4.measuredAt",
        "metrics.4.environment",
        "metrics.4.method",
        "metrics.4.baseline",
        "metrics.4.sourceLabel",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "version": "user-requested-2026-12-12-staygate-v3+tone-2026-12-13"
    }
  },
  {
    "value": {
      "id": "triprush",
      "category": "personal",
      "slug": "triprush",
      "publicTitle": "TripRush",
      "summary": "숙소 상세에 객실 요금·판매 가능 여부·리뷰를 합치고, 선택 객실의 최신 가격을 재확인하는 Java 백엔드를 설계 중입니다. 제휴사 조회가 실패해도 확인된 정보로 상세 페이지를 구성할 수 있도록 응답 계약을 정의했습니다.",
      "roleSummary": "1인 프로젝트로 상세·가격 재확인 REST API 계약, MySQL 데이터 모델, 제휴사 장애 대응, 단계별 부하 테스트 계획을 작성했습니다. Claude Code 변경 검증과 Codex 코드 리뷰를 개발 절차에 연결했습니다.",
      "overview": {
        "purpose": "외부 제휴사 데이터를 사용하는 숙소 상세에서 조회 지연과 장애의 영향을 줄이고, 구매 결정 전 현재 가격·판매 가능 여부를 확인하는 API를 설계합니다.",
        "audience": "숙박 상품 상세를 탐색하고 객실·요금제를 선택하는 고객과 상세 화면을 개발하는 클라이언트 팀",
        "periodLabel": "2026.12 — 진행 중",
        "teamSize": "1인"
      },
      "roles": {
        "frontend": {
          "status": "none",
          "description": "백엔드 API와 클라이언트 응답 계약을 다룹니다."
        },
        "backend": {
          "status": "direct",
          "description": "상세·가격 재확인 API의 응답 상태, 모듈 간 의존성, 예산과 장애 처리 규칙을 설계했습니다."
        },
        "database": {
          "status": "direct",
          "description": "숙소·객실·요금제 매핑과 리뷰 요약의 MySQL 모델, 제약·인덱스, 모듈별 조회 책임을 설계했습니다."
        },
        "integration": {
          "status": "direct",
          "description": "WireMock으로 재현할 모의 제휴사 요청·응답 계약과 지연·오류·복구 시나리오를 정의했습니다."
        }
      },
      "stack": [
        {
          "name": "Java 21 · Spring Boot",
          "usage": "상세 조회와 가격 재확인 REST API 구현 후보"
        },
        {
          "name": "MySQL · Spring Data JPA · Flyway",
          "usage": "숙소, 제휴사 매핑, 리뷰 요약 모델과 스키마 변경 관리 후보"
        },
        {
          "name": "Caffeine · Resilience4j · RestClient",
          "usage": "기본 정보 캐시, 호출 시간 제한, 서킷 브레이커, 제휴사 동시 호출 상한 적용 후보"
        },
        {
          "name": "Spring Modulith · ArchUnit · WireMock · Testcontainers",
          "usage": "모듈 의존성, 제휴사 HTTP 계약, 실제 MySQL 회귀 테스트 후보"
        },
        {
          "name": "k6 · Micrometer · Prometheus · Grafana",
          "usage": "고정 유입률 부하, 상세 응답 상태, 외부 호출·DB 풀 관측 후보"
        },
        {
          "name": "Claude Code · Codex · Python",
          "usage": "현재 사용 중인 개발 변경 검증과 코드 리뷰 도구"
        }
      ],
      "problem": [
        "숙소 상세에서 필수인 숙소 정보와, 지연되거나 실패할 수 있는 객실 요금·리뷰를 조합해야 합니다.",
        "제휴사 타임아웃을 정상 품절로 응답하면 사용자가 판매 가능한 객실을 놓칩니다. 오래된 가격을 보여주면 구매 직전 금액이 바뀔 수 있습니다.",
        "조회가 몰릴 때 같은 숙소의 캐시가 한꺼번에 만료되거나 느린 외부 호출이 커넥션을 점유하면 다른 요청까지 지연될 수 있습니다."
      ],
      "constraintsAndDecisions": [
        {
          "constraint": "제휴사 장애가 숙소 상세 전체를 실패시키는 문제",
          "decision": "숙소 기본 정보를 필수로 읽고 객실과 리뷰를 선택 영역으로 조합합니다. 제휴사 장애는 UNKNOWN, 정상 품절은 SOLD_OUT으로 표시하고 UNKNOWN에는 가격을 내보내지 않습니다.",
          "owner": "API 계약 설계",
          "reason": "확인된 숙소 정보는 화면에 제공하면서 확인할 수 없는 가격에 의존하는 다음 단계는 제한할 수 있습니다."
        },
        {
          "constraint": "상세 조회 이후 숙소 판매 상태나 객실 총액이 바뀌는 경우",
          "decision": "가격 재확인에서 상세 캐시를 우회해 DB의 현재 판매 상태를 읽고, 판매 가능할 때만 제휴사에 최신 요금·재고를 요청합니다. 숙박 기간·인원·통화·세금 포함 기준이 같은 총액만 비교합니다.",
          "owner": "도메인·데이터 설계",
          "reason": "판매 중지 숙소의 외부 호출을 피하고, 금액 변동·정상 품절·확인 실패를 구분해 고객이 다음 행동을 결정할 수 있습니다."
        },
        {
          "constraint": "외부 응답 지연과 응답 마감 이후 남은 작업의 자원 점유",
          "decision": "요청 전체 시간 예산 안에서 HTTP I/O 타임아웃, 제휴사 동시 호출 상한(Bulkhead), 서킷 브레이커를 조합하는 정책을 설계했습니다.",
          "owner": "장애 대응 설계",
          "reason": "응답 시한과 실제 I/O 종료를 각각 측정합니다. 늦은 결과를 버린 뒤에도 진행 중인 호출과 연결 반환을 별도로 검증해야 합니다."
        },
        {
          "constraint": "인기 숙소 정보의 동시 캐시 만료와 병렬 조회 비용",
          "decision": "숙소 기본 정보만 Caffeine으로 캐싱하고, 같은 키의 로딩을 한 번으로 합칩니다. 순차 기준선에 장애 격리·캐싱·병렬 조회를 단계별로 적용해 비교할 계획입니다.",
          "owner": "성능 실험 설계",
          "reason": "실제 SQL 조회 수와 p95·p99, 풀 점유율을 함께 측정하면 응답 시간 변화와 자원 비용을 설명할 수 있습니다."
        }
      ],
      "implementationStatus": "planned",
      "implementation": [
        "GET /stays/{stayId}/detail에서 숙소 정보를 확인한 뒤 객실 요금·판매 가능 여부와 리뷰 요약을 조합하도록 계약을 정의했습니다. 선택 영역만 실패하면 HTTP 200 부분 응답을 반환하도록 설계했습니다.",
        "POST /stays/{stayId}/price-check에서 현재 판매 상태 확인 후 제휴사 응답을 검증해 확인 완료·가격 변경·품절·확인 실패를 반환하도록 설계했습니다. 결과는 조회 시점의 정보로, 실제 예약·객실 확보·결제는 범위 밖입니다.",
        "detail이 catalog·review·offer의 공개 API만 호출하도록 단일 Spring Boot 배포 내 모듈 경계를 설계했습니다. 모듈이 자기 테이블을 소유하고 외부 HTTP 호출은 DB 읽기 트랜잭션이 끝난 뒤 수행하도록 정했습니다.",
        "Claude Code Hook으로 변경 경로에 따라 테스트 통과 여부를 확인하는 개발 도구를 구성했고, Codex 리뷰를 변경 검증 절차에 연결했습니다. 테스트 결과와 코드 리뷰 기록을 구현 판단의 근거로 남깁니다."
      ],
      "verification": {
        "status": "notPerformed",
        "statement": "개발 검증 도구의 단위·통합·합성 테스트 54건을 통과했습니다. 제품 API 구현·통합 테스트·부하 측정은 예정입니다.",
        "limitations": "2026.12.12 기준 Phase 0입니다. Java·Spring Boot·MySQL 후보 조합과 제휴사 장애 처리의 동작은 실행 검증이 필요합니다."
      },
      "outcome": "상세와 재확인 API 계약, 모듈 경계, 캐시·실패 응답 정책을 작성했습니다. 구현 후 MySQL·WireMock으로 부분 응답과 가격 상태를 검증하고, 동일 유입률에서 순차 기준선과 비교해 p95·p99, DB 조회 수, 외부 호출 거부·타임아웃·복구를 측정할 계획입니다.",
      "outcomeSummary": "설계 진행 중. 상세·가격 재확인 API 계약과 장애 정책을 작성했고 제품 구현·성능 측정은 예정입니다.",
      "retrospective": [
        "품절과 조회 실패를 다른 상태로 두니 고객에게 구매를 막아야 하는 시점과 확인된 정보만 보여줄 시점을 계약에 적을 수 있었습니다.",
        "병렬 조회로 응답이 빨라져도 실제 I/O가 남아 있으면 부하는 계속됩니다. 다음 단계에서 응답 지연과 진행 중 작업·연결 반환을 함께 관찰할 계획입니다."
      ],
      "tags": [
        "설계 진행 중",
        "숙소 상품 상세",
        "제휴사 장애 대응"
      ]
    },
    "receipt": {
      "digest": "4c7f11b0c53e8db9ebba44ff885e27b10e89aae9991244a8aeaae46b6009dd47",
      "approvedPaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "overview.teamSize",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "stack.4.name",
        "stack.4.usage",
        "stack.5.name",
        "stack.5.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "constraintsAndDecisions.3.constraint",
        "constraintsAndDecisions.3.decision",
        "constraintsAndDecisions.3.owner",
        "constraintsAndDecisions.3.reason",
        "implementationStatus",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "verification.status",
        "verification.statement",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "evidencePaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "overview.teamSize",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "stack.4.name",
        "stack.4.usage",
        "stack.5.name",
        "stack.5.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "constraintsAndDecisions.3.constraint",
        "constraintsAndDecisions.3.decision",
        "constraintsAndDecisions.3.owner",
        "constraintsAndDecisions.3.reason",
        "implementationStatus",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "verification.status",
        "verification.statement",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "version": "user-requested-2026-12-12-triprush-v1"
    }
  },
  {
    "value": {
      "id": "murmur",
      "category": "personal",
      "slug": "murmur",
      "publicTitle": "Murmur",
      "summary": "사용자에 대한 기억을 다음 대화로 이어 가는 AI 캐릭터 채팅 앱입니다. 최근 메시지, 대화 요약, 장기 기억을 묶어 모델에 전달합니다.",
      "roleSummary": "Java·Spring 백엔드와 React Native·Expo 모바일 앱을 개발했습니다. 인증, AI 응답 생성과 실패 시 복구, 기억 저장, 개인정보 삭제를 구현했습니다.",
      "overview": {
        "purpose": "캐릭터의 성격과 사용자에 대한 기억을 저장해 두었다가 다음 대화에 반영합니다.",
        "audience": "가상의 성인 캐릭터와 지속적인 관계·대화를 경험하고 싶은 모바일 사용자",
        "periodLabel": "2026.09 — 진행 중"
      },
      "roles": {
        "frontend": {
          "status": "direct",
          "description": "React Native·Expo 기반 탐색·채팅·설정 화면과 SSE 수신, 인증 갱신 및 재시도 UX를 연결했습니다."
        },
        "backend": {
          "status": "direct",
          "description": "Spring Boot API, JWT 인증, 소유권 검증, Generation 상태와 응답 생성·복구 흐름을 구현했습니다."
        },
        "database": {
          "status": "direct",
          "description": "PostgreSQL·pgvector 기반 대화·기억·요약 저장, Flyway migration과 개인정보 삭제 범위를 관리했습니다."
        },
        "integration": {
          "status": "direct",
          "description": "AIProvider 인터페이스와 OpenAI 어댑터, 출력 안전 검사, usage 감사 및 Fake Provider 검증 경로를 구성했습니다."
        }
      },
      "stack": [
        {
          "name": "Java 21 · Spring Boot",
          "usage": "인증, 생성 작업과 트랜잭션 중심 API"
        },
        {
          "name": "PostgreSQL · pgvector",
          "usage": "대화 영속화와 장기 기억 유사도 검색"
        },
        {
          "name": "React Native · Expo",
          "usage": "iOS·Android 모바일 채팅 경험"
        },
        {
          "name": "OpenAI · SSE",
          "usage": "Provider 추상화와 실시간 응답 스트림"
        },
        {
          "name": "JUnit · Testcontainers · Jest",
          "usage": "실제 DB 계약과 서버·모바일 회귀 검증"
        }
      ],
      "problem": [
        "네트워크가 끊긴 뒤 같은 메시지를 다시 보내면 새 답장 생성과 기존 작업 복구가 뒤섞일 수 있습니다. 중복 메시지와 상태의 중복 반영을 방어해야 했습니다.",
        "AI 토큰을 즉시 스트리밍하면 안전 검사 전에 부적절한 출력이 노출될 수 있습니다. 빠른 응답과 검사 시점 사이의 책임 경계를 정해야 했습니다.",
        "대화 전체를 매번 모델에 전달하지 않으면서도, 사용자의 기억과 관계가 이어져야 했습니다."
      ],
      "constraintsAndDecisions": [
        {
          "constraint": "모바일 네트워크 재시도와 동일 대화의 동시 요청",
          "decision": "전송과 SSE 구독을 분리하고, 멱등성 키·Generation 상태·트랜잭션 잠금으로 기존 작업과 새 생성을 구별했습니다.",
          "owner": "백엔드·모바일 개발",
          "reason": "재접속을 새로운 AI 호출로 취급하지 않도록 합니다. 동일 대화의 동시 생성은 제한하지만 대규모 부하 성능은 별도 검증이 필요합니다."
        },
        {
          "constraint": "검사 전 출력이 이미 사용자에게 전달되는 스트리밍 특성",
          "decision": "SafeStreamBuffer로 문장 window를 구성하고 SafetyGateway를 통과한 구간만 SSE로 전송합니다.",
          "owner": "AI 연동·백엔드 개발",
          "reason": "즉시 토큰 전송보다 추가 지연이 생기지만, 출력 검사 실패 시 미전송 구간을 폐기하고 안전 응답으로 전환할 수 있습니다."
        },
        {
          "constraint": "긴 대화의 문맥 크기와 기억 검색 실패",
          "decision": "최근 메시지·대화 요약·관련 장기 기억을 조합하고, 임베딩 실패는 대화 실패와 분리했습니다.",
          "owner": "AI 문맥·데이터 처리 개발",
          "reason": "PostgreSQL과 pgvector에서 업무 데이터와 기억을 함께 관리합니다. 실제 임베딩의 중복 판정 임계값과 요약 품질은 실제 Provider 평가 전입니다."
        }
      ],
      "implementation": [
        "인증된 사용자 기준으로 대화와 기억의 소유권을 검사합니다. Refresh Token rotation과 재사용 탐지로 세션을 관리합니다.",
        "생성 작업은 별도 Generation 리소스로 저장합니다. 메시지 전송 시 멱등성을 검사하고, 클라이언트는 생성 상태 조회·SSE 구독·실패 재시도를 구분합니다.",
        "대사 생성과 감정·관계·기억 분석을 분리합니다. AI 분석 결과는 스키마와 관계 변화량 clamp, 낙관적 잠금 등 서버 규칙을 거쳐 반영합니다.",
        "문장 단위 출력 검사에 실패하면 미전송 내용을 버리고 대체 응답을 제공합니다. 감사에는 원문 대신 판정 메타데이터를 남깁니다.",
        "계정 삭제 요청 즉시 인증을 차단하고, 30일 경과 후 스케줄러가 연관 데이터를 물리 삭제합니다. 대화 삭제 시 기억의 선택 삭제도 연결했습니다.",
        "Codex 등 AI 개발 도구를 활용하며 요구사항·스키마·통합 테스트·정적 검사·Simulator 검증으로 생성된 코드를 확인했습니다.",
        "같은 주제의 새 기억은 이전 기억을 대체 상태로 돌리고, 같은 유형에서 내용이 같거나 유사도 0.90 이상인 기억은 새로 넣지 않고 기존 기억에 합칩니다. 합쳐진 기억은 출처 대화를 모두 유지합니다.",
        "응답 프롬프트와 요약이 같은 최근 대화 창(최신 30개·12,000자)을 써, 모든 메시지가 요약이나 최근 문맥 중 한 곳에 반드시 포함되게 했습니다. 요약 실패는 대화를 막지 않고 다음 턴에 재시도합니다.",
        "인증·토큰 갱신·응답 생성·일반 API에 요청 제한을 두고, 모바일은 429와 Retry-After를 받아 재시도 폭주 없이 기다립니다.",
        "MVP 캐릭터 6명 모두에 프로필과 감정 8종 이미지를 연결해, 응답 감정에 맞는 이미지를 채팅에 표시합니다."
      ],
      "verification": {
        "status": "performed",
        "method": "JUnit·Spring 통합 테스트·Testcontainers·Jest와 Fake Provider 기반 iOS Simulator(Maestro) 검증 기록",
        "conditions": "2026-11-01 저장소 작업 기록 기준의 로컬 실행 결과입니다. 이번 포트폴리오 구현에서 Murmur 전체 테스트를 재실행한 결과는 아닙니다.",
        "observations": "Backend 329개·Mobile 91개 테스트 통과 기록. 출력 위반 문구 미노출, 통과 문장 전송, 대체 응답, 소유권과 삭제 범위, 기억 대체·중복 병합, 요약 연속성을 검증했고 iOS Simulator 흐름 5개(기억·요약·캐릭터 이미지)가 통과했습니다.",
        "limitations": "실제 AI Provider 종합 평가(안전 분류·임베딩·요약 품질), 운영 배포, 실서비스 부하 검증은 진행 전입니다. 요청 제한은 단일 서버 메모리 기준입니다. 로컬·Fake 검증은 실제 모델 품질과 운영 안정성을 보장하지 않습니다."
      },
      "outcome": "모바일 앱, API, DB, AI Provider 연동까지 대화 생성과 실패 복구를 구현했습니다. 지금은 출시 전 필수 기능을 보완하고 있으며, 운영 서비스나 스토어 출시는 아직 하지 않았습니다.",
      "outcomeSummary": "응답 생성, 실패 복구, 기억, 출력 검사를 구현. 기억 대체·중복 병합과 요약 경계를 보완했고, 출시 전 기능 보완 중.",
      "retrospective": [
        "AI 분석 결과를 바로 저장하지 않고 서버 규칙(스키마 검사, 변화량 clamp, 낙관적 잠금)을 거치게 하니, Fake Provider로도 같은 결과를 재현하는 테스트를 쓸 수 있었습니다.",
        "스트리밍은 한 번 보낸 토큰을 되돌릴 수 없어서, 검사를 통과한 문장만 내보내는 버퍼를 두었습니다. 대신 응답이 조금 늦게 보이기 시작합니다.",
        "다음 과제는 대화 속 이벤트 판정, 실제 Provider 평가, 요청 제한의 공유 저장소 전환과 운영 환경의 삭제 스케줄러 검증입니다."
      ],
      "links": [
        {
          "label": "프로젝트 기록 · Notion",
          "href": "https://app.notion.com/p/40baf33e560e80a09c4ad70a1cc76e38"
        }
      ],
      "tags": [
        "출시 전 · 개발 중",
        "Backend & Mobile",
        "AI Application"
      ]
    },
    "receipt": {
      "digest": "30e16e0031f79830587ecfbd42089cb90ea4b991d7ccc2a7df87df3a55c99a0b",
      "approvedPaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "stack.4.name",
        "stack.4.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "implementation.4",
        "implementation.5",
        "implementation.6",
        "implementation.7",
        "implementation.8",
        "implementation.9",
        "verification.status",
        "verification.method",
        "verification.conditions",
        "verification.observations",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "retrospective.2",
        "links.0.label",
        "links.0.href",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "evidencePaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "stack.4.name",
        "stack.4.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "implementation.4",
        "implementation.5",
        "implementation.6",
        "implementation.7",
        "implementation.8",
        "implementation.9",
        "verification.status",
        "verification.method",
        "verification.conditions",
        "verification.observations",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "retrospective.2",
        "links.0.label",
        "links.0.href",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "version": "user-requested-2026-12-04-murmur-v2+category-2026-12-07+tone-2026-12-13"
    }
  },
  {
    "value": {
      "id": "we-trade",
      "category": "work",
      "slug": "we-trade",
      "publicTitle": "WE-TRADE",
      "summary": "쿠쿠(CUCKOO) 수입솔루션 시스템 구축 프로젝트. 구매발주부터 입고·통관·회계 전표까지 이어지는 수입 업무의 ERP 연계를 맡아, Nexacro 화면에서 Spring 서비스와 SQL Server 저장 프로시저를 거쳐 ERP API로 이어지는 전송 경로를 만들고 처리 시간이 긴 전표 전송을 병렬화했습니다.",
      "roleSummary": "실무 프로젝트 · 고객사 쿠쿠(CUCKOO). Nexacro 화면, Spring MVC 서비스, MyBatis 매퍼, SQL Server 저장 프로시저를 잇는 ERP 연계 기능을 개발하고 전표 병렬 전송과 전송 이력을 설계했습니다.",
      "overview": {
        "purpose": "쿠쿠(CUCKOO)의 수입솔루션 시스템을 구축하며, 수입 업무(발주·결제·선적·입고·세액) 데이터를 ERP로 전송하고 처리 결과를 다시 받아 화면과 DB에 반영합니다.",
        "audience": "쿠쿠(CUCKOO)의 수입 업무 담당자와 회계 전표 담당자",
        "periodLabel": "2026 — 진행 중"
      },
      "roles": {
        "frontend": {
          "status": "direct",
          "description": "Nexacro 전송·결과 조회 화면, 세액 전표 팝업, 미착품 재전송 팝업, 전송 이력 조회 화면을 구현했습니다."
        },
        "backend": {
          "status": "direct",
          "description": "Spring MVC 서비스에서 전송 대상 검증, 전표 병렬 전송, 건별 결과 집계와 입력값 검증을 구현했습니다."
        },
        "database": {
          "status": "direct",
          "description": "SQL Server 저장 프로시저로 ERP 호출, 동시 전송 잠금, 전표 차수 할당, 공통 전송 이력을 처리했습니다."
        },
        "integration": {
          "status": "direct",
          "description": "LINE → SUBMIT 단계로 ERP에 데이터를 전송하고 발주번호·라인 번호·송장 상태 등 처리 결과를 수신하는 연계를 구현했습니다."
        }
      },
      "stack": [
        {
          "name": "Nexacro N24",
          "usage": "전송·결과 조회 화면과 전표 팝업"
        },
        {
          "name": "Java 17 · Spring MVC · 전자정부프레임워크",
          "usage": "전송 대상 검증, 스레드 풀 기반 병렬 전송, 결과 집계"
        },
        {
          "name": "MyBatis",
          "usage": "저장 프로시저 호출 매퍼와 트랜잭션·행 잠금 저장"
        },
        {
          "name": "SQL Server",
          "usage": "ERP HTTP 호출 프로시저, 동시 전송 잠금, 전송 이력"
        }
      ],
      "problem": [
        "전표 한 건을 보낼 때마다 ERP를 LINE·SUBMIT 단계로 호출해 처리 시간이 매우 길었고, 여러 건을 선택하면 순차 처리로 대기 시간이 건수만큼 늘어났습니다.",
        "같은 전표를 여러 사용자가 동시에 보내거나 실패한 호출을 다시 보내면 ERP에 중복 반영될 위험이 있었습니다.",
        "같은 전표번호에 부대비용이 여러 건 입력되면 고정된 1차 전표를 덮어쓰는 문제가 있었습니다.",
        "전송 경로마다 최종 결과만 남아, 장애가 나면 어느 단계에서 실패했는지 추적하기 어려웠습니다."
      ],
      "constraintsAndDecisions": [
        {
          "constraint": "건당 ERP 호출이 길어 선택한 전표를 순차 전송하면 대기 시간이 건수에 비례하는 조건",
          "decision": "전표 유형별로 ThreadPoolTaskExecutor(코어·최대 스레드 10, 큐 100)를 두고 선택한 전표를 CompletableFuture로 병렬 전송한 뒤, 모두 끝나면 성공·실패 건수를 집계해 화면에 돌려줬습니다.",
          "owner": "Java 서비스 · Spring 설정",
          "reason": "유형마다 스레드 풀을 분리해 한 유형에 전송이 몰려도 다른 전표 전송을 막지 않게 했습니다. 큐가 가득 차면 CallerRunsPolicy로 요청 스레드가 직접 처리해 작업이 버려지지 않고, 서버 종료 시에는 진행 중인 전송이 끝날 때까지 기다리도록 설정했습니다."
        },
        {
          "constraint": "같은 L/C에 속한 은행비용 전표는 차수 순서대로 반영돼야 하는 조건",
          "decision": "회사·전표 구분·L/C 단위로 전표를 묶어, 그룹끼리는 병렬로 보내고 그룹 안에서는 전송 차수 순서대로 순차 전송했습니다.",
          "owner": "Java 서비스",
          "reason": "병렬화로 전체 처리 시간을 줄이면서도 같은 문서 안의 전표 순서는 보장하기 위해서입니다."
        },
        {
          "constraint": "병렬 전송과 재전송이 겹칠 때 같은 전표가 중복 반영될 위험",
          "decision": "저장 프로시저에서 전표 단위 애플리케이션 잠금을 대기 없이 획득해 동시 전송을 즉시 거절했습니다. 반려·취소된 송장을 다시 보낼 때는 관리번호에 재전송 차수를 붙이고, 같은 회차의 통신 실패 재시도는 번호를 유지하도록 했습니다.",
          "owner": "DB · 연계 설계",
          "reason": "병렬 전송을 도입해도 한 전표는 한 번만 반영되게 하고, ERP 쪽에서 재전송과 재시도를 구분할 수 있게 하기 위해서입니다."
        },
        {
          "constraint": "ERP 응답 지연·장애 시 처리 단계를 알 수 없는 조건",
          "decision": "API 설정에서 연결·전송·수신 타임아웃을 단계별로 관리하고, 전표 전송 경로 8개에 공통 이력을 남겨 LINE·SUBMIT 요청·응답과 오류를 시도 ID별로 보존했습니다. 응답이 불명확한 호출은 UNKNOWN으로 기록합니다.",
          "owner": "DB · 연계 설계",
          "reason": "실패와 결과를 모르는 호출을 구분해야 잘못된 재전송을 막고, 어느 단계까지 처리됐는지 조회할 수 있기 때문입니다."
        }
      ],
      "implementation": [
        "구매발주(P/O) 품목을 LINE으로 전송하고 SUBMIT으로 ERP에 반영한 뒤 발주번호와 품목 라인 번호를 수신했습니다. 연결된 L/C·T/T 문서가 있으면 전송 취소를 막고, 취소된 발주에는 새 헤더 식별자를 부여해 이전 회차와 구분했습니다.",
        "입고 화면에서 ERP 입고 요청과 처리 결과를 건별로 표시하고, 입고 전표는 저장된 환율·송장 배치를 검증한 뒤 입고 내역 대사(MATCH)와 ERP 반영(SUBMIT)으로 처리했습니다.",
        "미착품 팝업에서 ERP 송장 상태를 조회해 반려·취소 건만 재전송 대기로 돌리고, 서버에서도 저장 시 송장 상태와 대상 전표를 다시 확인했습니다.",
        "B/L 부대비용은 원본 비용 행과 전표 차수를 연결하고 차수 할당에 잠금을 걸어, 같은 비용을 다시 저장해도 기존 차수를 유지하고 선택한 차수만 전송하게 했습니다.",
        "수입신고서 기반 B/L 세액 전표 팝업에서 과세표준·관세·부가세·환율 초기값을 채우고, Java 서비스에서 필수값·실제 달력 날짜·금액 범위를 검증했습니다. 저장은 트랜잭션과 행 잠금으로 같은 전표를 갱신합니다."
      ],
      "verification": {
        "status": "performed",
        "method": "Java 17 빌드와 MyBatis 바인딩 확인, Nexacro 스크립트·SQL 시나리오 검증, 개발 DB 임시 프로시저 회귀 테스트",
        "conditions": "개발 DB 기준 검증입니다. 병렬 전송 전후의 처리 시간은 측정 기록이 없어 수치로 적지 않았습니다.",
        "observations": "미착품 재전송 SQL 변경안이 회귀 테스트 110건을 통과했습니다. 부대비용 세 건이 같은 전표번호의 1·2·3차로 나뉘고, 2차만 전송했을 때 1·3차가 대기 상태를 유지하는 것을 확인했습니다.",
        "limitations": "회사 실무 프로젝트로 코드, 내부 테이블, 거래처 정보는 공개하지 않습니다. 병렬 전송의 처리 시간 개선 폭은 측정하지 않았습니다."
      },
      "outcome": "수입 업무 데이터를 ERP로 보내는 전송 경로를 화면부터 DB까지 구현했고, 처리 시간이 긴 전표 전송을 유형별 스레드 풀로 병렬화했습니다. 동시 전송 잠금과 시도 단위 전송 이력으로 병렬화 이후에도 중복 반영을 막고 장애 지점을 추적할 수 있게 했습니다.",
      "outcomeSummary": "전표 병렬 전송 · 동시 전송 잠금 · 단계별 전송 이력으로 ERP 연계 구현.",
      "retrospective": [
        "병렬로 보내면 같은 L/C 전표의 순서가 섞이고 같은 전표가 두 번 반영될 수 있어서, 그룹 안은 순차로 보내고 DB 잠금을 걸었습니다.",
        "외부 호출 결과를 성공과 실패로만 나누면 재전송 판단이 틀릴 수 있어, 결과를 모르는 호출을 UNKNOWN 상태로 따로 남겼습니다.",
        "병렬 전송 전후의 처리 시간을 측정해 두지 못했습니다. 다음에는 개선 폭을 수치로 남기겠습니다."
      ],
      "tags": [
        "실무 프로젝트",
        "쿠쿠(CUCKOO) 수입솔루션",
        "ERP 연계"
      ]
    },
    "receipt": {
      "digest": "72e8a9cdc33d81290d6d7c27c4d43cdcb6b8eb49430bef26dabf3983b6a9a920",
      "approvedPaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "problem.3",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "constraintsAndDecisions.3.constraint",
        "constraintsAndDecisions.3.decision",
        "constraintsAndDecisions.3.owner",
        "constraintsAndDecisions.3.reason",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "implementation.4",
        "verification.status",
        "verification.method",
        "verification.conditions",
        "verification.observations",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "retrospective.2",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "evidencePaths": [
        "id",
        "category",
        "slug",
        "publicTitle",
        "summary",
        "roleSummary",
        "overview.purpose",
        "overview.audience",
        "overview.periodLabel",
        "roles.frontend.status",
        "roles.frontend.description",
        "roles.backend.status",
        "roles.backend.description",
        "roles.database.status",
        "roles.database.description",
        "roles.integration.status",
        "roles.integration.description",
        "stack.0.name",
        "stack.0.usage",
        "stack.1.name",
        "stack.1.usage",
        "stack.2.name",
        "stack.2.usage",
        "stack.3.name",
        "stack.3.usage",
        "problem.0",
        "problem.1",
        "problem.2",
        "problem.3",
        "constraintsAndDecisions.0.constraint",
        "constraintsAndDecisions.0.decision",
        "constraintsAndDecisions.0.owner",
        "constraintsAndDecisions.0.reason",
        "constraintsAndDecisions.1.constraint",
        "constraintsAndDecisions.1.decision",
        "constraintsAndDecisions.1.owner",
        "constraintsAndDecisions.1.reason",
        "constraintsAndDecisions.2.constraint",
        "constraintsAndDecisions.2.decision",
        "constraintsAndDecisions.2.owner",
        "constraintsAndDecisions.2.reason",
        "constraintsAndDecisions.3.constraint",
        "constraintsAndDecisions.3.decision",
        "constraintsAndDecisions.3.owner",
        "constraintsAndDecisions.3.reason",
        "implementation.0",
        "implementation.1",
        "implementation.2",
        "implementation.3",
        "implementation.4",
        "verification.status",
        "verification.method",
        "verification.conditions",
        "verification.observations",
        "verification.limitations",
        "outcome",
        "outcomeSummary",
        "retrospective.0",
        "retrospective.1",
        "retrospective.2",
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "version": "draft-2026-12-07-pending-user-review-v3+tone-2026-12-13"
    }
  }
];
