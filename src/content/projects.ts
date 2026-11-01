import type { Content } from '../lib/content/types.ts';
export const projects: Content['projects'] = [
  {
    "value": {
      "id": "murmur",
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
      "digest": "6bff92fcd1ff9cf3687ee3910ecc545c0ee2455cee4a9d1388cba95ec9f74545",
      "approvedPaths": [
        "id",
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
      "version": "user-requested-notion-2026-11-01-v1"
    }
  }
];
