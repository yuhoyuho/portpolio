import type { Content } from '../lib/content/types.ts';
// StayGate sources were checked in the private vacatio repository on 2026-11-18 (docs/content-intake/2026-11-18/STAYGATE.md).
export const projects: Content['projects'] = [
  {
    "value": {
      "id": "staygate",
      "category": "personal",
      "slug": "staygate",
      "publicTitle": "StayGate",
      "summary": "여러 판매 채널에 동시에 노출되는 숙박 재고를 하나의 규칙으로 맞추는 정합성 엔진. 가상 채널 8개에 장애를 주입하며, 어떤 조건에서 초과 확정을 막고 외부 실패를 어떻게 복구하는지 실험으로 확인합니다.",
      "roleSummary": "개인 프로젝트. Kotlin·Spring Boot 백엔드와 MongoDB 트랜잭션 설계, 별도 프로세스 채널 시뮬레이터, 독립 정합성 검사기, k6 장애 주입 실험까지 직접 설계·구현했습니다.",
      "overview": {
        "purpose": "재고가 여러 채널에 동시에 노출될 때, 초과 확정을 막을 수 있는 조건과 막을 수 없는 외부 실패를 탐지·복구하는 방법을 수치로 설명합니다.",
        "audience": "숙박 예약 관리(PMS)·채널 매니저처럼 외부 시스템과 재고를 계속 맞춰야 하는 백엔드 도메인",
        "periodLabel": "2026.11 — 진행 중 (Phase 0–2 완료)",
        "teamSize": "1인"
      },
      "roles": {
        "frontend": {
          "status": "none",
          "description": "프론트엔드 UI는 범위에서 제외했습니다. API와 운영 지표로 동작을 확인합니다."
        },
        "backend": {
          "status": "direct",
          "description": "Kotlin·Spring Boot(MVC) 기반 견적·HOLD·확정·만료·취소 API, 멱등성 처리, Outbox 전달 워커와 대사를 구현했습니다."
        },
        "database": {
          "status": "direct",
          "description": "MongoDB replica set의 멀티 도큐먼트 트랜잭션으로 재고·예약·멱등 기록·원장·Outbox를 함께 관리하고, Redis는 캐시와 레이트리밋에만 사용합니다."
        },
        "integration": {
          "status": "direct",
          "description": "가상 채널 계약과 별도 프로세스 시뮬레이터, HMAC 서명, 런타임 장애 주입 API, 리소스 버전 기반 상태 전송을 구성했습니다."
        }
      },
      "stack": [
        {
          "name": "Kotlin · JDK 21 · Spring Boot 4",
          "usage": "동기 MVC 기반 예약·재고 도메인과 API"
        },
        {
          "name": "MongoDB 7.0 · Redis",
          "usage": "단일 트랜잭션 재고 차감과 멱등 응답 캐시·레이트리밋"
        },
        {
          "name": "JUnit 5 · MockK · Testcontainers",
          "usage": "실제 DB 동시성·장애 테스트와 독립 검사기 판정"
        },
        {
          "name": "k6 · Micrometer · Prometheus · Grafana",
          "usage": "부하·장애 주입 실험과 전파 지연 계측"
        },
        {
          "name": "Docker Compose · GitHub Actions",
          "usage": "실험 환경 구성과 CI"
        }
      ],
      "problem": [
        "하나의 객실 재고가 여러 채널에 동시에 노출되면, 동시 요청이나 동기화 실패가 겹칠 때 같은 재고가 초과 확정될 수 있습니다.",
        "외부 전송은 지연·타임아웃·재시도로 순서가 뒤바뀝니다. 늦게 도착한 오래된 명령이 최신 상태를 덮어쓰지 않아야 했습니다.",
        "“오버부킹 0”은 채널이 언제 확정하느냐에 따라 보장 범위가 달라집니다. 조건 없이 말하면 주장이 성립하지 않습니다."
      ],
      "constraintsAndDecisions": [
        {
          "constraint": "여러 숙박일의 재고 차감과 예약·멱등 기록·이벤트가 함께 남아야 하는 조건",
          "decision": "재고 차감·예약 상태 전이·멱등 기록·원장·Outbox를 하나의 MongoDB 멀티 도큐먼트 트랜잭션으로 묶고, 날짜별 차감은 조건부 갱신으로 처리했습니다.",
          "owner": "백엔드 설계",
          "reason": "이중 쓰기 없이 “전부 되거나 전부 안 된다”로 정합성을 설명할 수 있습니다. Redis를 비워도 결과가 같아야 하며, 같은 날짜에 요청이 몰릴 때 쓰기 충돌 재시도가 늘어나는 비용을 감수합니다."
        },
        {
          "constraint": "지연·중복·순서 역전이 섞이는 외부 채널 전송",
          "decision": "Transactional Outbox와 폴링 워커로 전달하고, 이벤트 내용 대신 보내기 직전의 최신 상태를 리소스 버전과 함께 보냅니다. 명령 ID는 대상·리소스·버전으로 만들고 수신 측은 오래된 버전을 거절합니다.",
          "owner": "백엔드·연동 설계",
          "reason": "오래된 재시도가 최신 값을 되돌리지 못합니다. 대신 폴링 주기만큼 전파 지연이 생깁니다."
        },
        {
          "constraint": "채널이 승인 후 확정하는지, 스스로 확정한 뒤 알려 주는지에 따라 달라지는 보장 범위",
          "decision": "중앙 승인 모델(A)과 채널 선확정 모델(B)을 나누고, “초과 확정 0”은 모델 A에서만 주장합니다. 모델 B는 탐지·확정 보류·운영자 처리를 목표로 둡니다.",
          "owner": "도메인 설계",
          "reason": "보장할 수 있는 것과 없는 것을 구분해 설명할 수 있습니다. 모델 B 구현은 다음 단계입니다."
        }
      ],
      "implementation": [
        "여러 숙박일의 HOLD를 원자적으로 차감하고, 마지막 날만 매진이면 앞의 날짜 차감도 되돌립니다. 확정과 만료가 동시에 일어나도 재고 반환은 한 번만 일어나도록 상태 전이를 조건부로 처리했습니다.",
        "같은 멱등키의 동시 요청은 트랜잭션 재시도 후 커밋된 멱등 기록을 짧게 대기 조회해 같은 결과를 돌려줍니다. 같은 키에 다른 내용이면 거절합니다.",
        "가격은 견적(Quote)으로 발급하고, 유효한 견적으로만 HOLD해 예약의 가격 스냅샷을 고정합니다.",
        "디스패처가 트랜잭션 밖에서 채널별 전달 작업으로 나누고, 리소스마다 작업 하나를 최신 버전으로 합칩니다. 채널별 실행기를 분리해 한 채널의 장애가 다른 채널 전파를 막지 않게 했습니다.",
        "30초 주기 대사가 core 재고와 채널 노출 재고를 비교해 수렴시키고, 재시도를 다 쓴 작업도 다시 엽니다.",
        "core에 의존하지 않는 독립 검사기가 같은 DB를 읽어 재고·원장·채널 수렴 불변식을 판정하고, 동시성 테스트와 실험의 최종 판정에 사용합니다."
      ],
      "verification": {
        "status": "performed",
        "method": "Testcontainers 기반 동시성·장애 테스트(GitHub Actions 통과), 독립 정합성 검사기, k6 부하와 시뮬레이터 장애 주입 실험",
        "conditions": "2026-11-12 로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 채널 계약으로 실행한 저장소 실험 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
        "observations": "재고 10인 날짜에 1,000건 동시 요청 시 확정 10건 이하·재고 음수 0을 테스트로 확인했습니다. 장애 주입 실험(50 VU · 10분)에서 중앙 승인 모델 기준 초과 확정 0, 장애 해제 후 4초 안에 채널 재고 수렴, 중복 적용 0이었습니다. 장애 없는 50 VU의 전파 지연 p95는 약 10초로 목표(2초 미만)에 미달했습니다.",
        "limitations": "실제 OTA API가 아닌 가상 채널 계약이며 로컬 단일 PC 결과입니다. p95는 히스토그램 버킷 상한 기준입니다. 채널 선확정 모델, 도어락 출입권한, 가격 배치는 아직 구현 전입니다."
      },
      "outcome": "중앙 승인 모델에서 초과 확정을 막는 경로와 장애 후 수렴을 테스트와 실험으로 확인했습니다. 처리량 목표는 미달이어서, 목표를 낮추지 않고 기록한 뒤 다음 단계의 첫 작업으로 전달 구조를 개선하고 있습니다.",
      "outcomeSummary": "중앙 승인 모델 초과 확정 0 · 장애 후 4초 수렴 확인. 50 VU 전파 지연은 목표 미달로 개선 중.",
      "retrospective": [
        "“오버부킹 0”을 조건 없이 쓰지 않도록 보장 범위를 먼저 정의한 것이 설계와 테스트의 기준이 됐습니다.",
        "정합성이 검증된 결과를 먼저 고정하고, 성능 미달은 검증 조건을 바꾸지 않고 기록한 채 다음 단계로 넘겼습니다.",
        "다음 과제는 전달 디스패처의 처리량, 채널 선확정 모델의 탐지·보류, 예약 상태와 도어락 출입권한의 연동입니다."
      ],
      "metrics": [
        {
          "value": 0,
          "unit": "건 · 초과 확정",
          "measuredAt": "2026-11-12",
          "environment": "2026-11-12 로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 채널 계약으로 실행한 저장소 실험 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "k6 50 VU · 10분, 수신 실패 20% · 타임아웃 10% · 응답 유실 5% · 순서 역전 10% · 중복 전송 15% 주입, 종료 후 독립 검사기 판정",
          "baseline": "목표: 중앙 승인 모델에서 초과 확정 0",
          "sourceLabel": "StayGate 실험 리포트 02 (비공개 저장소)"
        },
        {
          "value": 4,
          "unit": "초 · 장애 해제 후 수렴",
          "measuredAt": "2026-11-12",
          "environment": "2026-11-12 로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 채널 계약으로 실행한 저장소 실험 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "같은 장애 주입 실행에서 “남은 HOLD 0건 + 검사기 위반 0”이 처음 성립한 시각(10초 간격 확인)",
          "baseline": "목표: 2분 이내",
          "sourceLabel": "StayGate 실험 리포트 02 (비공개 저장소)"
        },
        {
          "value": 10,
          "unit": "초 · 정상 50 VU 전파 지연 p95(근사)",
          "measuredAt": "2026-11-12",
          "environment": "2026-11-12 로컬 단일 PC(Windows · WSL2 Docker, 단일 노드 MongoDB 7.0 replica set)에서 가상 채널 계약으로 실행한 저장소 실험 기록입니다. 이번 포트폴리오 작업에서 재실행한 결과는 아닙니다.",
          "method": "장애 없는 k6 50 VU · 2분, Micrometer 히스토그램 버킷 상한 기준",
          "baseline": "목표: 2초 미만 — 미달, 개선 진행 중",
          "sourceLabel": "StayGate 실험 리포트 02 (비공개 저장소)"
        }
      ],
      "tags": [
        "개발 중 · Phase 3",
        "Backend · Kotlin",
        "정합성 실험"
      ]
    },
    "receipt": {
      "digest": "b15a0ca6388ea7b90a642034201a2af82a836c9e72ab8debc811a01ba5743f49",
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
        "tags.0",
        "tags.1",
        "tags.2"
      ],
      "version": "user-requested-2026-11-18-staygate-v1+category-2026-12-07"
    }
  },
  {
    "value": {
      "id": "murmur",
      "category": "personal",
      "slug": "murmur",
      "publicTitle": "Murmur",
      "summary": "대화가 쌓일수록, 관계가 이어지는 AI 캐릭터 채팅 앱. 기억과 감정의 연속성을 모바일 경험으로 연결합니다.",
      "roleSummary": "Java·Spring 백엔드와 React Native·Expo 모바일 앱 개발. 인증부터 AI 응답 생성, 복구, 기억과 개인정보 삭제 흐름까지 연결했습니다.",
      "overview": {
        "purpose": "일회성 문답을 넘어, 캐릭터의 성격과 사용자에 대한 기억이 다음 대화로 이어지는 경험을 만듭니다.",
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
          "reason": "PostgreSQL과 pgvector에서 업무 데이터와 기억을 함께 관리합니다. 의미 중복·모순 기억과 요약 경계는 후속 개선 과제입니다."
        }
      ],
      "implementation": [
        "인증된 사용자 기준으로 대화와 기억의 소유권을 검사합니다. Refresh Token rotation과 재사용 탐지로 세션을 관리합니다.",
        "생성 작업은 별도 Generation 리소스로 저장합니다. 메시지 전송 시 멱등성을 검사하고, 클라이언트는 생성 상태 조회·SSE 구독·실패 재시도를 구분합니다.",
        "대사 생성과 감정·관계·기억 분석을 분리합니다. AI 분석 결과는 스키마와 관계 변화량 clamp, 낙관적 잠금 등 서버 규칙을 거쳐 반영합니다.",
        "문장 단위 출력 검사에 실패하면 미전송 내용을 버리고 대체 응답을 제공합니다. 감사에는 원문 대신 판정 메타데이터를 남깁니다.",
        "계정 삭제 요청 즉시 인증을 차단하고, 30일 경과 후 스케줄러가 연관 데이터를 물리 삭제합니다. 대화 삭제 시 기억의 선택 삭제도 연결했습니다.",
        "Codex 등 AI 개발 도구를 활용하며 요구사항·스키마·통합 테스트·정적 검사·Simulator 검증으로 생성된 코드를 확인했습니다."
      ],
      "verification": {
        "status": "performed",
        "method": "JUnit·Spring 통합 테스트·Testcontainers·Jest 및 Fake Provider 기반 iOS Simulator 검증 기록",
        "conditions": "2026-11-01 Notion 정리 기준의 기존 로컬 기록. 이번 포트폴리오 구현에서 Murmur 전체 테스트를 재실행한 결과는 아닙니다.",
        "observations": "Backend 284개·Mobile 91개 테스트 통과 기록. 출력 위반 문구 미노출, 통과 문장 전송, 대체 응답, 소유권과 삭제 범위 등을 검증했습니다.",
        "limitations": "실제 AI Provider 종합 평가, 운영 배포, 실서비스 부하 검증은 진행 전입니다. 로컬·Fake 검증은 실제 모델 품질과 운영 안정성을 보장하지 않습니다."
      },
      "outcome": "모바일부터 API·데이터·AI까지 대화 생성과 복구 흐름을 연결했습니다. 현재는 출시 전 필수 기능을 보완하는 단계이며, 운영 서비스나 스토어 출시 완료 상태는 아닙니다.",
      "outcomeSummary": "생성·복구·기억·안전 검사를 하나의 대화 흐름으로 연결. 현재 출시 전 기능 보완 중.",
      "retrospective": [
        "AI의 제안과 서버의 최종 상태 결정 책임을 분리하는 것이 데이터 정합성과 재현 가능한 테스트의 기반이 됐습니다.",
        "스트리밍에서는 문제가 있는 응답을 나중에 판정하는 것보다, 사용자에게 보내기 전의 경계를 설계하는 것이 중요했습니다.",
        "다음 과제는 의미상 중복·모순 기억, 요약과 최근 문맥 경계, 실제 Provider 평가입니다. 요청 제한의 공유 저장소 전환과 운영 삭제 스케줄러 검증도 남아 있습니다."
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
      "digest": "44d4cfe209ff0783e340c3952b00b57326249dc91c74899bfabd1272fe23b37e",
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
      "version": "user-requested-notion-2026-11-01-v1+category-2026-12-07"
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
        "병렬화는 속도 문제를 풀지만 순서와 중복 반영 문제를 새로 만든다는 점을, 그룹 단위 순차 전송과 DB 잠금으로 함께 다뤘습니다.",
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
      "digest": "ce472316fdf2c6d0507277abf788f9578ddda0a0e1c27d9ad1a0f68820a10164",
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
      "version": "draft-2026-12-07-pending-user-review-v3"
    }
  }
];
